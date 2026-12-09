// Obelisk 1–75 Combat Simulator, Active Item Bag De-duplication & World-Wall Detector
import { getWorldsUnlocked } from './format.js';

export function detectActiveBuffsFromExport(s) {
  const iu = s?.item_uptime_array || [];
  return {
    hamburger: (iu[14] || 0) > 0,
    primal: (iu[3] || 0) > 0,
    cake: (iu[2] || 0) > 0,
    foods: (iu[0] || 0) > 0 || (iu[1] || 0) > 0 || (iu[5] || 0) > 0 || (iu[6] || 0) > 0,
  };
}

export function getObeliskWorldGate(targetOb, worldsUnlocked) {
  if (targetOb > 75) {
    return { gated: false, maxCleared: true, reqWorld: 4, reason: 'All 75 Obelisks Defeated!' };
  }
  if (targetOb >= 66 && worldsUnlocked < 4) {
    return {
      gated: true,
      reqWorld: 4,
      reason: 'World 3 Damage Ceiling Reached — Unlock World 4 Monument first for W4 Chronite/Hattium/Carpetite Damage Upgrades, W4 Workshop (+5.2x Pickaxe/Bomb), and W4 Statues.',
    };
  }
  if (targetOb >= 43 && worldsUnlocked < 3) {
    return {
      gated: true,
      reqWorld: 3,
      reason: 'World 2 Damage Ceiling — Build World 3 Monument first for W3 Omeletite/Cognite Upgrades, W3 Workshop, and W3 Statues.',
    };
  }
  if (targetOb >= 23 && worldsUnlocked < 2) {
    return {
      gated: true,
      reqWorld: 2,
      reason: 'World 1 Damage Ceiling — Build all 9 W1 Statues and World 2 Monument first.',
    };
  }
  return { gated: false, reqWorld: worldsUnlocked, reason: '' };
}

// Exact Wiki Obelisk Base Armor & Health Formulas (Obelisk.txt)
export function getObeliskStats(lvl, armorRedMulti = 1) {
  const clamped = Math.max(1, Math.min(76, lvl));
  const baseArmor = clamped <= 1
    ? 5
    : (clamped <= 60
      ? 10 * Math.pow(2.8, clamped - 1)
      : 10 * Math.pow(2.8, 60) * Math.pow(9.5, clamped - 60));
  const baseHp = clamped <= 60
    ? 1e5 * Math.pow(2.8, clamped - 1)
    : 1e5 * Math.pow(2.8, 60) * Math.pow(30, clamped - 60);
  return {
    level: clamped,
    baseArmor,
    effArmor: baseArmor * (armorRedMulti || 1),
    baseHp,
  };
}

export function computeCritMultiplier(s, withFoods) {
  const iu = s?.item_uptime_array || [];
  const expCritAdd = ((iu[0] || 0) > 0 ? 10 : 0) + ((iu[6] || 0) > 0 ? 25 : 0);
  const expCritDmgAdd = ((iu[5] || 0) > 0 ? 0.30 : 0) + ((iu[6] || 0) > 0 ? 0.25 : 0);
  const unbuffedCritChance = Math.max(0, (s?.pickaxe_crit_chance || 0) - expCritAdd);
  const unbuffedCritDmg = Math.max(1, (s?.pickaxe_crit_damage || 1) - expCritDmgAdd);

  const c1 = Math.min(1, (unbuffedCritChance + (withFoods ? 35 : 0)) / 100);
  const d1 = unbuffedCritDmg + (withFoods ? 0.55 : 0);
  const c2 = Math.min(1, (s?.pickaxe_super_crit_chance || 0) / 100);
  const d2 = s?.pickaxe_super_crit_damage || 1;
  const c3 = Math.min(1, (s?.pickaxe_ultra_crit_chance || 0) / 100);
  const d3 = s?.pickaxe_ultra_crit_damage || 1;
  const c4 = Math.min(1, (s?.pickaxe_omega_crit_chance || 0) / 100);
  const d4 = s?.pickaxe_omega_crit_damage || 1;
  const m4 = 1 + c4 * (d4 - 1);
  const m3 = 1 + c3 * (d3 * m4 - 1);
  const m2 = 1 + c2 * (d2 * m3 - 1);
  return 1 + c1 * (d1 * m2 - 1);
}

export function simulateNextObelisk(s, activeBuffs) {
  const ob = s?.obelisk_level || 0;
  const nextOb = ob + 1;
  const worlds = getWorldsUnlocked(s);
  const obGate = getObeliskWorldGate(nextOb, worlds);
  const boss = getObeliskStats(nextOb, s?.obelisk_armor_reduction || 1);

  const iu = s?.item_uptime_array || [];
  const gs = Math.max(0.1, s?.game_speed_multi || 1);
  const hasTier2Items = ob >= 37;

  const hasGoldHam = (s?.challenge_upgrades_array?.[48] || 0) >= 1;
  const hamBaseFactor = (3 + 0.12 * (s?.workshop_array?.[22] || 0)) * (hasGoldHam ? 2 : 1);
  const primalBaseFactor = (s?.black_hole_level || 0) >= 13 ? 3.0 : 2.0;
  const cakeBaseFactor = 1.30;

  const expHamActive = (iu[14] || 0) > 0;
  const expPrimalActive = (iu[3] || 0) > 0;
  const expCakeActive = (iu[2] || 0) > 0;
  const expCoffeeActive = (iu[1] || 0) > 0;
  const expFoodsActive = (iu[0] || 0) > 0 || expCoffeeActive || (iu[5] || 0) > 0 || (iu[6] || 0) > 0;

  const exportActiveDmgDivisor =
    (expHamActive ? hamBaseFactor : 1) *
    (expPrimalActive ? primalBaseFactor : 1) *
    (expCakeActive ? cakeBaseFactor : 1);

  const rawUnbuffedPickDmg = (s?.pickaxe_damage || 0) / exportActiveDmgDivisor;
  const simDmgFactor =
    (activeBuffs?.hamburger ? hamBaseFactor : 1) *
    (activeBuffs?.primal ? primalBaseFactor : 1) *
    (activeBuffs?.cake ? cakeBaseFactor : 1);
  const buffedBaseDmg = rawUnbuffedPickDmg * simDmgFactor;

  const canPierce = buffedBaseDmg > boss.effArmor;
  const armorRatioPct = Math.min(100, (buffedBaseDmg / boss.effArmor) * 100);
  const postArmorBase = Math.max(0, buffedBaseDmg - boss.effArmor);
  const critMult = computeCritMultiplier(s, !!activeBuffs?.foods);
  const unbuffedAtkSpeed = (s?.pickaxe_attack_speed_per_second || 1) / (expCoffeeActive ? 1.20 : 1);
  const atkSpeed = unbuffedAtkSpeed * (activeBuffs?.foods ? 1.20 : 1);
  const dps = postArmorBase * critMult * atkSpeed;
  const fightSec = 30 + (s?.obelisk_timer_add || 0);
  const dmgPerAttempt = dps * fightSec;
  const attemptsNeeded = canPierce && dmgPerAttempt > 0 ? Math.ceil(boss.baseHp / dmgPerAttempt) : Infinity;
  const realisticNow = canPierce && attemptsNeeded <= 250;

  return {
    ob,
    nextOb,
    worlds,
    obGate,
    boss,
    hasTier2Items,
    hamBaseFactor,
    primalBaseFactor,
    cakeBaseFactor,
    expHamActive,
    expPrimalActive,
    expCakeActive,
    expFoodsActive,
    hamRemDays: expHamActive ? Math.floor((iu[14] / gs) / 86400) : 0,
    primalRemDays: expPrimalActive ? Math.floor((iu[3] / gs) / 86400) : 0,
    cakeRemDays: expCakeActive ? Math.floor((iu[2] / gs) / 86400) : 0,
    rawUnbuffedPickDmg,
    buffedBaseDmg,
    canPierce,
    armorRatioPct,
    critMult,
    atkSpeed,
    fightSec,
    dmgPerAttempt,
    attemptsNeeded,
    realisticNow,
  };
}
