// Main Application Bootstrap, Hash Tab Router, Topbar & Global Paste-to-Reset Controller
import { UI } from './data/ui-sprites.js';
import { SAMPLE_SAVES } from './data/sample-saves.js';
import { SKILLS } from './data/skills.js';
import { store, VALID_TABS } from './state.js';
import { getWorldsUnlocked, getDroneSlotCount } from './engine/format.js';
import { buildRoadmapCards } from './engine/roadmap.js';

import { renderOverviewTab } from './tabs/overview-tab.js';
import { renderDronesTab } from './tabs/drones-tab.js';
import { renderConstructTab } from './tabs/construct-tab.js';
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
  pets: renderPetsTab,
  stargazing: renderStargazingTab,
  fishing: renderFishingTab,
  arch: renderArchTab,
  skills: renderSkillsTab,
  challenges: renderChallengesTab,
  stats: renderEconomyStatsTab,
};

export function initApp() {
  document.getElementById('brand-logo').src = UI.logo;
  document.getElementById('btn-import-icon').src = UI.happybotAnim;

  const drawer = document.getElementById('import-drawer');
  const exportInputEl = document.getElementById('export-input');
  const statusEl = document.getElementById('import-status');
  const presetBarEl = document.getElementById('preset-bar');
  const navPillsEl = document.getElementById('nav-pills');
  const tabHostEl = document.getElementById('tab-host');
  const activeSaveBadgeEl = document.getElementById('active-save-pill');

  // Read initial hash tab if present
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

  document.getElementById('btn-toggle-import').addEventListener('click', () => {
    drawer.classList.toggle('open');
    if (drawer.classList.contains('open')) {
      setTimeout(() => { exportInputEl.focus(); exportInputEl.select(); }, 30);
    }
  });
  document.getElementById('btn-close-import').addEventListener('click', () => drawer.classList.remove('open'));
  exportInputEl.addEventListener('focus', () => exportInputEl.select());

  function handleRawPaste(rawText) {
    try {
      store.parseAndApplyRawJson(rawText);
      drawer.classList.remove('open');
      if (typeof window.scrollTo === 'function') {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      }
    } catch (err) {
      statusEl.textContent = 'Invalid ExportStats JSON: ' + err.message;
      statusEl.style.color = 'var(--crimson)';
    }
  }

  // Instant paste-to-reset inside textarea (replaces old text automatically without Ctrl+A)
  exportInputEl.addEventListener('paste', e => {
    const clip = e.clipboardData || window.clipboardData;
    const pasted = clip ? clip.getData('text') : '';
    if (pasted && pasted.trim()) {
      e.preventDefault();
      exportInputEl.value = pasted.trim();
      handleRawPaste(pasted);
    }
  });

  // Global paste anywhere on the page outside input/textarea fields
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
      exportInputEl.select();
      statusEl.textContent = 'Press Ctrl+V in the box — the page resets automatically on paste.';
      statusEl.style.color = 'var(--gold)';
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

    exportInputEl.value = JSON.stringify(state.exportData);
    statusEl.textContent = state.statusMsg;
    statusEl.style.color = state.statusColor;
    activeSaveBadgeEl.textContent = `OB${ob} • W${worlds} • ${drones}D`;

    // Render 7 Stage Preset Buttons
    presetBarEl.innerHTML = `
      <span style="font-size:0.72rem;font-weight:700;color:var(--text-muted);margin-right:4px;">Stage Presets:</span>
      ${SAMPLE_SAVES.map(pr => `
        <button class="btn ${state.activePresetKey === pr.key ? 'btn-active-preset' : ''}" data-preset="${pr.key}" title="${pr.description}" style="padding:4px 9px;font-size:0.73rem;">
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

    // Compute dynamic counts for Topbar Tabs
    const doNowCount = buildRoadmapCards(s, state.playMode).filter(r => !r.blocked).length;
    const buyableSkills = SKILLS.filter(k => ((s.skill_tree_nodes_array?.[k.id] || 0) < k.cap) && ob >= k.ob).length;

    const tabs = [
      { id: 'overview', label: 'Overview', icon: UI.btnObelisk, count: doNowCount },
      { id: 'drones', label: 'Drones & Setups', icon: UI.fuel, count: `${drones}/5` },
      { id: 'construct', label: 'Construct', icon: UI.btnConstruct },
      { id: 'pets', label: 'Pets', icon: UI.btnPets },
      { id: 'stargazing', label: 'Stargazing', icon: UI.btnStargazing },
      { id: 'fishing', label: 'Fishing', icon: UI.btnFishing },
      { id: 'arch', label: 'Archaeology', icon: UI.btnArch },
      { id: 'skills', label: 'Skills', icon: UI.btnSkills, count: buyableSkills > 0 ? buyableSkills : null },
      { id: 'challenges', label: 'Challenges & Relics', icon: UI.btnChallenges },
      { id: 'stats', label: 'Economy & Stats', icon: UI.btnStats },
    ];

    navPillsEl.innerHTML = tabs.map(t => `
      <button class="nav-pill ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">
        <img class="pixel" src="${t.icon}" alt="" />
        <span>${t.label}</span>
        ${t.count !== undefined && t.count !== null ? `<span class="nav-pill-count">${t.count}</span>` : ''}
      </button>
    `).join('');

    navPillsEl.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => store.setTab(btn.getAttribute('data-tab')));
    });

    // Render active tab view
    const renderer = TAB_RENDERERS[state.activeTab] || renderOverviewTab;
    renderer(tabHostEl, state, store);
  }

  store.subscribe(renderShell);
  renderShell(store);
}

if (typeof document !== 'undefined') {
  initApp();
}
