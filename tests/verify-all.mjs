// Automated Verification Suite: 0-Import Initialization, Worlds 1–4 (0..5 Drones) & Audited Wiki Math
import assert from 'node:assert';
import fs from 'node:fs';

import { EMPTY_EXPORT, SAMPLE_SAVES } from '../js/data/sample-saves.js';
import { store } from '../js/state.js';
import { getDroneSlotCount, getWorldsUnlocked } from '../js/engine/format.js';
import { simulateNextObelisk } from '../js/engine/combat-sim.js';
import { solveDroneLoadouts } from '../js/engine/drone-solver.js';
import { solveContractBuild, getContractRangeCost, getContractCostReduction, getEffectiveContractCap } from '../js/engine/contract-solver.js';
import { computeGemEconomy, buildSaveSnapshot, computeProgressDiff } from '../js/engine/history-gems.js';
import { detectProgressionStage, computeObeliskPierceBreakdown } from '../js/engine/progression-guide.js';
import { buildRoadmapCards } from '../js/engine/roadmap.js';
import { TAB_MAP, VALID_TABS } from '../js/tabs/registry.js';

const RENDERERS = Object.fromEntries(VALID_TABS.map(id => [id, TAB_MAP[id].render]));
const renderOverviewTab = RENDERERS.overview;
const renderDronesTab = RENDERERS.drones;
const renderFishingTab = RENDERERS.fishing;
const renderChallengesTab = RENDERERS.challenges;
const renderContractsTab = RENDERERS.contracts;

function makeMockContainer() {
  return {
    innerHTML: '',
    querySelectorAll() { return []; },
    querySelector() {
      return {
        addEventListener() {},
        focus() {},
        value: '',
        style: {},
      };
    },
  };
}

const BANNED_STRINGS = [
  'spawns frogs every 7.5s',
  '850no',
  '2.5m Contract',
  'Starfruit (2x',
  'Ice Cream (+15%',
];

function assertCleanHtml(html, contextLabel) {
  assert(html && html.length > 50, `[${contextLabel}] Empty rendered HTML`);
  if (html.includes('src=""') || html.includes("src=''")) {
    throw new Error(`[${contextLabel}] Empty img src="" found!`);
  }
  if (html.includes('undefined') || html.includes('NaN')) {
    const idx = html.indexOf('undefined') !== -1 ? html.indexOf('undefined') : html.indexOf('NaN');
    throw new Error(`[${contextLabel}] Found undefined/NaN near: ${html.slice(Math.max(0, idx - 80), idx + 80)}`);
  }
  for (const bad of BANNED_STRINGS) {
    if (html.includes(bad)) {
      throw new Error(`[${contextLabel}] Found banned outdated string "${bad}"`);
    }
  }
}

// 1. Verify index.html & .nojekyll
const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert(indexHtml.length < 10000, `index.html should be lightweight (<10 KB), got ${indexHtml.length} bytes`);
assert(indexHtml.includes('type="module" src="./js/app.js"'), 'index.html must load ./js/app.js as native ES module');
assert(fs.existsSync(new URL('../.nojekyll', import.meta.url)), '.nojekyll must exist for GitHub Pages');

// 2. Verify Default 0-Import State on Boot (`store.hasSave === false`)
assert.strictEqual(store.hasSave, false, 'Webapp must initialize with 0 save imported (store.hasSave === false)');
assert.strictEqual(store.activePresetKey, null, 'Webapp must initialize with no preset selected');

let totalRenders = 0;
for (const tabId of VALID_TABS) {
  const host = makeMockContainer();
  RENDERERS[tabId](host, store, store);
  assertCleanHtml(host.innerHTML, `zero_import::${tabId}`);
  totalRenders++;
  if (tabId === 'overview') {
    assert(host.innerHTML.includes('zero-import-textarea'), '0-import Overview must render the ExportStats import box');
    assert(!host.innerHTML.includes('Account Snapshot'), '0-import Overview must NOT render a fake loaded save');
  }
}

// 3. Test 0-Drone OB1 Save + All 5 Neutral World 1–4 Sample Stages (0..5 Drones × 10 Tabs)
const zeroDroneSave = JSON.parse(JSON.stringify(EMPTY_EXPORT));
zeroDroneSave.stats.obelisk_level = 1;
zeroDroneSave.stats.drone_count = 0;
zeroDroneSave.stats.pickaxe_damage = 12;

const testStages = [
  { key: 'ob1_0d', payload: zeroDroneSave },
  ...SAMPLE_SAVES,
];

for (const stage of testStages) {
  if (stage.key === 'ob1_0d') {
    store.parseAndApplyRawJson(JSON.stringify(stage.payload));
  } else {
    store.loadPreset(stage.key);
  }
  assert.strictEqual(store.hasSave, true, `[${stage.key}] store.hasSave must be true after loading`);

  const s = store.exportData.stats;
  const expectedDrones = getDroneSlotCount(s);
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  assert(worlds >= 1 && worlds <= 4, `[${stage.key}] worlds unlocked must be 1..4`);

  const solved = solveDroneLoadouts(s, 'online');
  assert.strictEqual(solved.droneCount, expectedDrones, `[${stage.key}] droneCount mismatch`);
  assert.strictEqual(solved.canFuel, ob >= 18, `[${stage.key}] canFuel must be false before OB18 and true at OB18+`);

  const actionableCards = buildRoadmapCards(s, 'online').filter(c => !c.blocked);
  assert(actionableCards.length > 0, `[${stage.key}] Must generate actionable To-Do items`);

  for (const card of actionableCards) {
    assert.strictEqual(
      card.drones.length,
      expectedDrones,
      `[${stage.key}] To-Do "${card.title}" must have ${expectedDrones} drones, got ${card.drones.length}`
    );
    if (ob < 18) {
      for (const sl of card.drones) {
        assert.strictEqual(sl.fuelMode, 'no', `[${stage.key}] Pre-OB18 drone "${sl.key}" must be unfueled`);
      }
    }
  }

  for (const tabId of VALID_TABS) {
    const host = makeMockContainer();
    RENDERERS[tabId](host, store, store);
    assertCleanHtml(host.innerHTML, `${stage.key}::${tabId}`);
    totalRenders++;

    if (tabId === 'overview') {
      assert(
        host.innerHTML.includes('chk-mark is-done">✓ Done') || host.innerHTML.includes('chk-mark is-todo">✗ Todo'),
        `[${stage.key}] Overview must render green ✓ Done / red ✗ Todo checklist markers`
      );
      const miniDronesRendered = (host.innerHTML.match(/class="oracle-drone-mini"/g) || []).length;
      assert.strictEqual(
        miniDronesRendered,
        actionableCards.length * expectedDrones,
        `[${stage.key}] Overview To-Do rows (${actionableCards.length}) must render ${actionableCards.length * expectedDrones} animated drones, got ${miniDronesRendered}`
      );
    }
  }

  // Verify Offline Mode on Drones tab
  store.updateFilter({ playMode: 'offline', loadoutFilter: 'all' });
  const offHost = makeMockContainer();
  renderDronesTab(offHost, store, store);
  assertCleanHtml(offHost.innerHTML, `${stage.key}::drones_offline`);
  totalRenders++;
}

// 4. Verify Audited Wiki Math on Stacked-Hamburger OB65 W3 Edge Case Fixture
const ob65Fixture = JSON.parse(JSON.stringify(SAMPLE_SAVES.find(p => p.key === 'w3_late').payload));
Object.assign(ob65Fixture.stats, {
  obelisk_level: 65,
  pickaxe_damage: 5.148777746368957e+32,
  obelisk_armor_reduction_percentage: 42,
  game_speed_multi: 4.83,
  frogger_fuel_grade: 31,
  starburst_fuel_grade: 35,
  midas_fuel_grade: 35,
  veinseeker_fuel_grade: 35,
  angler_fuel_grade: 31,
  black_hole_level: 12,
});
ob65Fixture.stats.workshop_array[22] = 43;  // Hamburger 3 + 0.12*43 = 8.16x
ob65Fixture.stats.workshop_array[27] = 0;   // Starfruit +30% base
ob65Fixture.stats.idols_array[22] = 770;    // Chione +77% Ice Cream Vein Multi
ob65Fixture.stats.pet_array[14] = 4;        // Butterfly Lv 4 (not yet Lv 5)
ob65Fixture.stats.item_uptime_array[14] = 232445512.01105672; // ~557d real-time Hamburger active!
ob65Fixture.stats.item_uptime_array[3] = 35000000;
ob65Fixture.stats.item_uptime_array[2] = 35000000;
ob65Fixture.stats.item_uptime_array[1] = 35000000;

store.parseAndApplyRawJson(JSON.stringify(ob65Fixture));
const ob65Sim = simulateNextObelisk(store.exportData.stats, store.activeBuffs);
assert.strictEqual(ob65Sim.canPierce, false, 'OB65 with stacked Hamburger already in pickaxe_damage cannot pierce OB66');
assert.strictEqual(ob65Sim.armorRatioPct.toFixed(1), '86.4', 'OB66 armor ratio must be exact 86.4%');

const ob65Ov = makeMockContainer();
renderOverviewTab(ob65Ov, store, store);
assert(ob65Ov.innerHTML.includes('514.88no / 595.67no'), 'Must show exact 514.88no / 595.67no OB66 Armor Wall');
assert(ob65Ov.innerHTML.includes('ARMOR WALL (86.4%)'), 'Must show ARMOR WALL (86.4%)');
assert(ob65Ov.innerHTML.includes('557d on save'), 'Must show 557d active Hamburger on save');

const ob65Fi = makeMockContainer();
renderFishingTab(ob65Fi, store, store);
assert(ob65Fi.innerHTML.includes('75no Omeletite'), 'Must show exact 75no Omeletite cost for D9T1');

const ob65Dr = makeMockContainer();
store.updateFilter({ loadoutFilter: 'all' });
renderDronesTab(ob65Dr, store, store);
assert(ob65Dr.innerHTML.includes('0.093% / 7.5s'), 'Must show exact 0.093% / 7.5s Frogger frog roll');
assert(ob65Dr.innerHTML.includes('36 (17,280/hr)'), 'Must show 36 free bombs per 7.5s (17,280/hr)');
assert(ob65Dr.innerHTML.includes('Starfruit (+30% All Star, +10% Nova)'), 'Must show exact W3 Starfruit bonus');
assert(ob65Dr.innerHTML.includes('Ice Cream (2.5x Super Star Spawn)'), 'Must show exact Ice Cream star bonus');
assert(ob65Dr.innerHTML.includes('Ice Cream (+77% Vein Multi via Chione)'), 'Must show exact Chione (770) Ice Cream vein bonus');

assert(ob65Dr.innerHTML.includes('2,500 Rainbow Veins in Rainbow Void Portals on Rainbow Floors'), 'Must show exact DC9 Rainbow Veins drone setup');

const ob65Ch = makeMockContainer();
renderChallengesTab(ob65Ch, store, store);
assert(ob65Ch.innerHTML.includes('Deplete 2.5k Rainbow Veins in Rainbow Void Portals on Rainbow Floors'), 'Must show exact DC9 Rainbow Veins task');

// Toggling Hamburger OFF divides 514.88no by 8.16x -> 63.10no
store.toggleBuff('hamburger');
const unHamHost = makeMockContainer();
renderOverviewTab(unHamHost, store, store);
assert(unHamHost.innerHTML.includes('63.10no / 595.67no'), 'Toggling Hamburger off must drop damage to 63.10no');

// 5. Verify Paste Reset, Butterfly Lv 5 Lockstep & Clear Save back to 0-Import
store.updateFilter({
  oracleFilter: 'blocked',
  loadoutFilter: 'all',
  playMode: 'offline',
  statueFilter: '4',
  idolFilter: '2',
  skillFilter: 'gated',
  chalFilter: 'w4q',
  statQuery: 'pickaxe',
});

ob65Fixture.stats.pet_array[14] = 5; // Butterfly reaches Lv 5
store.parseAndApplyRawJson(JSON.stringify(ob65Fixture));

assert.strictEqual(store.oracleFilter, 'actionable', 'Pasting new JSON must reset oracleFilter');
assert.strictEqual(store.loadoutFilter, 'priority', 'Pasting new JSON must reset loadoutFilter');
assert.strictEqual(store.playMode, 'online', 'Pasting new JSON must reset playMode');
assert.strictEqual(store.statQuery, '', 'Pasting new JSON must clear statQuery');
assert.strictEqual(store.activeBuffs.hamburger, true, 'Pasting new JSON must re-sync activeBuffs');

const bf5Host = makeMockContainer();
renderOverviewTab(bf5Host, store, store);
assert(!bf5Host.innerHTML.includes('Level Butterfly Pet'), 'Butterfly To-Do row must disappear when Butterfly reaches Lv 5');
assert(bf5Host.innerHTML.includes('is-done">✓ Done</span> <span>Level <strong>Butterfly Pet Lv 5+'), 'Gate checklist must show green ✓ Done for Butterfly Lv 5');

store.clearSave();
assert.strictEqual(store.hasSave, false, 'clearSave() must reset store.hasSave back to false');
assert.strictEqual(store.loadoutFilter, 'all', 'clearSave() must return loadoutFilter to all for reference browsing');

// 6. Verify Contracts Solver & 633k W4 Respec Optimizer
const w4ContractSave = JSON.parse(JSON.stringify(SAMPLE_SAVES.find(p => p.key === 'w4_end').payload));
w4ContractSave.stats.obelisk_level = 66;
w4ContractSave.stats.worlds_unlocked = 4;
w4ContractSave.stats.contract_cap_increase = 13;
w4ContractSave.stats.contract_upgrade_cost_reduction = 0.129792;
w4ContractSave.stats.contracts_array = [
  1,18,18,18,18,18,16,16,16,1,14,1,1,1,1,1,18,23,1,23,1,1,1,1,18,18,1,1,18,18,0,0,0,0
];
store.parseAndApplyRawJson(JSON.stringify(w4ContractSave));
store.updateFilter({ contractPoints: 633000, contractGoal: 'veins' });

const cModel = solveContractBuild(store.exportData.stats, 677000, 'stars');
assert(cModel.allocatedTotal > 500000 && cModel.allocatedTotal <= 677000, `Expected valid allocation under 677k budget, got ${cModel.allocatedTotal}`);

// Verify exact exponential cost formula against all 23 in-game screenshot numbers across W1–W4!
const red = getContractCostReduction(store.exportData.stats);
const checkRange = (idx, from, count, expected, tol = 2) => {
  const item = cModel.items.find(x => x.idx === idx);
  const res = getContractRangeCost(item, from, count, red, getEffectiveContractCap(item, store.exportData.stats));
  assert(Math.abs(res.total - expected) <= tol, `Contract idx=${idx} (${item.name}) cost mismatch: got ${res.total}, expected ${expected}`);
};
checkRange(0, 1, 13, 24919, 3);  // Pickaxe Dmg / Contract Buy Max (1->14)
checkRange(1, 0, 18, 675, 1);    // Triple Craft Chance Buy Max (0->18)
checkRange(9, 1, 13, 23331, 1);  // 10x Craft Chance Buy Max (1->14)
checkRange(10, 1, 13, 24919, 3); // Bomb Dmg / Contract Buy Max (1->14)
checkRange(11, 1, 22, 13505, 1); // Ore Sell Price Buy Max (1->23)
checkRange(12, 1, 17, 4810, 1);  // Vein Income Multi Buy Max (1->18)
checkRange(13, 1, 17, 6010, 1);  // Ultra Crit Buy Max (1->18)
checkRange(14, 1, 17, 7214, 1);  // Golden Floor Multi Buy Max (1->18)
checkRange(15, 1, 17, 8416, 1);  // Golden Vein Chance Buy Max (1->18)
checkRange(18, 16, 1, 2289, 1);  // Rainbow Floor Multi Buy 1 (16->17)
checkRange(19, 18, 1, 4087, 1);  // Super Star Supernova Buy 1 (18->19)
checkRange(20, 1, 22, 26191, 5); // Rainbow Floor Chance Buy Max (1->23)
checkRange(21, 1, 10, 2338, 1);  // Golden Ore Chance Buy 10
checkRange(21, 1, 27, 217804, 1);// Golden Ore Chance Buy Max (1->28)
checkRange(22, 1, 10, 2518, 1);  // Omega Crit Buy 10
checkRange(22, 1, 27, 234555, 1);// Omega Crit Buy Max (1->28)
checkRange(23, 1, 10, 2878, 1);  // Pickaxe & Bomb Damage Buy 10
checkRange(23, 1, 17, 19237, 1); // Pickaxe & Bomb Damage Buy Max (1->18)
checkRange(24, 1, 17, 24045, 1); // Star Supergiant Buy Max (1->18)
checkRange(25, 1, 17, 36069, 1); // Super Star Supergiant Buy Max (1->18)
checkRange(26, 1, 10, 17978, 1); // Rainbow Vein Multi Buy 10
checkRange(26, 1, 17, 120226, 1);// Rainbow Vein Multi Buy Max (1->18)
checkRange(27, 1, 17, 156294, 1);// Prismatic Floor Multi Buy Max (1->18)
checkRange(28, 1, 17, 192362, 1);// All Star Multi Buy Max (1->18)
checkRange(29, 1, 17, 228430, 1);// Lootfrog Triple Spawn Buy Max (1->18)

// With 677k budget on Stars & Super Stars, All Star Multiplier (idx 28) must be maxed (18/18)
assert.strictEqual(
  cModel.items.find(x => x.idx === 28).recLvl,
  18,
  'Stars goal on 677k budget must max All Star Multiplier (18/18)'
);

const cHost = makeMockContainer();
renderContractsTab(cHost, store, store);
assertCleanHtml(cHost.innerHTML, 'w4_677k::contracts');
assert(cHost.innerHTML.includes('Rainbow Vein Multiplier'), 'Contracts tab must render Rainbow Vein Multiplier');

// Verify Ores & Bars on 608k budget caps Rainbow Floor Chance (idx 20: 23/23) and Golden Ore Chance (idx 21: 28/28)
const oresModel = solveContractBuild(store.exportData.stats, 608000, 'ores');
assert.strictEqual(oresModel.items.find(x => x.idx === 20).recLvl, 23, 'Ores build on 608k must cap Rainbow Floor Chance (23/23)');
assert.strictEqual(oresModel.items.find(x => x.idx === 21).recLvl, 28, 'Ores build on 608k must cap Golden Ore Chance (28/28)');

// Verify Balanced build maxes Bomb Recharge Rate (idx 3) & Base Game Speed (idx 17) even on tighter 120k budget
const tightBalanced = solveContractBuild(store.exportData.stats, 120000, 'balanced');
assert.strictEqual(tightBalanced.items.find(x => x.idx === 3).recLvl, 18, 'Balanced build must max Bomb Recharge Rate');
assert.strictEqual(tightBalanced.items.find(x => x.idx === 17).recLvl, 23, 'Balanced build must max Base Game Speed');

// Verify Balanced build shows % loss vs 100% cap on unfilled stats
store.updateFilter({ contractPoints: 677000, contractGoal: 'balanced' });
const balHost = makeMockContainer();
renderContractsTab(balHost, store, store);
assertCleanHtml(balHost.innerHTML, 'w4_677k_balanced::contracts');
assert(balHost.innerHTML.includes('% total)'), 'Balanced build must show % total stat loss on unfilled upgrades');

// 7. Verify v2.7.0 Features: Workshop Tab, World 4 & Checklists (3 sub-views), Gem Economy & Save History Diff
const wsHost = makeMockContainer();
RENDERERS.workshop(wsHost, store, store);
assertCleanHtml(wsHost.innerHTML, 'w4::workshop');
assert(wsHost.innerHTML.includes('Starfruit All Star Multi'), 'Workshop tab must render World 4 upgrades');

for (const sub of ['w4', 'w3', 'w4prep']) {
  store.updateFilter({ checklistTab: sub });
  const clHost = makeMockContainer();
  RENDERERS.checklists(clHost, store, store);
  assertCleanHtml(clHost.innerHTML, `w4::checklists_${sub}`);
  totalRenders++;
}
store.toggleManualCheck('w3_gen30');
assert.strictEqual(store.manualChecks.w3_gen30, true, 'toggleManualCheck must toggle manual checklist item');

const gemEcon = computeGemEconomy(store.exportData.stats);
assert(gemEcon.totalGemsHr > 0, 'Gem economy must compute positive Gems/hr');
assert(gemEcon.sinks.length >= 1, 'Gem economy must rank remaining Gem sinks');

const snapPrev = buildSaveSnapshot({ time: 100, stats: { ...store.exportData.stats, pickaxe_damage: 1e30, lootfrogs_caught: 3500 } });
const snapCurr = buildSaveSnapshot({ time: 100.5, stats: { ...store.exportData.stats, pickaxe_damage: 2e30, lootfrogs_caught: 3650 } });
const diff = computeProgressDiff(snapCurr, snapPrev);
assert(diff && Math.abs(diff.elapsedHrs - 12) < 0.01 && diff.dFrogs === 150 && Math.abs(diff.pickaxePct - 100) < 0.01, 'Save history diff must compute elapsed hours and stat deltas');

// 8. Verify v2.8.0 Features: Wiki Progression Stage Advisor, Obelisk Pierce Breakdown & Hide Completed QoL
const w4Stage = detectProgressionStage({ ...store.exportData.stats, worlds_unlocked: 4, world_4_quest_progress: 1, obelisk_level: 66, prism_fuel_grade: 10 });
assert.strictEqual(w4Stage.id, 'w4_early', 'W4 WQ1 must detect w4_early progression stage');
assert(w4Stage.wikiUrl.includes('Guides/Progression_Guide'), 'Progression stage must include Wiki Guide URL');

const ob66Sim = simulateNextObelisk({ ...store.exportData.stats, obelisk_level: 66, worlds_unlocked: 4, pickaxe_damage: 1e33 }, { hamburger: true });
const pierce = computeObeliskPierceBreakdown({ ...store.exportData.stats, obelisk_level: 66, worlds_unlocked: 4 }, ob66Sim, { hamburger: true });
assert(pierce && pierce.levers.length >= 1, 'Obelisk pierce breakdown must list actionable Pickaxe Damage levers when behind next Obelisk');

store.updateFilter({ hideCompleted: true, checklistTab: 'w3' });
const hideHost = makeMockContainer();
RENDERERS.checklists(hideHost, store, store);
assertCleanHtml(hideHost.innerHTML, 'w4::checklists_hide_completed');
store.importManualChecks({ w3_gen30: true });
assert.strictEqual(store.manualChecks.w3_gen30, true, 'importManualChecks must restore backup');
store.resetManualChecks();
assert.strictEqual(Object.keys(store.manualChecks).length, 0, 'resetManualChecks must clear manual checks');

// 9. Verify v2.10.0 Features: Spend Unspent (No Respec), Interactive Pins & Changes Only Filter
const unspentModel = solveContractBuild(store.exportData.stats, 0, 'stars', { mode: 'unspent', unspentBudget: 80000 });
assert(unspentModel.items.every(it => it.delta >= 0), 'Spend Unspent mode must never lower any current Save upgrade level');
assert(unspentModel.unspentAllocated > 0 && unspentModel.unspentAllocated <= 80000, 'Spend Unspent mode must allocate within unspent budget');

const pinnedModel = solveContractBuild(store.exportData.stats, 677000, 'balanced', { mode: 'respec', pins: { 28: 18 } });
assert.strictEqual(pinnedModel.items.find(x => x.idx === 28).recLvl, 18, 'Pinned All Star Multiplier (idx 28) must stay locked at 18');
assert.strictEqual(pinnedModel.items.find(x => x.idx === 28).pinned, true, 'Pinned item must carry pinned=true');

store.updateFilter({ contractMode: 'unspent', contractUnspent: 80000, contractChangesOnly: true });
const unspentHost = makeMockContainer();
renderContractsTab(unspentHost, store, store);
assertCleanHtml(unspentHost.innerHTML, 'w4::contracts_unspent_changes_only');
assert(unspentHost.innerHTML.includes('Spend Unspent (No Respec)'), 'Contracts tab must render Spend Unspent mode');

console.log(`ALL VERIFICATIONS PASSED! (${totalRenders} full tab renders across 0-import + Worlds 1–4 [0..5 drones], Contracts Spend-Unspent/Pins/Action-Strip, Wiki Progression Advisor, Workshop, Checklists & Gem Income verified)`);
