// Save History Snapshot Diff & Live Gem Income / Spending Priority Calculator
import { DRONES } from '../data/drones.js';
import { VEINS } from '../data/construct.js';
import { PETS } from '../data/pets.js';
import { arrSum, getWorldsUnlocked } from './format.js';

export function buildSaveSnapshot(exportObj) {
  const s = exportObj?.stats || {};
  const droneGrades = DRONES.reduce((a, d) => a + (s[d.key + '_fuel_grade'] || 0), 0);
  return {
    savedAt: Date.now(),
    exportTime: exportObj?.time || 0,
    version: exportObj?.version || '',
    ob: s.obelisk_level || 0,
    worlds: getWorldsUnlocked(s),
    floor: s.current_floor || 1,
    pickaxe: s.pickaxe_damage || 0,
    bomb: s.bomb_damage || 0,
    relics: arrSum(s.relics_array),
    petLvls: arrSum(s.pet_array),
    droneGrades,
    starLvls: arrSum(s.stars_star_level_array),
    frogs: s.lootfrogs_caught || 0,
    bh: s.black_hole_level || 0,
    wq: s.world_4_quest_progress || 0,
    wkRanks: arrSum(s.workshop_array),
  };
}

export function computeProgressDiff(currentSnap, prevSnap) {
  if (!currentSnap || !prevSnap) return null;
  // exportTime is Excel serial days (1.0 = 24h)
  const expDays = (currentSnap.exportTime > 0 && prevSnap.exportTime > 0)
    ? Math.max(0, currentSnap.exportTime - prevSnap.exportTime)
    : 0;
  const elapsedHrs = expDays > 0
    ? expDays * 24
    : Math.max(0, (currentSnap.savedAt - prevSnap.savedAt) / 3600000);

  const pickaxePct = prevSnap.pickaxe > 0
    ? ((currentSnap.pickaxe - prevSnap.pickaxe) / prevSnap.pickaxe) * 100
    : 0;

  return {
    elapsedHrs,
    dOb: currentSnap.ob - prevSnap.ob,
    dRelics: currentSnap.relics - prevSnap.relics,
    dPetLvls: currentSnap.petLvls - prevSnap.petLvls,
    dDroneGrades: currentSnap.droneGrades - prevSnap.droneGrades,
    dStarLvls: currentSnap.starLvls - prevSnap.starLvls,
    dFrogs: currentSnap.frogs - prevSnap.frogs,
    dBh: currentSnap.bh - prevSnap.bh,
    dWq: currentSnap.wq - prevSnap.wq,
    dWkRanks: currentSnap.wkRanks - prevSnap.wkRanks,
    pickaxePct,
    relicsPerHr: elapsedHrs >= 0.05 ? (currentSnap.relics - prevSnap.relics) / elapsedHrs : null,
    frogsPerHr: elapsedHrs >= 0.05 ? (currentSnap.frogs - prevSnap.frogs) / elapsedHrs : null,
  };
}

export function computeGemEconomy(s) {
  const ob = s?.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const gs = Math.max(0.1, s?.game_speed_multi || 1);

  // 1. Freebie Pack Gems/hr (real-time cooldown)
  const gemsPerPack = 5 + (s?.freebie_gems_bonus || 0);
  const p5x = Math.min(100, s?.freebie_5x_chance || 0) / 100;
  const pRef = Math.min(90, s?.freebie_refresh_chance || 0) / 100;
  const packMulti = (1 + 4 * p5x) / Math.max(0.1, 1 - pRef);
  const packsPerHr = 3600 / Math.max(30, s?.freebie_cooldown_seconds || 600);
  const freebieGemsHr = packsPerHr * gemsPerPack * packMulti;

  // Stonks bonus on Freebies (base 200 gems * stonks_multi, scaled by super/ultra stonks)
  const pStonks = (s?.stonks_chance || 0) / 100;
  const stonksMulti = s?.stonks_multi || 1;
  const pSuper = (s?.super_stonks_chance || 0) / 100;
  const superMulti = s?.super_stonks_multi || 2;
  const stonksAvgPerProc = 200 * stonksMulti * (1 + pSuper * (superMulti - 1));
  const stonksGemsHr = packsPerHr * (1 / Math.max(0.1, 1 - pRef)) * pStonks * stonksAvgPerProc;

  // 2. Lootbug Gems/hr (approximate active claim value from golden/triple/multi)
  const bugRate = s?.lootbug_spawn_rate || 0;
  const bugGold = (s?.lootbug_golden_chance || 0) / 100;
  const bugTriple = Math.min(100, s?.lootbug_triple_chance || 0) / 100;
  const bugMulti = s?.lootbug_loot_multi || 1;
  // Base ~1.8 gems expected per normal lootbug roll, ~15 per golden roll
  const bugsPerHr = bugRate > 0 ? Math.min(120, bugRate * 4 * gs) : 0;
  const lootbugGemsHr = bugsPerHr * (1 + 2 * bugTriple) * ((1 - bugGold) * 1.8 + bugGold * 15) * bugMulti;

  // 3. Lootfrog Gems/hr (if BH1+ / Frogs unlocked)
  const frogGrd = s?.frogger_fuel_grade || 0;
  const frogSuit = s?.drones_suit_level_array?.[3] || 0;
  const frogInt = Math.max(7.5, 30 - 1.5 * Math.max(1, frogSuit));
  const frogRoll = 0.00003 * frogGrd;
  const frogTrip = (s?.lootfrog_triple_spawn_chance || 0) / 100;
  const frog10x = (s?.lootfrog_10x_spawn_chance || 0) / 100;
  const frogGold = (s?.lootfrog_golden_chance || 0) / 100;
  const frogLootM = s?.lootfrog_loot_multi || 1;
  const frogsPerHr = (s?.black_hole_level || 0) >= 1 && frogGrd > 0
    ? (3600 / frogInt) * gs * frogRoll * (1 + 2 * frogTrip + 9 * frog10x)
    : 0;
  const frogGemsHr = frogsPerHr * (1 + frogGold * ((s?.lootfrog_golden_multi || 2) - 1)) * 18 * frogLootM;

  const totalGemsHr = freebieGemsHr + stonksGemsHr + lootbugGemsHr + frogGemsHr;

  // Ranked Gem Sinks tailored to save stage
  const sinks = [];
  const v2x = s?.vein_2x_spawn_array ?? 0;
  const unbought2x = VEINS.filter(v => v.world <= worlds && ob >= 19 && v.idx >= v2x);
  if (unbought2x.length > 0) {
    const nextV = unbought2x[0];
    sinks.push({
      priority: 'High',
      name: `2x Vein Spawn: ${nextV.zone} (${unbought2x.length} remaining in W1–W${worlds})`,
      cost: nextV.gem2x,
      why: 'Permanent 2x vein spawns for monuments, Black Hole & W4 quests.',
    });
  }

  const skinA = s?.pet_skin_set_a_array || [];
  const pLvls = s?.pet_array || [];
  for (const p of PETS) {
    if ((pLvls[p.idx] || 0) >= 5 && (skinA[p.idx] || 0) === 0) {
      sinks.push({
        priority: p.idx === 14 ? 'High' : 'Medium',
        name: `Pet Skin: ${p.skinName} (${p.name})`,
        cost: p.idx === 14 ? 250000 : 10000,
        why: p.idx === 14 ? 'Unlocks Infernal Pet Cards across all pets.' : 'Permanent pet skin bonus.',
      });
    }
  }

  if (worlds === 3 && ob >= 60) {
    sinks.push({
      priority: 'High',
      name: 'World 4 Monument (1,000,000 Gems)',
      cost: 1000000,
      why: 'Required to unlock World 4 Floors 103–132, W4 Workshop & OB66+.',
    });
  }

  if (worlds >= 3 && (s?.pet_array?.[14] || 0) === 0) {
    sinks.push({
      priority: 'High',
      name: 'Unlock Butterfly Pet (1,300,000 Gems)',
      cost: 1300000,
      why: 'Requires D9T1 or BH12; Butterfly + Skin unlocks Infernal Pet Cards.',
    });
  }

  if (ob >= 64 && (s?.coal_generation_seconds || 90) > 15) {
    sinks.push({
      priority: 'Medium',
      name: 'Coal Generator Lv 22 → 30 (Wiki: 63k / 459k / 284k / 426k)',
      cost: 1231615,
      why: 'Lv 22→24: 62.6k • 24→28: 458.9k • 29: 284k • 30: 426k. Unlocks Infernal Drones (with Talos 560).',
    });
  }

  if (worlds >= 4 && (s?.fishing_legendary_tribute_levels_array?.[10] || 0) < 2) {
    sinks.push({
      priority: 'High',
      name: 'Fishing Enhancements & D10T1 → D11T1 → D11T2 (5th Drone)',
      cost: 1500000,
      why: 'Wiki order: Cheese T1 → Basker T1 → Basker T2 (5th Mining Drone + Hades Idol).',
    });
  }

  if (worlds >= 4 && (s?.world_4_quest_progress || 0) < 14) {
    sinks.push({
      priority: 'Medium',
      name: 'W4 Ore/Bar Card Gilding & Polychrome Reserve (WQ9 / WQ14)',
      cost: 800000,
      why: 'Farm Gems on a full-speed W3 floor to gild Wonderland cards & Poly cards below Simbadium.',
    });
  }

  if ((s?.lootfrog_lanterns_used || 0) < 25 && (s?.black_hole_level || 0) >= 1) {
    sinks.push({
      priority: 'Medium',
      name: `Lootfrog Lanterns (${s?.lootfrog_lanterns_used || 0}/25)`,
      cost: (25 - (s?.lootfrog_lanterns_used || 0)) * 5000,
      why: 'Permanent Lootfrog spawn & multiplier boosts.',
    });
  }

  return {
    freebieGemsHr,
    stonksGemsHr,
    lootbugGemsHr,
    frogGemsHr,
    totalGemsHr,
    totalGemsDay: totalGemsHr * 24,
    sinks,
  };
}
