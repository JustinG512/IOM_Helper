// Central Reactive State Store — 0-Import Default, Persisted User Prefs & Scoped Change Events
import { EMPTY_EXPORT, SAMPLE_SAVES } from './data/sample-saves.js';
import { extractJsonPayload } from './engine/format.js';
import { detectActiveBuffsFromExport } from './engine/combat-sim.js';
import { buildSaveSnapshot } from './engine/history-gems.js';
import { estimateSpentContractPoints } from './engine/contract-solver.js';
import { VALID_TABS } from './tabs/registry.js';

export { VALID_TABS };

const STORAGE_KEY = 'iom_helper_user_save_v1';
const PREFS_KEY = 'iom_helper_prefs_v1';
const HISTORY_KEY = 'iom_helper_history_v1';
const CHECKS_KEY = 'iom_helper_checks_v1';

function loadJsonKey(key, fallback) {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed !== null && parsed !== undefined) return parsed;
    }
  } catch (e) {}
  return fallback;
}

function saveJsonKey(key, val) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(val));
    }
  } catch (e) {}
}

function savePrefs(storeObj) {
  saveJsonKey(PREFS_KEY, {
    playMode: storeObj.playMode,
    contractGoal: storeObj.contractGoal,
    contractWorldFilter: storeObj.contractWorldFilter,
    contractPoints: storeObj.contractPoints,
    contractMode: storeObj.contractMode,
    contractUnspent: storeObj.contractUnspent,
    contractChangesOnly: !!storeObj.contractChangesOnly,
    checklistTab: storeObj.checklistTab,
    hideCompleted: !!storeObj.hideCompleted,
  });
}

function createDefaultFilters(stats, hasSave = false, savedPrefs = {}) {
  return {
    activeBuffs: detectActiveBuffsFromExport(stats || {}),
    oracleFilter: 'actionable',
    loadoutFilter: hasSave ? 'priority' : 'all',
    playMode: savedPrefs.playMode === 'offline' ? 'offline' : 'online',
    statueFilter: 'all',
    workshopFilter: 'all',
    idolFilter: 'all',
    skillFilter: hasSave ? 'actionable' : 'all',
    chalFilter: 'divine',
    contractGoal: savedPrefs.contractGoal || 'balanced',
    contractWorldFilter: savedPrefs.contractWorldFilter || 'all',
    contractPoints: typeof savedPrefs.contractPoints === 'number' ? savedPrefs.contractPoints : null,
    contractMode: savedPrefs.contractMode === 'unspent' ? 'unspent' : 'respec',
    contractUnspent: typeof savedPrefs.contractUnspent === 'number' ? savedPrefs.contractUnspent : 0,
    contractChangesOnly: !!savedPrefs.contractChangesOnly,
    contractPins: {},
    checklistTab: savedPrefs.checklistTab || 'w4',
    hideCompleted: !!savedPrefs.hideCompleted,
    statQuery: '',
    pendingLoadoutId: null,
  };
}

function loadSavedUserExport() {
  const parsed = loadJsonKey(STORAGE_KEY, null);
  if (parsed && parsed.stats && typeof parsed.stats.obelisk_level === 'number') {
    return { hasSave: true, exportData: parsed, activePresetKey: 'user' };
  }
  return { hasSave: false, exportData: EMPTY_EXPORT, activePresetKey: null };
}

const initial = loadSavedUserExport();
const initialPrefs = loadJsonKey(PREFS_KEY, {});
const initialHistory = Array.isArray(loadJsonKey(HISTORY_KEY, [])) ? loadJsonKey(HISTORY_KEY, []) : [];
const initialChecks = loadJsonKey(CHECKS_KEY, {});

export const store = {
  activeTab: 'overview',
  hasSave: initial.hasSave,
  exportData: initial.exportData,
  activePresetKey: initial.activePresetKey,
  history: initialHistory,
  manualChecks: initialChecks && typeof initialChecks === 'object' ? initialChecks : {},
  statusMsg: initial.hasSave ? 'Save loaded from browser storage.' : '',
  statusColor: 'var(--green)',
  ...createDefaultFilters(initial.exportData.stats, initial.hasSave, initialPrefs),
  _subscribers: new Set(),

  subscribe(fn) {
    this._subscribers.add(fn);
    return () => this._subscribers.delete(fn);
  },

  // scope: 'all' (save/tab changed -> rebuild sidebar + tab) | 'tab' (filter changed -> rebuild active tab only)
  notify(scope = 'all') {
    for (const fn of this._subscribers) fn(this, scope);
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
    this.notify('all');
  },

  updateFilter(patch) {
    Object.assign(this, patch);
    if ('playMode' in patch || 'contractGoal' in patch || 'contractWorldFilter' in patch || 'contractPoints' in patch || 'contractMode' in patch || 'contractUnspent' in patch || 'contractChangesOnly' in patch || 'checklistTab' in patch || 'hideCompleted' in patch) {
      savePrefs(this);
    }
    this.notify('tab');
  },

  setContractPin(idx, level) {
    const next = { ...(this.contractPins || {}) };
    if (level === null || level === undefined) {
      delete next[idx];
    } else {
      next[idx] = level;
    }
    this.contractPins = next;
    this.notify('tab');
  },

  clearContractPins() {
    this.contractPins = {};
    this.notify('tab');
  },

  toggleManualCheck(checkId) {
    this.manualChecks = {
      ...this.manualChecks,
      [checkId]: !this.manualChecks[checkId],
    };
    saveJsonKey(CHECKS_KEY, this.manualChecks);
    this.notify('tab');
  },

  importManualChecks(obj) {
    if (!obj || typeof obj !== 'object') return;
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v) clean[k] = true;
    }
    this.manualChecks = clean;
    saveJsonKey(CHECKS_KEY, this.manualChecks);
    this.notify('tab');
  },

  resetManualChecks() {
    this.manualChecks = {};
    saveJsonKey(CHECKS_KEY, {});
    this.notify('tab');
  },

  clearHistory() {
    this.history = [];
    saveJsonKey(HISTORY_KEY, []);
    this.notify('tab');
  },

  toggleBuff(buffKey) {
    this.activeBuffs = {
      ...this.activeBuffs,
      [buffKey]: !this.activeBuffs[buffKey],
    };
    this.notify('tab');
  },

  clearSave() {
    this.hasSave = false;
    this.exportData = EMPTY_EXPORT;
    this.activePresetKey = null;
    this.statusMsg = '';
    Object.assign(this, createDefaultFilters(EMPTY_EXPORT.stats, false, {}));
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(PREFS_KEY);
      } catch (e) {}
    }
    this.notify('all');
  },

  jumpToLoadout(loadoutId) {
    this.pendingLoadoutId = loadoutId || null;
    this.setTab('drones');
  },

  jumpToContracts(goalKey) {
    if (goalKey) {
      this.contractGoal = goalKey;
      savePrefs(this);
    }
    this.setTab('contracts');
  },

  applyNewExport(statsObj, opts = {}) {
    const prevSpent = this.hasSave ? estimateSpentContractPoints(this.exportData?.stats || {}) : 0;
    const prevTotal = this.hasSave
      ? (this.contractPoints !== null && this.contractPoints !== undefined
        ? this.contractPoints
        : (prevSpent + (this.contractUnspent || 0)))
      : 0;
    const newSpent = estimateSpentContractPoints(statsObj.stats || {});

    this.hasSave = true;
    this.exportData = statsObj;
    this.activePresetKey = opts.presetKey || 'user';
    // Reset all filters cleanly on new paste/preset
    Object.assign(this, createDefaultFilters(statsObj.stats || {}, true, {}));

    // Carry over remaining unspent points if staying in the same prestige (not reset)
    if (opts.persist && prevTotal > newSpent && newSpent >= prevSpent * 0.5 && newSpent > 0) {
      this.contractUnspent = prevTotal - newSpent;
      this.contractPoints = prevTotal;
    }

    if (opts.persist) {
      const snap = buildSaveSnapshot(statsObj);
      const latest = this.history[0];
      const isDup = latest && latest.exportTime === snap.exportTime && latest.ob === snap.ob && latest.relics === snap.relics;
      if (!isDup) {
        this.history = [snap, ...this.history].slice(0, 10);
        saveJsonKey(HISTORY_KEY, this.history);
      }
    }

    if (typeof localStorage !== 'undefined') {
      try {
        if (opts.persist) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(statsObj));
          savePrefs(this);
        } else if (opts.clearSaved) {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (e) {}
    }

    this.statusMsg = opts.statusMsg || `Loaded Obelisk ${statsObj.stats.obelisk_level} (${statsObj.version || 'Export'}).`;
    this.statusColor = opts.statusColor || 'var(--green)';
    this.notify('all');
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
