// Contract Points Cost Calculator & Goal-Aware Respec Optimizer
import { CONTRACT_UPGRADES } from '../data/contracts.js';
import { getWorldsUnlocked } from './format.js';

export function getEffectiveContractCap(upg, s) {
  const capInc = s?.contract_cap_increase || 0;
  // Per-contract damage upgrades stay at 1 if unscaled, otherwise add capInc
  if (upg.idx === 0 || upg.idx === 9) {
    return Math.max(upg.baseMax, s?.contracts_array?.[upg.idx] || 1);
  }
  return upg.baseMax + capInc;
}

export function getContractCostReduction(s) {
  const red = s?.contract_upgrade_cost_reduction;
  return typeof red === 'number' && red > 0 ? red : 1;
}

// Exact 1.30x per-level exponential scaling verified against in-game Buy-10 & Buy-Max screenshots
export function getContractLevelCost(upg, nextLevelNum, costRed) {
  const raw = upg.baseCost * Math.pow(1.3, Math.max(0, nextLevelNum - 1)) * costRed;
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

  // Base relevance weight
  let w = inGoal ? 10 : 1.5;

  // Universal high-value multipliers
  if (upg.idx === 16) w += 6; // Base Game Speed
  if (upg.idx === 3) w += 4;  // Bomb Recharge Rate

  // Goal-specific emphasis using save stats
  if (goalKey === 'stars') {
    if ([14, 17, 24, 28, 29, 32, 35].includes(upg.idx)) w += 14;
    if (upg.idx === 32 && worlds >= 4) w += 8; // All Star Multiplier
  } else if (goalKey === 'veins') {
    if ([10, 13, 20, 22, 23, 30, 34, 37].includes(upg.idx)) w += 14;
    if (upg.idx === 30 && worlds >= 4) w += 10; // Rainbow Vein Multiplier
  } else if (goalKey === 'ores' || goalKey === 'contracts') {
    if ([1, 6, 7, 12, 15, 18, 22, 26, 31, 36].includes(upg.idx)) w += 13;
    if (upg.idx === 31 && worlds >= 4) w += 8; // Prismatic Floor Multi
  } else if (goalKey === 'obelisk') {
    if ([0, 2, 9, 11, 19, 25, 27].includes(upg.idx)) w += 14;
    if (upg.idx === 25) w += 8; // 1.08x Pickaxe & Bomb Damage
  } else if (goalKey === 'frogs') {
    if ([3, 13, 16, 30, 33].includes(upg.idx)) w += 14;
    if (upg.idx === 33 && worlds >= 4) w += 10; // Lootfrog Triple Spawn
  } else {
    // Balanced: favor high-impact W1-W4 multipliers
    if (upg.world >= 3) w += 3;
    if ([3, 12, 13, 15, 16, 17, 25, 28, 29, 30, 31, 32, 33].includes(upg.idx)) w += 6;
  }

  return w;
}

export function solveContractBuild(s, budgetPoints, goalKey = 'balanced') {
  const ob = s?.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const costRed = getContractCostReduction(s);
  const arr = s?.contracts_array || [];
  const budget = Math.max(0, Number(budgetPoints) || 0);

  const items = CONTRACT_UPGRADES.map(upg => {
    const unlocked = upg.world <= worlds && ob >= upg.ob;
    const curLvl = arr[upg.idx] || 0;
    const effCap = getEffectiveContractCap(upg, s);
    const buy10 = getContractRangeCost(upg, curLvl, 10, costRed, effCap);
    const weight = getGoalWeight(upg, goalKey, s);
    return {
      ...upg,
      unlocked,
      curLvl,
      effCap,
      buy1Cost: curLvl < effCap ? getContractLevelCost(upg, curLvl + 1, costRed) : 0,
      buy10Cost: buy10.total,
      buy10Count: buy10.bought,
      weight,
      recLvl: 0,
      recCost: 0,
    };
  });

  // Simulate fresh respec allocation from 0 up to effCap by highest ROI (weight / nextCost)
  let remaining = budget;
  const maxIterations = 2000;
  let iter = 0;

  while (iter++ < maxIterations) {
    let best = null;
    let bestRoi = -1;
    let bestStepCost = 0;

    for (const it of items) {
      if (!it.unlocked || it.recLvl >= it.effCap) continue;
      const stepCost = getContractLevelCost(it, it.recLvl + 1, costRed);
      if (stepCost > remaining) continue;
      // Scale ROI gently so lower-cost high-value upgrades cap before dumping all points into one expensive W4 node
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
    remaining -= bestStepCost;
  }

  const spentOnSave = estimateSpentContractPoints(s);
  const allocatedTotal = budget - remaining;

  // Expected points per contract from save stats
  const basePts = s?.contract_points_rewarded || 10;
  const p2 = Math.min(100, s?.contract_double_points_chance || 0) / 100;
  const p3 = Math.min(100, s?.contract_triple_points_chance || 0) / 100;
  const p5 = Math.min(100, s?.contract_5x_points_chance || 0) / 100;
  const p10 = Math.min(100, s?.contract_10x_points_chance || 0) / 100;
  const expectedPtsPerContract = basePts * (1 + p2) * (1 + 2 * p3) * (1 + 4 * p5) * (1 + 9 * p10);

  return {
    ob,
    worlds,
    costRed,
    budget,
    allocatedTotal,
    remaining,
    spentOnSave,
    expectedPtsPerContract,
    items,
    recommended: items
      .filter(it => it.recLvl > 0)
      .sort((a, b) => (b.weight - a.weight) || (b.recCost - a.recCost)),
  };
}
