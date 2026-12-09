// Automated Verification Suite for Zero-Build Native ES Modules App (7 Stage Presets × 10 Tabs)
import assert from 'node:assert';
import fs from 'node:fs';

import { SAMPLE_SAVES } from '../js/data/sample-saves.js';
import { store, VALID_TABS } from '../js/state.js';
import { getDroneSlotCount, getWorldsUnlocked } from '../js/engine/format.js';
import { simulateNextObelisk } from '../js/engine/combat-sim.js';
import { solveDroneLoadouts } from '../js/engine/drone-solver.js';
import { buildRoadmapCards } from '../js/engine/roadmap.js';

import { renderOverviewTab } from '../js/tabs/overview-tab.js';
import { renderDronesTab } from '../js/tabs/drones-tab.js';
import { renderConstructTab } from '../js/tabs/construct-tab.js';
import { renderPetsTab } from '../js/tabs/pets-tab.js';
import { renderStargazingTab } from '../js/tabs/stargazing-tab.js';
import { renderFishingTab } from '../js/tabs/fishing-tab.js';
import { renderArchTab } from '../js/tabs/archaeology-tab.js';
import { renderSkillsTab } from '../js/tabs/skills-tab.js';
import { renderChallengesTab } from '../js/tabs/challenges-tab.js';
import { renderEconomyStatsTab } from '../js/tabs/economy-stats-tab.js';

const RENDERERS = {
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

function makeMockContainer() {
  return {
    innerHTML: '',
    querySelectorAll() { return []; },
    querySelector() { return null; },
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

// 1. Verify index.html & .nojekyll exist and index.html is clean & lightweight
const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert(indexHtml.length < 10000, `index.html should be a lightweight shell (<10 KB), got ${indexHtml.length} bytes`);
assert(indexHtml.includes('type="module" src="./js/app.js"'), 'index.html must load ./js/app.js as native ES module');
assert(fs.existsSync(new URL('../.nojekyll', import.meta.url)), '.nojekyll must exist for GitHub Pages');

// 2. Test all 7 Stage Presets × all 10 Tabs (70 full renders) + Dynamic 0..5 Drone Slot Counts!
let totalRenders = 0;
for (const preset of SAMPLE_SAVES) {
  store.loadPreset(preset.key);
  const s = store.exportData.stats;
  const expectedDrones = getDroneSlotCount(s);
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;

  // Verify dynamic drone solver respects exact 0..5 slot count & pre-OB18 fuel lock
  const solved = solveDroneLoadouts(s, 'online');
  assert.strictEqual(solved.droneCount, expectedDrones, `[${preset.key}] droneCount mismatch`);
  assert.strictEqual(solved.canFuel, ob >= 18, `[${preset.key}] canFuel must be false before OB18 and true at OB18+`);

  const actionableCards = buildRoadmapCards(s, 'online').filter(c => !c.blocked);
  assert(actionableCards.length > 0, `[${preset.key}] Must generate at least 1 actionable Do Now card`);

  for (const card of actionableCards) {
    assert.strictEqual(
      card.drones.length,
      expectedDrones,
      `[${preset.key}] Card "${card.title}" must have ${expectedDrones} drones for a ${expectedDrones}-drone player, got ${card.drones.length}`
    );
    if (ob < 18) {
      for (const sl of card.drones) {
        assert.strictEqual(sl.fuelMode, 'no', `[${preset.key}] Pre-OB18 drone "${sl.key}" must be unfueled`);
      }
    }
  }

  // Render every single tab for this preset and verify clean HTML
  for (const tabId of VALID_TABS) {
    const host = makeMockContainer();
    RENDERERS[tabId](host, store, store);
    assertCleanHtml(host.innerHTML, `${preset.key}::${tabId}`);
    totalRenders++;

    if (tabId === 'overview') {
      // Check green ✓ Done or red ✗ Todo badges exist in top Gate Sequence
      assert(
        host.innerHTML.includes('chk-mark is-done">✓ Done') || host.innerHTML.includes('chk-mark is-todo">✗ Todo'),
        `[${preset.key}] Overview must render green ✓ Done / red ✗ Todo badges in Gate Sequence`
      );
      // Verify exact total animated mini-drones across all actionable Do Now cards
      const miniDronesRendered = (host.innerHTML.match(/class="oracle-drone-mini"/g) || []).length;
      assert.strictEqual(
        miniDronesRendered,
        actionableCards.length * expectedDrones,
        `[${preset.key}] Overview Do Now cards (${actionableCards.length}) must render ${actionableCards.length * expectedDrones} animated drones, got ${miniDronesRendered}`
      );
    }
  }

  // Also test Offline Mode on Drones tab for every preset
  store.updateFilter({ playMode: 'offline', loadoutFilter: 'all' });
  const offHost = makeMockContainer();
  renderDronesTab(offHost, store, store);
  assertCleanHtml(offHost.innerHTML, `${preset.key}::drones_offline`);
  totalRenders++;
}

// 3. Verify Exact Audited Wiki Math on User's OB65 W3 (4-Drone) Save
store.loadPreset('ob65_user_w3');
const ob65Sim = simulateNextObelisk(store.exportData.stats, store.activeBuffs);
assert.strictEqual(ob65Sim.canPierce, false, 'OB65 save with stacked Hamburger already included in pickaxe_damage cannot pierce OB66');
assert.strictEqual(ob65Sim.armorRatioPct.toFixed(1), '86.4', 'OB66 armor ratio must be exact 86.4%');

const ob65Host = makeMockContainer();
renderOverviewTab(ob65Host, store, store);
assert(ob65Host.innerHTML.includes('514.88no / 595.67no'), 'Must show exact 514.88no / 595.67no OB66 Armor Wall');
assert(ob65Host.innerHTML.includes('ARMOR WALL (86.4%)'), 'Must show ARMOR WALL (86.4%)');
assert(ob65Host.innerHTML.includes('557d on save'), 'Must show 557d active Hamburger on save');
assert(ob65Host.innerHTML.includes('0.093% / 7.5s'), 'Must show exact 0.093% / 7.5s Frogger frog roll');
assert(ob65Host.innerHTML.includes('36 (17,280/hr)'), 'Must show 36 free bombs per 7.5s (17,280/hr)');
assert(ob65Host.innerHTML.includes('75no Omeletite'), 'Must show exact 75no Omeletite cost for D9T1');
assert(ob65Host.innerHTML.includes('2,500 Rainbow Veins in Rainbow Void Portals on Rainbow Floors'), 'Must show exact DC9 Rainbow Veins task');
assert(ob65Host.innerHTML.includes('Starfruit (+30% All Star, +10% Nova)'), 'Must show exact W3 Starfruit bonus');
assert(ob65Host.innerHTML.includes('Ice Cream (2.5x Super Star Spawn)'), 'Must show exact Ice Cream star bonus');
assert(ob65Host.innerHTML.includes('Ice Cream (+77% Vein Multi via Chione)'), 'Must show exact Chione (770) Ice Cream vein bonus');

// Toggling Hamburger OFF divides 514.88no by 8.16x -> 63.10no
store.toggleBuff('hamburger');
const unHamHost = makeMockContainer();
renderOverviewTab(unHamHost, store, store);
assert(unHamHost.innerHTML.includes('63.10no / 595.67no'), 'Toggling Hamburger off must drop damage to 63.10no');

// 4. Verify Full-State Paste Reset & Butterfly Lv 5 Clearing Lockstep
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

const updatedSave = JSON.parse(JSON.stringify(SAMPLE_SAVES[0].payload));
updatedSave.stats.pet_array[14] = 5; // Butterfly Lv 5!
updatedSave.stats.skill_tree_nodes_array[63] = 1; // Auto-Prestige bought!
store.parseAndApplyRawJson(JSON.stringify(updatedSave));

assert.strictEqual(store.oracleFilter, 'actionable', 'Pasting new JSON must reset oracleFilter');
assert.strictEqual(store.loadoutFilter, 'priority', 'Pasting new JSON must reset loadoutFilter');
assert.strictEqual(store.playMode, 'online', 'Pasting new JSON must reset playMode');
assert.strictEqual(store.statQuery, '', 'Pasting new JSON must clear statQuery');
assert.strictEqual(store.activeBuffs.hamburger, true, 'Pasting new JSON must re-sync activeBuffs from item_uptime_array');

const bf5Host = makeMockContainer();
renderOverviewTab(bf5Host, store, store);
assert(!bf5Host.innerHTML.includes('Level Butterfly Pet'), 'Butterfly card must disappear when Butterfly reaches Lv 5');
assert(bf5Host.innerHTML.includes('is-done">✓ Done</span> <span>Level <strong>Butterfly Pet Lv 5+'), 'Top checklist must show green ✓ Done for Butterfly Lv 5');

console.log(`ALL VERIFICATIONS PASSED! (${totalRenders} full tab renders across 0..5 drone saves, Wiki math & paste-reset verified)`);
