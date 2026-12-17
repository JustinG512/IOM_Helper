// Central Reactive State Store — Initializes with 0 Save Imported unless user saved their own export
import { EMPTY_EXPORT, SAMPLE_SAVES } from './data/sample-saves.js';
import { extractJsonPayload } from './engine/format.js';
import { detectActiveBuffsFromExport } from './engine/combat-sim.js';

const STORAGE_KEY = 'iom_helper_user_save_v1';

export const VALID_TABS = [
  'overview',
  'drones',
  'construct',
  'contracts',
  'pets',
  'stargazing',
  'fishing',
  'arch',
  'skills',
  'challenges',
  'stats',
];

function createDefaultFilters(stats, hasSave = false) {
  return {
    activeBuffs: detectActiveBuffsFromExport(stats || {}),
    oracleFilter: 'actionable',
    loadoutFilter: hasSave ? 'priority' : 'all',
    playMode: 'online',
    statueFilter: 'all',
    idolFilter: 'all',
    skillFilter: hasSave ? 'actionable' : 'all',
    chalFilter: 'divine',
    contractGoal: 'balanced',
    contractWorldFilter: 'all',
    contractPoints: null,
    statQuery: '',
    pendingLoadoutId: null,
  };
}

function loadSavedUserExport() {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && parsed.stats && typeof parsed.stats.obelisk_level === 'number') {
        return { hasSave: true, exportData: parsed, activePresetKey: 'user' };
      }
    }
  } catch (e) {
    // Ignore storage read issues
  }
  return { hasSave: false, exportData: EMPTY_EXPORT, activePresetKey: null };
}

const initial = loadSavedUserExport();

export const store = {
  activeTab: 'overview',
  hasSave: initial.hasSave,
  exportData: initial.exportData,
  activePresetKey: initial.activePresetKey,
  statusMsg: initial.hasSave ? 'Save loaded from browser storage.' : '',
  statusColor: 'var(--green)',
  ...createDefaultFilters(initial.exportData.stats, initial.hasSave),
  _subscribers: new Set(),

  subscribe(fn) {
    this._subscribers.add(fn);
    return () => this._subscribers.delete(fn);
  },

  notify() {
    for (const fn of this._subscribers) fn(this);
  },

  setTab(tabId, updateHash = true) {
    const clean = VALID_TABS.includes(tabId) ? tabId : 'overview';
    this.activeTab = clean;
    if (updateHash && typeof window !== 'undefined' && window.history) {
      try {
        if (window.location.hash !== `#${clean}`) {
          window.history.replaceState(null, '', `#${clean}`);
        }
      } catch (e) {}
    }
    this.notify();
  },

  updateFilter(patch) {
    Object.assign(this, patch);
    this.notify();
  },

  toggleBuff(buffKey) {
    this.activeBuffs = {
      ...this.activeBuffs,
      [buffKey]: !this.activeBuffs[buffKey],
    };
    this.notify();
  },

  clearSave() {
    this.hasSave = false;
    this.exportData = EMPTY_EXPORT;
    this.activePresetKey = null;
    this.statusMsg = '';
    Object.assign(this, createDefaultFilters(EMPTY_EXPORT.stats, false));
    if (typeof localStorage !== 'undefined') {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    }
    this.notify();
  },

  jumpToLoadout(loadoutId) {
    this.pendingLoadoutId = loadoutId || null;
    this.activeTab = 'drones';
    if (typeof window !== 'undefined' && window.history) {
      try {
        if (window.location.hash !== '#drones') {
          window.history.replaceState(null, '', '#drones');
        }
      } catch (e) {}
    }
    this.notify();
  },

  jumpToContracts(goalKey) {
    if (goalKey) this.contractGoal = goalKey;
    this.activeTab = 'contracts';
    if (typeof window !== 'undefined' && window.history) {
      try {
        if (window.location.hash !== '#contracts') {
          window.history.replaceState(null, '', '#contracts');
        }
      } catch (e) {}
    }
    this.notify();
  },

  applyNewExport(statsObj, opts = {}) {
    this.hasSave = true;
    this.exportData = statsObj;
    this.activePresetKey = opts.presetKey || 'user';
    Object.assign(this, createDefaultFilters(statsObj.stats || {}, true));

    if (typeof localStorage !== 'undefined') {
      try {
        if (opts.persist) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(statsObj));
        } else if (opts.clearSaved) {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (e) {}
    }

    this.statusMsg = opts.statusMsg || `Loaded Obelisk ${statsObj.stats.obelisk_level} (${statsObj.version || 'Export'}).`;
    this.statusColor = opts.statusColor || 'var(--green)';
    this.notify();
  },

  loadPreset(presetKey) {
    const preset = SAMPLE_SAVES.find(p => p.key === presetKey);
    if (!preset) return;
    const copy = JSON.parse(JSON.stringify(preset.payload));
    this.applyNewExport(copy, {
      presetKey: preset.key,
      persist: false,
      statusMsg: `Preview: ${preset.label}`,
      statusColor: 'var(--amber)',
    });
  },

  parseAndApplyRawJson(raw) {
    const parsed = extractJsonPayload(raw);
    const statsObj = parsed.stats ? parsed : { stats: parsed, version: 'Export', time: 0 };
    if (typeof statsObj.stats?.obelisk_level !== 'number') {
      throw new Error('Missing stats.obelisk_level in JSON');
    }
    this.applyNewExport(statsObj, {
      presetKey: 'user',
      persist: true,
      statusMsg: `Loaded Obelisk ${statsObj.stats.obelisk_level} (${statsObj.version || 'Export'}).`,
      statusColor: 'var(--green)',
    });
    return statsObj;
  },
};
