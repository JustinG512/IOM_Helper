// Application Shell, Sidebar Router, 0-Import State & Global Paste Controller
import { UI } from './data/ui-sprites.js';
import { SAMPLE_SAVES } from './data/sample-saves.js';
import { SKILLS } from './data/skills.js';
import { store, VALID_TABS } from './state.js';
import { getWorldsUnlocked, getDroneSlotCount } from './engine/format.js';
import { buildRoadmapCards } from './engine/roadmap.js';

import { renderOverviewTab } from './tabs/overview-tab.js';
import { renderDronesTab } from './tabs/drones-tab.js';
import { renderConstructTab } from './tabs/construct-tab.js';
import { renderContractsTab } from './tabs/contracts-tab.js';
import { renderPetsTab } from './tabs/pets-tab.js';
import { renderStargazingTab } from './tabs/stargazing-tab.js';
import { renderFishingTab } from './tabs/fishing-tab.js';
import { renderArchTab } from './tabs/archaeology-tab.js';
import { renderSkillsTab } from './tabs/skills-tab.js';
import { renderChallengesTab } from './tabs/challenges-tab.js';
import { renderEconomyStatsTab } from './tabs/economy-stats-tab.js';

const TAB_RENDERERS = {
  overview: renderOverviewTab,
  drones: renderDronesTab,
  construct: renderConstructTab,
  contracts: renderContractsTab,
  pets: renderPetsTab,
  stargazing: renderStargazingTab,
  fishing: renderFishingTab,
  arch: renderArchTab,
  skills: renderSkillsTab,
  challenges: renderChallengesTab,
  stats: renderEconomyStatsTab,
};

export const APP_VERSION = 'v2.4.13';

export function initApp() {
  document.getElementById('brand-logo').src = UI.logo;
  const verEl = document.getElementById('app-version');
  if (verEl) verEl.textContent = APP_VERSION;

  const drawer = document.getElementById('import-drawer');
  const exportInputEl = document.getElementById('export-input');
  const statusEl = document.getElementById('import-status');
  const presetBarEl = document.getElementById('preset-bar');
  const sidebarNavEl = document.getElementById('sidebar-nav');
  const tabHostEl = document.getElementById('tab-host');
  const saveSummaryEl = document.getElementById('active-save-summary');
  const toggleImportBtn = document.getElementById('btn-toggle-import');
  const clearSaveBtn = document.getElementById('btn-clear-save');

  const initHash = (window.location?.hash || '').replace(/^#/, '');
  if (VALID_TABS.includes(initHash)) {
    store.activeTab = initHash;
  }

  window.addEventListener('hashchange', () => {
    const h = (window.location.hash || '').replace(/^#/, '');
    if (VALID_TABS.includes(h) && store.activeTab !== h) {
      store.setTab(h, false);
    }
  });

  document.getElementById('brand-home').addEventListener('click', e => {
    e.preventDefault();
    store.setTab('overview');
  });

  function openImportPrompt() {
    if (!store.hasSave && store.activeTab === 'overview') {
      const inlineBox = document.getElementById('zero-import-textarea');
      if (inlineBox) {
        inlineBox.focus();
        return;
      }
    }
    drawer.classList.toggle('open');
    if (drawer.classList.contains('open')) {
      setTimeout(() => { exportInputEl.focus(); exportInputEl.select(); }, 20);
    }
  }

  toggleImportBtn.addEventListener('click', openImportPrompt);
  document.getElementById('btn-close-import').addEventListener('click', () => drawer.classList.remove('open'));

  clearSaveBtn.addEventListener('click', () => {
    drawer.classList.remove('open');
    exportInputEl.value = '';
    store.clearSave();
  });

  exportInputEl.addEventListener('focus', () => {
    if (exportInputEl.value) exportInputEl.select();
  });

  function handleRawPaste(rawText) {
    try {
      store.parseAndApplyRawJson(rawText);
      drawer.classList.remove('open');
      if (typeof window.scrollTo === 'function') {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      }
    } catch (err) {
      statusEl.textContent = 'Invalid JSON: ' + err.message;
      statusEl.style.color = 'var(--red)';
      const zeroStatus = document.getElementById('zero-import-status');
      if (zeroStatus) {
        zeroStatus.textContent = 'Invalid ExportStats JSON: ' + err.message;
        zeroStatus.style.color = 'var(--red)';
      }
    }
  }

  exportInputEl.addEventListener('paste', e => {
    const clip = e.clipboardData || window.clipboardData;
    const pasted = clip ? clip.getData('text') : '';
    if (pasted && pasted.trim()) {
      e.preventDefault();
      exportInputEl.value = pasted.trim();
      handleRawPaste(pasted);
    }
  });

  // Global Ctrl+V paste anywhere on the page
  document.addEventListener('paste', e => {
    const active = document.activeElement;
    if (active === exportInputEl || (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA'))) return;
    const clip = e.clipboardData || window.clipboardData;
    const pasted = clip ? clip.getData('text') : '';
    if (pasted && pasted.includes('"obelisk_level"')) {
      e.preventDefault();
      handleRawPaste(pasted);
    }
  });

  document.getElementById('btn-paste-clip').addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        exportInputEl.value = text.trim();
        handleRawPaste(text);
      }
    } catch (err) {
      exportInputEl.focus();
      statusEl.textContent = 'Press Ctrl+V in the box.';
      statusEl.style.color = 'var(--amber)';
    }
  });

  document.getElementById('btn-analyze').addEventListener('click', () => {
    handleRawPaste(exportInputEl.value);
  });

  function renderShell(state) {
    const s = state.exportData.stats || {};
    const ob = s.obelisk_level || 0;
    const worlds = getWorldsUnlocked(s);
    const drones = getDroneSlotCount(s);
    const isSample = state.hasSave && state.activePresetKey && state.activePresetKey !== 'user';

    exportInputEl.value = state.hasSave ? JSON.stringify(state.exportData) : '';
    statusEl.textContent = state.statusMsg;
    statusEl.style.color = state.statusColor;

    toggleImportBtn.textContent = state.hasSave ? 'Change Save' : 'Import Save';
    clearSaveBtn.style.display = state.hasSave ? 'inline-flex' : 'none';

    if (!state.hasSave) {
      saveSummaryEl.innerHTML = `<span class="save-dot"></span><span>No save loaded</span>`;
    } else {
      const sampleLabel = isSample
        ? `<span class="tag tag-amber">Sample</span>`
        : '';
      saveSummaryEl.innerHTML = `
        <span class="save-dot ${isSample ? 'sample' : 'loaded'}"></span>
        <span><strong>World ${worlds}</strong> • Obelisk <strong>${ob}</strong> • Floor <strong>${s.current_floor || 1}</strong> • <strong>${drones}/5</strong> Drones</span>
        ${sampleLabel}
      `;
    }

    presetBarEl.innerHTML = `
      <span>Preview stage:</span>
      ${SAMPLE_SAVES.map(pr => `
        <button class="btn ${state.hasSave && state.activePresetKey === pr.key ? 'btn-active' : 'btn-quiet'}" data-preset="${pr.key}" title="${pr.label}" type="button">
          ${pr.shortLabel}
        </button>
      `).join('')}
    `;
    presetBarEl.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        store.loadPreset(btn.getAttribute('data-preset'));
        drawer.classList.remove('open');
      });
    });

    const doNowCount = state.hasSave ? buildRoadmapCards(s, state.playMode).filter(r => !r.blocked).length : null;
    const buyableSkills = state.hasSave
      ? SKILLS.filter(k => ((s.skill_tree_nodes_array?.[k.id] || 0) < k.cap) && ob >= k.ob).length
      : null;

    const tabs = [
      { id: 'overview', label: 'Overview', icon: UI.btnObelisk, count: doNowCount },
      { id: 'drones', label: 'Drone Setups', icon: UI.btnDrones, count: state.hasSave ? `${drones}/5` : null },
      { id: 'construct', label: 'Construct', icon: UI.btnConstruct },
      { id: 'contracts', label: 'Contracts', icon: UI.btnContracts },
      { id: 'pets', label: 'Pets', icon: UI.btnPets },
      { id: 'stargazing', label: 'Stargazing', icon: UI.btnStargazing },
      { id: 'fishing', label: 'Fishing', icon: UI.btnFishing },
      { id: 'arch', label: 'Archaeology', icon: UI.btnArch },
      { id: 'skills', label: 'Skill Tree', icon: UI.btnSkills, count: buyableSkills > 0 ? buyableSkills : null },
      { id: 'challenges', label: 'Challenges', icon: UI.btnChallenges },
      { id: 'stats', label: 'Stats & JSON', icon: UI.btnStats },
    ];

    sidebarNavEl.innerHTML = tabs.map(t => `
      <button class="nav-item ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" type="button">
        <img class="pixel" src="${t.icon}" alt="" />
        <span>${t.label}</span>
        ${t.count !== undefined && t.count !== null ? `<span class="nav-count">${t.count}</span>` : ''}
      </button>
    `).join('');

    sidebarNavEl.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => store.setTab(btn.getAttribute('data-tab')));
    });

    // Render active view
    tabHostEl.innerHTML = '';
    if (!state.hasSave && state.activeTab !== 'overview') {
      const notice = document.createElement('div');
      notice.className = 'ref-notice';
      notice.style.marginBottom = '12px';
      notice.innerHTML = `
        <span>No save loaded — showing Wiki reference data.</span>
        <button class="btn" type="button" data-open-import>Import Save</button>
      `;
      notice.querySelector('[data-open-import]').addEventListener('click', () => {
        drawer.classList.add('open');
        setTimeout(() => exportInputEl.focus(), 20);
      });
      const contentWrap = document.createElement('div');
      tabHostEl.appendChild(notice);
      tabHostEl.appendChild(contentWrap);
      const renderer = TAB_RENDERERS[state.activeTab] || renderOverviewTab;
      renderer(contentWrap, state, store);
    } else {
      const renderer = TAB_RENDERERS[state.activeTab] || renderOverviewTab;
      renderer(tabHostEl, state, store);
    }
  }

  store.subscribe(renderShell);
  renderShell(store);
}

if (typeof document !== 'undefined') {
  initApp();
}
