// Contract Points Cost Calculator, Stat-Loss Estimator & Goal-Aware Respec Optimizer
import { CONTRACT_UPGRADES } from '../data/contracts.js';
import { getWorldsUnlocked } from './format.js';

export function getEffectiveContractCap(upg, s) {
  const capInc = s?.contract_cap_increase || 0;
  return upg.baseMax + capInc;
}

export function getContractCostReduction(s) {
  const red = s?.contract_upgrade_cost_reduction;
  return typeof red === 'number' && red > 0 ? red : 1;
}

// Exact exponential scaling verified against in-game Buy-10 & Buy-Max screenshots
export function getContractLevelCost(upg, nextLevelNum, costRed) {
  const growth = upg.growth || 1.3;
  const raw = upg.baseCost * Math.pow(growth, Math.max(0, nextLevelNum - 1)) * costRed;
  return Math.max(1, Math.round(raw));
}

export function getContractRangeCost(upg, fromLvl, count, costRed, effCap) {
  const target = Math.min(effCap, fromLvl + count);
  let total = 0;
  for (let lv = fromLvl + 1; lv <= target; lv++) {
    total += getContractLevelCost(upg, lv, costRed);
  }
  return { total, target, bought: target - fromLvl };
}

export function estimateSpentContractPoints(s) {
  const arr = s?.contracts_array || [];
  const costRed = getContractCostReduction(s);
  let spent = 0;
  for (const upg of CONTRACT_UPGRADES) {
    const lvl = arr[upg.idx] || 0;
    for (let k = 1; k <= lvl; k++) {
      spent += getContractLevelCost(upg, k, costRed);
    }
  }
  return spent;
}

function getGoalWeight(upg, goalKey, s) {
  const worlds = getWorldsUnlocked(s);
  const inGoal = upg.tags.includes(goalKey);
  let w = inGoal ? 10 : 1.5;

  // Universal max-priority multipliers
  if (upg.idx === 17) w += 6; // Base Game Speed
  if (upg.idx === 3) w += 4;  // Bomb Recharge Rate

  if (goalKey === 'stars') {
    if ([16, 19, 24, 25, 28, 31].includes(upg.idx)) w += 16;
    if (upg.idx === 28 && worlds >= 4) w += 10; // All Star Multiplier
  } else if (goalKey === 'veins') {
    if ([12, 14, 15, 18, 20, 26, 27, 30, 33].includes(upg.idx)) w += 14;
    if (upg.idx === 26 && worlds >= 4) w += 10; // Rainbow Vein Multiplier
  } else if (goalKey === 'ores' || goalKey === 'contracts') {
    if ([1, 7, 9, 14, 18, 20, 21, 27, 30, 32, 33].includes(upg.idx)) w += 14;
    if ([14, 18, 20, 21].includes(upg.idx)) w += 14; // Golden/Rainbow Floor & Golden Ore Chance
    if (upg.idx === 27 && worlds >= 4) w += 8; // Prismatic Floor Multi
  } else if (goalKey === 'gold') {
    if ([11, 14, 18, 20, 21, 27].includes(upg.idx)) w += 16;
    if ([11, 20, 21].includes(upg.idx)) w += 12; // Ore Sell Price, Rainbow Floor & Golden Ore
  } else if (goalKey === 'obelisk') {
    if ([0, 2, 5, 6, 10, 13, 22, 23].includes(upg.idx)) w += 14;
    if ([0, 23].includes(upg.idx)) w += 10; // Pickaxe Dmg/Contract & 1.08x Pickaxe & Bomb Damage
  } else if (goalKey === 'frogs') {
    if ([3, 15, 17, 26, 29].includes(upg.idx)) w += 14;
    if (upg.idx === 29 && worlds >= 4) w += 10; // Lootfrog Triple Spawn
  } else {
    // Balanced: favor high-impact W1–W4 multipliers
    if (upg.world >= 3) w += 3;
    if ([3, 14, 15, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29].includes(upg.idx)) w += 6;
  }

  // Secondary farming boost for Bomb Damage across all farming modes
  if (goalKey !== 'balanced' && !inGoal && (upg.idx === 10 || upg.idx === 23)) {
    w += 5;
  }

  return w;
}

// Computes the missing bonus and relative % loss vs a maxed (effCap) upgrade using the imported save stats
export function computeContractStatLoss(item, s) {
  const missing = Math.max(0, item.effCap - item.recLvl);
  if (missing === 0) return null;

  const statMap = {
    2:  { step: 2,    unit: '%', cur: s?.pickaxe_super_crit_chance },
    3:  { step: 3,    unit: '%', cur: s?.bomb_recharge_speed },
    5:  { step: 8,    unit: '%', cur: (s?.pickaxe_crit_damage || 1) * 100 },
    6:  { step: 15,   unit: '%', cur: null },
    7:  { step: 5,    unit: '%', cur: null },
    8:  { step: 10,   unit: '%', cur: null },
    9:  { step: 1,    unit: '%', cur: s?.craft_10x_chance },
    11: { step: 15,   unit: '%', cur: (s?.ore_sell_price_multi || 1) * 100 },
    12: { step: 4,    unit: '%', cur: (s?.vein_income_multi || 1) * 100 },
    13: { step: 1,    unit: '%', cur: s?.pickaxe_ultra_crit_chance },
    14: { step: 3,    unit: '%', cur: (s?.golden_floor_multi || 1) * 100 },
    15: { step: 1,    unit: '%', cur: s?.golden_vein_chance },
    16: { step: 3,    unit: '%', cur: s?.super_star_spawn_multi ? s.super_star_spawn_multi * 100 : null },
    17: { step: 1,    unit: '%', cur: (s?.game_speed_multi || 1) * 100 },
    18: { step: 2,    unit: '%', cur: (s?.rainbow_floor_multi || 1) * 100 },
    19: { step: 0.15, unit: '%', cur: s?.super_star_supernova_chance },
    20: { step: 0.3,  unit: '%', cur: s?.rainbow_floor_chance },
    21: { step: 0.2,  unit: '%', cur: s?.golden_ore_chance },
    22: { step: 2,    unit: '%', cur: s?.pickaxe_omega_crit_chance },
    23: { mult: 1.08 },
    24: { step: 0.2,  unit: '%', cur: s?.star_supergiant_chance },
    25: { step: 0.1,  unit: '%', cur: s?.super_star_supergiant_chance },
    26: { step: 1,    unit: '%', cur: (s?.rainbow_vein_multi || 1) * 100 },
    27: { step: 0.5,  unit: '%', cur: (s?.prismatic_floor_multi || 1) * 100 },
    28: { step: 0.65, unit: '%', cur: (s?.all_star_multi || 1) * 100 },
    29: { step: 0.1,  unit: '%', cur: s?.lootfrog_triple_spawn_chance },
    30: { step: 0.1,  unit: '%', cur: s?.golden_void_portal_chance },
  };

  const spec = statMap[item.idx];
  if (spec?.mult) {
    const lossPct = (1 - Math.pow(spec.mult, item.recLvl) / Math.pow(spec.mult, item.effCap)) * 100;
    return {
      missingLabel: `${Math.pow(spec.mult, item.recLvl).toFixed(2)}x vs ${Math.pow(spec.mult, item.effCap).toFixed(2)}x`,
      relLossPct: lossPct,
    };
  }
  if (!spec) {
    const pctOfCap = item.effCap > 0 ? (missing / item.effCap) * 100 : null;
    return {
      missingLabel: `-${missing} ${missing === 1 ? 'lvl' : 'lvls'}`,
      relLossPct: pctOfCap,
      relSuffix: 'of cap',
    };
  }

  const missingAmt = missing * spec.step;
  const missingLabel = `-${missingAmt >= 1 ? missingAmt.toFixed(1).replace(/\.0$/, '') : missingAmt.toFixed(2)}${spec.unit}`;

  if (typeof spec.cur === 'number' && spec.cur > 0) {
    const notInSave = Math.max(0, item.effCap - (item.curLvl || 0));
    const maxVal = spec.cur + notInSave * spec.step;
    const relLossPct = (missingAmt / Math.max(0.01, maxVal)) * 100;
    return { missingLabel, relLossPct };
  }

  return { missingLabel, relLossPct: null };
}

export function solveContractBuild(s, budgetPoints, goalKey = 'balanced', opts = {}) {
  const ob = s?.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const costRed = getContractCostReduction(s);
  const arr = s?.contracts_array || [];
  const mode = opts.mode === 'unspent' ? 'unspent' : 'respec';
  const pins = opts.pins && typeof opts.pins === 'object' ? opts.pins : {};
  const spentOnSave = estimateSpentContractPoints(s);
  const unspentBudget = Math.max(0, Number(opts.unspentBudget) || 0);
  const budget = mode === 'unspent'
    ? spentOnSave + unspentBudget
    : Math.max(0, Number(budgetPoints) || 0);

  const items = CONTRACT_UPGRADES.map(upg => {
    const unlocked = upg.world <= worlds && ob >= upg.ob;
    const curLvl = arr[upg.idx] || 0;
    const effCap = getEffectiveContractCap(upg, s);
    const buy10 = getContractRangeCost(upg, curLvl, 10, costRed, effCap);
    const curCost = getContractRangeCost(upg, 0, curLvl, costRed, effCap).total;
    const weight = getGoalWeight(upg, goalKey, s);
    return {
      ...upg,
      unlocked,
      curLvl,
      curCost,
      effCap,
      buy1Cost: curLvl < effCap ? getContractLevelCost(upg, curLvl + 1, costRed) : 0,
      buy10Cost: buy10.total,
      buy10Count: buy10.bought,
      weight,
      pinned: false,
      recLvl: mode === 'unspent' ? curLvl : 0,
      recCost: mode === 'unspent' ? curCost : 0,
      addedCost: 0,
      loss: null,
    };
  });

  let remaining = mode === 'unspent' ? unspentBudget : budget;

  // Apply user-pinned levels first
  for (const it of items) {
    if (!it.unlocked) continue;
    if (pins[it.idx] !== undefined && pins[it.idx] !== null) {
      const minLvl = mode === 'unspent' ? it.curLvl : 0;
      const target = Math.max(minLvl, Math.min(it.effCap, Math.round(Number(pins[it.idx]) || 0)));
      it.pinned = true;
      if (mode === 'unspent') {
        const addCost = getContractRangeCost(it, it.curLvl, target - it.curLvl, costRed, it.effCap).total;
        it.recLvl = target;
        it.addedCost = addCost;
        it.recCost = it.curCost + addCost;
        remaining -= addCost;
      } else {
        const totCost = getContractRangeCost(it, 0, target, costRed, it.effCap).total;
        it.recLvl = target;
        it.recCost = totCost;
        remaining -= totCost;
      }
    }
  }

  // Phase 1 (Respec only): Seed 1 level in each unpinned unlocked prerequisite ("Need 1 of Previous Upgrade")
  const unlockedItems = items.filter(it => it.unlocked);
  if (mode === 'respec' && remaining > 0 && unlockedItems.length > 0) {
    for (const it of unlockedItems) {
      if (it.pinned) continue;
      const c1 = getContractLevelCost(it, 1, costRed);
      if (c1 <= remaining) {
        it.recLvl = 1;
        it.recCost = c1;
        remaining -= c1;
      } else {
        break;
      }
    }
  }

  const allocatePass = (predicate) => {
    if (remaining <= 0) return;
    let iter = 0;
    while (iter++ < 2000) {
      let best = null;
      let bestRoi = -1;
      let bestStepCost = 0;

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.unlocked || it.pinned || it.recLvl >= it.effCap || !predicate(it)) continue;
        if (i > 0 && items[i - 1].recLvl < 1) continue;
        const stepCost = getContractLevelCost(it, it.recLvl + 1, costRed);
        if (stepCost > remaining) continue;
        const roi = (it.weight * 1000) / Math.pow(stepCost, 0.72);
        if (roi > bestRoi) {
          bestRoi = roi;
          best = it;
          bestStepCost = stepCost;
        }
      }

      if (!best) break;
      best.recLvl += 1;
      best.recCost += bestStepCost;
      if (mode === 'unspent') best.addedCost += bestStepCost;
      remaining -= bestStepCost;
    }
  };

  // Phase 1.5: Always max Bomb Recharge Rate (idx 3) and Base Game Speed (idx 17) first in every build
  allocatePass(it => it.idx === 3 || it.idx === 17);

  if (goalKey !== 'balanced') {
    // Phase 2: Cap all in-goal upgrades first before spending leftover points elsewhere
    allocatePass(it => it.tags.includes(goalKey));
  }
  // Phase 3: Spend any remaining budget across all unlocked upgrades
  allocatePass(() => true);

  for (const it of items) {
    it.delta = it.unlocked ? (it.recLvl - it.curLvl) : 0;
    it.loss = it.unlocked ? computeContractStatLoss(it, s) : null;
  }

  const overBudget = remaining < 0 ? -remaining : 0;
  const unspentAllocated = mode === 'unspent' ? (unspentBudget - remaining) : 0;
  const allocatedTotal = mode === 'unspent' ? (spentOnSave + unspentAllocated) : (budget - remaining);

  const basePts = s?.contract_points_rewarded || 10;
  const p2 = Math.min(100, s?.contract_double_points_chance || 0) / 100;
  const p3 = Math.min(100, s?.contract_triple_points_chance || 0) / 100;
  const p5 = Math.min(100, s?.contract_5x_points_chance || 0) / 100;
  const p10 = Math.min(100, s?.contract_10x_points_chance || 0) / 100;
  const expectedPtsPerContract = basePts * (1 + p2) * (1 + 2 * p3) * (1 + 4 * p5) * (1 + 9 * p10);

  return {
    ob,
    worlds,
    mode,
    costRed,
    budget,
    unspentBudget,
    unspentAllocated,
    allocatedTotal,
    remaining: Math.max(0, remaining),
    overBudget,
    spentOnSave,
    expectedPtsPerContract,
    items,
    recommended: items
      .filter(it => it.recLvl > 0)
      .sort((a, b) => (b.weight - a.weight) || (b.recCost - a.recCost)),
  };
}
