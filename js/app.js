// Application Shell, Sidebar Router, 0-Import State & Global Paste Controller
import { UI } from './data/ui-sprites.js';
import { SAMPLE_SAVES } from './data/sample-saves.js';
import { SKILLS } from './data/skills.js';
import { store } from './state.js';
import { getWorldsUnlocked, getDroneSlotCount } from './engine/format.js';
import { buildRoadmapCards } from './engine/roadmap.js';
import { TAB_GROUPS, TAB_REGISTRY, TAB_MAP, VALID_TABS } from './tabs/registry.js';

export const APP_VERSION = 'v2.10.0';

let toastTimer = null;
function showToast(msg, isError = false) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('app-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'app-toast';
    el.className = 'app-toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.toggle('is-error', !!isError);
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export function initApp() {
  document.getElementById('brand-logo').src = UI.logo;
  const verEl = document.getElementById('app-version');
  if (verEl) verEl.textContent = APP_VERSION;
  if (typeof window !== 'undefined') window.__iomToast = showToast;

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
      const loaded = store.parseAndApplyRawJson(rawText);
      drawer.classList.remove('open');
      showToast(`Loaded World ${getWorldsUnlocked(loaded.stats)} • Obelisk ${loaded.stats.obelisk_level}`);
      if (typeof window.scrollTo === 'function') {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      }
    } catch (err) {
      showToast('Invalid ExportStats JSON', true);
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

  function renderSidebarAndChrome(state) {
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
      const sampleLabel = isSample ? `<span class="tag tag-amber">Sample</span>` : '';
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

    const counts = {
      overview: doNowCount,
      drones: state.hasSave ? `${drones}/5` : null,
      skills: buyableSkills > 0 ? buyableSkills : null,
    };

    sidebarNavEl.innerHTML = TAB_GROUPS.map(grp => {
      const items = TAB_REGISTRY.filter(t => t.group === grp.id);
      if (!items.length) return '';
      return `
        <div class="nav-group-label">${grp.label}</div>
        ${items.map(t => `
          <button class="nav-item ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" type="button">
            <img class="pixel" src="${t.icon}" alt="" />
            <span>${t.label}</span>
            ${counts[t.id] !== undefined && counts[t.id] !== null ? `<span class="nav-count">${counts[t.id]}</span>` : ''}
          </button>
        `).join('')}
      `;
    }).join('');

    sidebarNavEl.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => store.setTab(btn.getAttribute('data-tab')));
    });
  }

  function renderActiveTab(state) {
    tabHostEl.innerHTML = '';
    const tabDef = TAB_MAP[state.activeTab] || TAB_MAP.overview;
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
      tabDef.render(contentWrap, state, store);
    } else {
      tabDef.render(tabHostEl, state, store);
    }
  }

  function render(state, scope = 'all') {
    if (scope === 'all') {
      renderSidebarAndChrome(state);
    }
    renderActiveTab(state);
  }

  store.subscribe(render);
  render(store, 'all');
}

if (typeof document !== 'undefined') {
  initApp();
}
