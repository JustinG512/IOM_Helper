// Central Reactive State Store, LocalStorage Persistence & Full-App Paste Reset
import { DEFAULT_EXPORT, SAMPLE_SAVES } from './data/sample-saves.js';
import { extractJsonPayload } from './engine/format.js';
import { detectActiveBuffsFromExport } from './engine/combat-sim.js';

const STORAGE_KEY = 'iom_planner_custom_save';

export const VALID_TABS = [
  'overview',
  'drones',
  'construct',
  'pets',
  'stargazing',
  'fishing',
  'arch',
  'skills',
  'challenges',
  'stats',
];

function createDefaultFilters(stats) {
  return {
    activeBuffs: detectActiveBuffsFromExport(stats || {}),
    oracleFilter: 'actionable',
    loadoutFilter: 'priority',
    playMode: 'online',
    statueFilter: 'all',
    idolFilter: 'all',
    skillFilter: 'actionable',
    chalFilter: 'divine',
    statQuery: '',
  };
}

function loadInitialExport() {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && parsed.stats && typeof parsed.stats.obelisk_level === 'number') {
        return { exportData: parsed, activePresetKey: 'custom' };
      }
    }
  } catch (e) {
    // Ignore storage errors
  }
  return { exportData: DEFAULT_EXPORT, activePresetKey: 'ob65_user_w3' };
}

const initial = loadInitialExport();

export const store = {
  activeTab: 'overview',
  exportData: initial.exportData,
  activePresetKey: initial.activePresetKey,
  statusMsg: 'Save loaded.',
  statusColor: 'var(--emerald)',
  ...createDefaultFilters(initial.exportData.stats),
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
    if (updateHash && typeof window !== 'undefined' && window.location) {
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

  applyNewExport(statsObj, opts = {}) {
    this.exportData = statsObj;
    this.activePresetKey = opts.presetKey || 'custom';
    Object.assign(this, createDefaultFilters(statsObj.stats || {}));

    if (opts.resetTabToOverview) {
      this.activeTab = 'overview';
      if (typeof window !== 'undefined' && window.history) {
        try { window.history.replaceState(null, '', '#overview'); } catch (e) {}
      }
    }

    if (typeof localStorage !== 'undefined') {
      try {
        if (opts.persist) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(statsObj));
        } else if (opts.clearSaved) {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (e) {}
    }

    this.statusMsg = opts.statusMsg || `Page reset with new save (${statsObj.version || 'v2.2'}) — Obelisk ${statsObj.stats.obelisk_level}.`;
    this.statusColor = opts.statusColor || 'var(--emerald)';
    this.notify();
  },

  loadPreset(presetKey) {
    const preset = SAMPLE_SAVES.find(p => p.key === presetKey) || SAMPLE_SAVES[0];
    const copy = JSON.parse(JSON.stringify(preset.payload));
    this.applyNewExport(copy, {
      presetKey: preset.key,
      clearSaved: preset.key === 'ob65_user_w3',
      resetTabToOverview: false,
      statusMsg: `Page reset to ${preset.label}.`,
      statusColor: preset.key === 'ob65_user_w3' ? 'var(--emerald)' : 'var(--cyan)',
    });
  },

  parseAndApplyRawJson(raw) {
    const parsed = extractJsonPayload(raw);
    const statsObj = parsed.stats ? parsed : { stats: parsed, version: 'Custom', time: 0 };
    if (typeof statsObj.stats?.obelisk_level !== 'number') {
      throw new Error('Missing stats.obelisk_level in JSON');
    }
    this.applyNewExport(statsObj, {
      presetKey: 'custom',
      persist: true,
      resetTabToOverview: false,
      statusMsg: `Page reset with new save (${statsObj.version || 'v2.2'}) — Obelisk ${statsObj.stats.obelisk_level}.`,
      statusColor: 'var(--emerald)',
    });
    return statsObj;
  },
};
