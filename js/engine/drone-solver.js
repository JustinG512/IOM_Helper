// Universal 0–5 Drone Loadout Solver & Live Multiplier Calculator (OB1–75, Pre-Fuel & Fueled)
import { DRONES, DRONE_SLOT_UNLOCKS } from '../data/drones.js';
import { ITEMS } from '../data/items-relics.js';
import { SKILLS } from '../data/skills.js';
import { DOCKS } from '../data/fishing.js';
import { UI, BOMBS_AND_BUFFS as BB } from '../data/ui-sprites.js';
import { fmt, fmtDuration, getWorldsUnlocked, getDroneSlotCount } from './format.js';

const SPEED_TRAP_FLOORS = [
  { a: 71, b: 72, ore: 'Pinnaclite', mod: 'Game Speed -25%' },
  { a: 89, b: 90, ore: 'Equinine', mod: 'Game Speed -25%' },
  { a: 91, b: 92, ore: 'Dynamite', mod: 'Game Speed -25%' },
  { a: 97, b: 98, ore: 'Vaporium', mod: 'Game Speed -25%' },
  { a: 119, b: 120, ore: 'Turbanite', mod: 'Game Speed -30%' },
  { a: 121, b: 124, ore: 'Crystal-Rose', mod: 'Game Speed -40%' },
];

const GOLD_TRAP_FLOORS = [
  { a: 69, b: 72, ore: 'Cyrogem', mod: 'Golden Floor = 50%' },
  { a: 75, b: 78, ore: 'Impactium', mod: 'Golden Floor = 50%' },
  { a: 81, b: 84, ore: 'Phalanxite', mod: 'Golden Floor = 45%' },
  { a: 87, b: 90, ore: 'Steamstone', mod: 'Golden Floor = 40%' },
  { a: 91, b: 94, ore: 'Genevium', mod: 'Golden Floor = 45%' },
  { a: 99, b: 102, ore: 'Ransomite', mod: 'Golden Floor = 40%' },
  { a: 105, b: 108, ore: 'Pishalvite', mod: 'Golden Floor = 40%' },
  { a: 111, b: 114, ore: 'Mateyum', mod: 'Golden Floor = 35%' },
  { a: 117, b: 120, ore: 'Sinbadium', mod: 'Golden Floor = 30%' },
];

export function droneByKey(key) {
  return DRONES.find(d => d.key === key) || DRONES[0];
}

function itemImg(idx) {
  return (ITEMS.find(x => x.idx === idx) || {}).img || UI.itemChest;
}

export function solveDroneLoadouts(s, playMode = 'online') {
  const ob = s?.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const bh = s?.black_hole_level || 0;
  const droneCount = getDroneSlotCount(s);
  const canFuel = ob >= 18;
  const gameSpeed = Math.max(0.1, s?.game_speed_multi || 1);
  const curFloor = s?.current_floor || 1;
  const isOffline = playMode === 'offline';

  const suitLvls = s?.drones_suit_level_array || [];
  const suitOwned = s?.drones_suit_owned_array || [];
  const skArr = s?.skill_tree_nodes_array || [];
  const trib = s?.fishing_legendary_tribute_levels_array || [];
  const legCards = s?.fishing_legendary_card_levels_array || [];
  const regFish = s?.fishing_regular_card_array || [];
  const infLegs = legCards.filter(x => x >= 4).length;

  const hasMidasEnh = (s?.fishing_notices_array?.[19] || 0) >= 1;
  const hasCtrlS = (skArr[68] || 0) >= 1;
  const hasCtrlF = (skArr[38] || 0) >= 1;
  const hasAutoPrestige = (skArr[63] || 0) >= 1;
  const butterflyLvl = s?.pet_array?.[14] || 0;
  const irisCount = s?.idols_array?.[6] || 0;

  // Exact Wiki Suit Array Mapping: [0]=Bear, [1]=Chain, [2]=Midas, [3]=Frogger, [4]=Elixir, [5]=Starburst, [6]=Veinseeker, [7]=Void, [8]=Angler, [9]=Prism, [10]=Minotaur
  const getSuit = idx => suitLvls[idx] || 0;
  const bearSuit = getSuit(0), bearGrd = s?.bear_fuel_grade || 0;
  const chainSuit = getSuit(1), chainGrd = s?.chain_fuel_grade || 0;
  const midasSuit = getSuit(2), midasGrd = s?.midas_fuel_grade || 0;
  const frogSuit = getSuit(3), frogGrd = s?.frogger_fuel_grade || 0;
  const elixSuit = getSuit(4), elixGrd = s?.elixir_fuel_grade || 0;
  const starSuit = getSuit(5), starGrd = s?.starburst_fuel_grade || 0;
  const veinSuit = getSuit(6), veinGrd = s?.veinseeker_fuel_grade || 0;
  const voidSuit = getSuit(7), voidGrd = s?.void_fuel_grade || 0;
  const angSuit = getSuit(8), angGrd = s?.angler_fuel_grade || 0;
  const prismSuit = getSuit(9), prismGrd = s?.prism_fuel_grade || 0;
  const minoSuit = getSuit(10), minoGrd = s?.minotaur_fuel_grade || 0;

  // Check if a drone suit is unlocked at current OB/World (preferring owned suits first)
  function isSuitUnlocked(key) {
    const d = droneByKey(key);
    if ((suitOwned[d.idx] || 0) >= 1) return true;
    return ob >= d.ob && worlds >= d.worldReq;
  }

  function isSuitOwned(key) {
    const d = droneByKey(key);
    return (suitOwned[d.idx] || 0) >= 1;
  }

  // Normalized Multipliers (de-duplicating currently equipped drones)
  const bearFactor = canFuel ? 1 + (30 + 3 * bearGrd) / 100 : 1;
  const baseBugRate = (canFuel && s?.is_drone_bear_equipped_and_fueled)
    ? ((s?.lootbug_spawn_rate || 1) / bearFactor)
    : (s?.lootbug_spawn_rate || 1);
  const bugRateWithBear = baseBugRate * bearFactor;

  const chainFactor = canFuel ? 1 + (50 + 10 * chainGrd) / 100 : 1;
  const baseGoldFloor = (canFuel && s?.is_drone_chain_equipped_and_fueled)
    ? ((s?.golden_floor_multi || 5) / chainFactor)
    : (s?.golden_floor_multi || 5);
  const goldFloorWithChain = baseGoldFloor * chainFactor;

  const midasStarFactor = (canFuel && hasMidasEnh) ? (1 + (0.5 + 0.5 * midasGrd) / 100) : 1;
  const baseAllStar = (canFuel && s?.is_drone_midas_equipped_and_fueled && hasMidasEnh)
    ? ((s?.all_star_multi || 1) / midasStarFactor)
    : (s?.all_star_multi || 1);
  const allStarWithMidas = baseAllStar * midasStarFactor * (isOffline ? 0.85 : 1);

  const starSpawnFactor = canFuel ? 1 + (15 + 3 * starGrd) / 100 : 1;
  const baseStarSpawn = (canFuel && s?.is_drone_starburst_equipped_and_fueled)
    ? ((s?.star_spawn_rate || 1) / starSpawnFactor)
    : (s?.star_spawn_rate || 1);
  const starSpawnWith = baseStarSpawn * starSpawnFactor;
  const starTripleAdd = 6 + Math.max(1, starSuit);
  const baseStarTriple = s?.is_drone_starburst_equipped
    ? Math.max(0, (s?.star_triple_spawn_chance || 0) - starTripleAdd)
    : (s?.star_triple_spawn_chance || 0);
  const starTripleWith = baseStarTriple + starTripleAdd;
  const starTripleGain = (1 + 2 * Math.min(1, starTripleWith / 100)) / Math.max(1, 1 + 2 * Math.min(1, baseStarTriple / 100));
  const totalStarThroughputMult = starSpawnFactor * midasStarFactor * starTripleGain * (isOffline ? 0.85 : 1);

  const veinSpawnFactor = 1 + (10 + 2 * Math.max(1, veinSuit)) / 100;
  const baseVeinSpawn = s?.is_drone_veinseeker_equipped
    ? ((s?.vein_spawn_rate_multi || 1) / veinSpawnFactor)
    : (s?.vein_spawn_rate_multi || 1);
  const veinSpawnWith = baseVeinSpawn * veinSpawnFactor;
  const veinGoldFactor = canFuel ? 1 + (50 + 10 * veinGrd) / 100 : 1;
  const baseGoldVein = (canFuel && s?.is_drone_veinseeker_equipped_and_fueled)
    ? ((s?.golden_vein_multi || 5) / veinGoldFactor)
    : (s?.golden_vein_multi || 5);
  const goldVeinWith = baseGoldVein * veinGoldFactor;
  const gVeinChance = Math.min(1, (s?.golden_vein_chance || 0) / 100);
  const rVeinChance = Math.min(1, (s?.rainbow_vein_chance || 0) / 100);
  const rVeinMult = s?.rainbow_vein_multi || 20;
  const veinValueBefore = (1 - gVeinChance) + gVeinChance * baseGoldVein * ((1 - rVeinChance) + rVeinChance * rVeinMult);
  const veinValueAfter = (1 - gVeinChance) + gVeinChance * goldVeinWith * ((1 - rVeinChance) + rVeinChance * rVeinMult);
  const netVeinBoost = veinSpawnFactor * (veinValueAfter / Math.max(1, veinValueBefore)) * (isOffline ? 0.85 : 1);
  const zoneRarity = worlds >= 3 ? 70 : (worlds === 2 ? 50 : 35);
  const veinsPerScreen = (veinSpawnWith * ((s?.vein_2x_spawn_array || 0) > 0 ? 2 : 1)) / zoneRarity;

  // Void Portal Expected Multiplier
  const voidPortalChanceWith = 10 + 2 * Math.max(1, voidSuit);
  const rawVpBase = (canFuel ? (3 + voidGrd) : 1) * (s?.void_portal_base_multi || 1) * (s?.all_void_portal_multi || 1);
  const gVpC = Math.min(1, (s?.golden_void_portal_chance || 0) / 100);
  const gVpM = s?.golden_void_portal_multi || 5;
  const rVpC = Math.min(1, (s?.rainbow_void_portal_chance || 0) / 100);
  const rVpM = s?.rainbow_void_portal_multi || 5;
  const galVpC = Math.min(1, (s?.galactic_void_portal_chance || 0) / 100);
  const galVpM = s?.galactic_void_portal_multi || 5;
  const expectedVpMulti = rawVpBase * (1 + gVpC * (gVpM * (1 + rVpC * (rVpM * (1 + galVpC * (galVpM - 1)) - 1)) - 1));

  // Frogger, Elixir, Prism & Angler stats
  const frogInterval = Math.max(7.5, 30 - 1.5 * Math.max(1, frogSuit));
  const frogFreeBombs = canFuel ? (5 + frogGrd) : 1;
  const frogTriggersPerHr = 3600 / frogInterval;
  const freeBombsPerHr = frogTriggersPerHr * frogFreeBombs;
  const frogRollPct = (canFuel && bh >= 1) ? (0.003 * frogGrd) : 0;

  const elixCritExp = 1 + ((s?.elixir_crit_chance || 0) / 100) * ((s?.elixir_crit_multi || 1) - 1);

  const targetPrismGrd = Math.max(prismGrd, 25);
  const prismGalAdd = 0.25 * Math.max(prismSuit, 15);
  const baseGalChance = s?.is_drone_prism_equipped
    ? Math.max(0, (s?.galactic_floor_chance || 0) - 0.25 * prismSuit)
    : (s?.galactic_floor_chance || 0);
  const galChanceWithPrism = baseGalChance + prismGalAdd;
  const prismChanceAtTarget = 0.35 + 0.35 * targetPrismGrd;
  const basePrismMulti = (canFuel && s?.is_drone_prism_equipped_and_fueled)
    ? ((s?.prismatic_floor_multi || 1) / (1 + (5 + 5 * prismGrd) / 100))
    : (s?.prismatic_floor_multi || 1);
  const prismMultiAtTarget = basePrismMulti * (1 + (5 + 5 * targetPrismGrd) / 100);

  const angLegBonusPct = 2 + 2 * angGrd;
  const angBonusTicks = 6 + 6 * angGrd;

  // Exact Item Effects
  const hasGoldenStarfruit = (s?.challenge_upgrades_array?.[36] || 0) >= 1;
  const starfruitStarPct = (30 + 0.5 * (s?.workshop_array?.[27] || 0)) * (hasGoldenStarfruit ? 2 : 1);
  const chioneVeinPct = (s?.idols_array?.[22] || 0) * 0.10;

  // Banked Elixir & Lootbug Buff Timers (Real-World Seconds)
  const elb = s?.lootbug_and_elixir_uptime_array || [];
  const realOre2x = Math.max(0, (elb[0] || 0) / gameSpeed);
  const realVein3x = Math.max(0, (elb[1] || 0) / gameSpeed);
  const realBomb10x = Math.max(0, (elb[2] || 0) / gameSpeed);
  const realStar2x = Math.max(0, (elb[3] || 0) / gameSpeed);
  const realExp3x = Math.max(0, (elb[5] || 0) / gameSpeed);
  const realCoal3x = Math.max(0, (elb[6] || 0) / gameSpeed);
  const realSS3x = Math.max(0, (elb[8] || 0) / gameSpeed);
  const realFish3x = Math.max(0, elb[9] || 0); // Real-time

  // Build dynamic N-slot list from ranked candidates respecting droneCount, OB unlocks, and pre-OB18 fuel gate!
  function buildDynamicSlots(candidates, targetSlots = droneCount) {
    if (targetSlots <= 0) return [];
    const seen = new Set();
    const valid = [];

    // Pass 1: Unlocked suits in ranked priority order
    for (const cand of candidates) {
      if (!cand || seen.has(cand.key)) continue;
      if (!isSuitUnlocked(cand.key)) continue;
      seen.add(cand.key);
      const effectiveFuel = !canFuel ? 'no' : cand.fuel;
      const unownedHint = !isSuitOwned(cand.key) ? ' • Buy Suit in Drones Menu' : '';
      const preFuelHint = !canFuel ? ' (Pre-OB18 Unfueled)' : '';
      valid.push({
        key: cand.key,
        fuelMode: effectiveFuel,
        tip: `${cand.tip}${preFuelHint}${unownedHint}`,
        owned: isSuitOwned(cand.key),
        isPreview: false,
      });
      if (valid.length >= targetSlots) break;
    }

    // Pass 2: Fallback early suits if player has more drone slots than unlocked specialized suits
    const fallbacks = [
      { key: 'bear', fuel: 'fuel', tip: canFuel ? `+${30+3*bearGrd}% Lootbugs` : `+${15*Math.max(1,bearSuit)}% Bomb Dmg` },
      { key: 'chain', fuel: 'fuel', tip: canFuel ? `+${50+10*chainGrd}% Golden Floor` : `+${4*Math.max(1,chainSuit)}% 2x Chain` },
      { key: 'frogger', fuel: 'fuel', tip: canFuel ? `${frogFreeBombs} Free Bombs/${frogInterval.toFixed(1)}s` : `Autofire Bomb/${frogInterval.toFixed(1)}s` },
      { key: 'midas', fuel: 'no', tip: `+${10+Math.max(1,midasSuit)*3}% Ore Gold` },
    ];
    for (const fb of fallbacks) {
      if (valid.length >= targetSlots) break;
      if (seen.has(fb.key) || !isSuitUnlocked(fb.key)) continue;
      seen.add(fb.key);
      valid.push({
        key: fb.key,
        fuelMode: !canFuel ? 'no' : fb.fuel,
        tip: fb.tip,
        owned: isSuitOwned(fb.key),
        isPreview: false,
      });
    }

    // Pass 3: If OB2–3 player has 2 drones before OB4 Chain unlocks, fill 2nd slot with Basic Drone
    while (valid.length < targetSlots && ob >= 2) {
      valid.push({
        key: 'basic',
        imgOverride: UI.basicDroneAnim,
        nameOverride: 'Basic Drone',
        fuelMode: 'no',
        tip: 'Basic Mining Drone (Unlock Chain Suit at OB4)',
        owned: true,
        isPreview: false,
      });
    }

    return valid;
  }

  // Candidate lists for each farming goal (ranked 1st -> 5th priority so 1D, 2D, 3D, 4D, and 5D players all get optimal slots!)
  const candidates = {
    early_push: [
      { key: 'bear', fuel: 'fuel', tip: canFuel ? `+${30+3*bearGrd}% Lootbugs & +${15*Math.max(1,bearSuit)}% Bomb Dmg` : `+${15*Math.max(1,bearSuit)}% Bomb Dmg & Auto-Basic` },
      { key: 'chain', fuel: 'fuel', tip: canFuel ? `+${50+10*chainGrd}% Golden Floor` : `+${4*Math.max(1,chainSuit)}% 2x Chain & Auto-Chain` },
      { key: 'frogger', fuel: 'fuel', tip: canFuel ? `${frogFreeBombs} Free Bombs/${frogInterval.toFixed(1)}s` : `Random Bomb every ${frogInterval.toFixed(1)}s` },
      { key: 'midas', fuel: 'no', tip: 'Extra Gold Coins for Upgrades & Drone Points' },
      { key: 'elixir', fuel: 'fuel', tip: 'Random 2x Ore / 3x Vein / 10x Bomb Buffs' },
    ],
    gems: [
      { key: 'bear', fuel: 'fuel', tip: canFuel ? `+${30+3*bearGrd}% (${bearFactor.toFixed(2)}x) Lootbug Spawns` : `+${15*Math.max(1,bearSuit)}% Bomb Dmg (Fuel at OB18)` },
      ...(ob >= 23 ? [{ key: 'elixir', fuel: 'fuel', tip: `10x Bomb (${realBomb10x<=0?'0s':fmtDuration(realBomb10x)}) + 3x Coal` }] : []),
      { key: 'frogger', fuel: 'fuel', tip: canFuel ? `${frogFreeBombs} Free Bombs/${frogInterval.toFixed(1)}s${bh>=1?` • ${frogRollPct.toFixed(3)}% Frog Roll`:''}` : `Autofire Bomb/${frogInterval.toFixed(1)}s` },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: `Train Suit ${prismSuit}→15 & Gr ${prismGrd}→25 in W3` }] : []),
      { key: 'chain', fuel: droneCount >= 5 ? 'fuel' : 'no', tip: 'Fast 48/m Floor Clears' },
    ],
    veins: [
      { key: 'veinseeker', fuel: 'fuel', tip: `+${10+2*Math.max(1,veinSuit)}% Spawn${canFuel?` • +${50+10*veinGrd}% G.Vein`:''}` },
      ...(ob >= 23 ? [{ key: 'void', fuel: 'fuel', tip: `${voidPortalChanceWith}% Portal @ ~${fmt(expectedVpMulti)}x Avg Multi` }] : []),
      ...(ob >= 23 && realVein3x <= 86400 ? [{ key: 'elixir', fuel: 'fuel', tip: 'Builds 3x Vein Spawn & 2x Speed' }] : []),
      ...(ob >= 64 && prismGrd < 25 ? [{ key: 'prism', fuel: 'fuel', tip: `Train Prism Gr ${prismGrd}→25 (5x faster in W3)` }] : []),
      ...(realVein3x > 86400 ? [{ key: 'chain', fuel: 'no', tip: `3x Vein Banked (${fmtDuration(realVein3x)}) • 48/m Clear` }] : []),
      { key: 'frogger', fuel: 'fuel', tip: 'Free Veinmorpher Bombs + Frog Rolls' },
      { key: 'bear', fuel: 'fuel', tip: 'Lootbug 3x Vein Buffs' },
    ],
    stars: [
      { key: 'starburst', fuel: 'fuel', tip: `+${15+3*starGrd}% Spawn • +${starTripleAdd}% 3x Star • +100% Auto-Catch` },
      ...(hasMidasEnh ? [{ key: 'midas', fuel: 'fuel', tip: `Enh: +${(0.5+0.5*midasGrd).toFixed(1)}% All Star Multi` }] : []),
      { key: 'elixir', fuel: 'fuel', tip: `3x Super Star (${fmtDuration(realSS3x)}) + 3x Coal` },
      { key: 'frogger', fuel: 'fuel', tip: `${frogFreeBombs} Free Bombs/${frogInterval.toFixed(1)}s${bh>=1?` • ${frogRollPct.toFixed(3)}% Frog Roll`:''}` },
      { key: 'bear', fuel: 'fuel', tip: 'Lootbug 2x Star & Auto-Catch Buffs' },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: 'W4 F115 Eridanus + Ore hybrid' }] : []),
    ],
    bars: [
      ...(ob >= 23 ? [{ key: 'void', fuel: 'fuel', tip: `${voidPortalChanceWith}% Portal @ ~${fmt(expectedVpMulti)}x Avg Multi` }] : []),
      { key: 'chain', fuel: 'fuel', tip: canFuel ? `+${50+10*chainGrd}% (${chainFactor.toFixed(2)}x) Golden Floor` : `+${4*Math.max(1,chainSuit)}% 2x Chain` },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: `+${prismGalAdd.toFixed(2)}% Galactic + Prismatic Multi` }] : []),
      ...(ob >= 23 && realOre2x <= 86400 ? [{ key: 'elixir', fuel: 'fuel', tip: 'Maintains 2x Ore & 10x Bomb' }] : []),
      { key: 'frogger', fuel: 'fuel', tip: realOre2x > 86400 ? `2x Ore Banked (${fmtDuration(realOre2x)}) • Free BoP` : 'Free BoP & Transmuter Autofires' },
      ...(ob >= 70 ? [{ key: 'minotaur', fuel: 'fuel', tip: '+450% Dmg, +All Portal & Bomb Recharge' }] : []),
      { key: 'bear', fuel: 'fuel', tip: '+Bomb Dmg & Lootbug 2x Ore' },
    ],
    fishing: [
      { key: 'angler', fuel: 'swap', tip: `+${angLegBonusPct}% Leg Chance • 1% for +${angBonusTicks} Ticks` },
      { key: 'bear', fuel: 'fuel', tip: 'Run Bear normally to bank Lootbug Ticks' },
      ...(ob >= 23 ? [{ key: 'elixir', fuel: 'fuel', tip: `3x Fish Speed: ${fmtDuration(realFish3x)} Banked` }] : []),
      { key: 'frogger', fuel: 'fuel', tip: bh >= 1 ? 'Sushi (3–30x) from Lootfrogs' : 'Free Bombs while Fishing' },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: 'Passive Prism EXP' }] : [{ key: 'chain', fuel: 'no', tip: 'Fast Clears' }]),
    ],
    d8t2_mix: [
      { key: 'void', fuel: 'fuel', tip: 'Portaled Infernite & Volcano Veins' },
      { key: 'veinseeker', fuel: 'fuel', tip: '160t Volcano Veins' },
      { key: 'chain', fuel: 'fuel', tip: '666oc Infernite Bars' },
      { key: 'angler', fuel: 'swap', tip: 'Swap in for Sushi/Tick Bursts' },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: 'Galactic/Prismatic Floors' }] : []),
    ],
    dc9_veins: [
      { key: 'veinseeker', fuel: 'fuel', tip: `+${10+2*Math.max(1,veinSuit)}% Vein Spawn for DC9 Rainbow Veins` },
      { key: 'void', fuel: 'fuel', tip: `${voidPortalChanceWith}% Void Portal (${(s?.rainbow_void_portal_chance||0).toFixed(1)}% Rainbow Portal)` },
      { key: 'chain', fuel: 'fuel', tip: 'Fast 48/m Rainbow Floor cycling & Contract Bars' },
      { key: 'frogger', fuel: 'fuel', tip: 'Auto-fires Veinmorpher & Transmuter' },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: 'Extra Floor Multi' }] : []),
    ],
    contracts: [
      ...(ob >= 23 ? [{ key: 'void', fuel: 'fuel', tip: 'Portals pull ALL Contract Bar tiers at once' }] : []),
      { key: 'chain', fuel: 'fuel', tip: 'Golden & Rainbow Floor Multi for Contract Bars' },
      { key: 'frogger', fuel: 'fuel', tip: 'Auto-fires BoP + Transmuter for bar bursts' },
      ...(ob >= 64
        ? [{ key: 'prism', fuel: 'fuel', tip: 'Prismatic Floor Multi for W4 bar scaling' }]
        : (ob >= 23 ? [{ key: 'elixir', fuel: 'fuel', tip: '2x Ore + 3x Coal uptime' }] : [])),
      { key: 'midas', fuel: 'fuel', tip: 'Gold for Regular & Prestige Upgrades' },
    ],
    w4home: [
      { key: 'chain', fuel: 'fuel', tip: `+${50+10*chainGrd}% Golden Floor Multi` },
      { key: 'veinseeker', fuel: 'fuel', tip: `+${10+2*Math.max(1,veinSuit)}% Spawn • +${50+10*veinGrd}% G.Vein` },
      { key: 'void', fuel: 'fuel', tip: `${voidPortalChanceWith}% Portal @ ~${fmt(expectedVpMulti)}x Avg Multi` },
      ...(ob >= 64 ? [{ key: 'prism', fuel: 'fuel', tip: `Target Gr 25: ~${prismChanceAtTarget.toFixed(1)}% Prism @ ${prismMultiAtTarget.toFixed(1)}x` }] : []),
      ...(ob >= 70
        ? [{ key: 'minotaur', fuel: 'fuel', tip: '+450% Dmg & +All Portal Multi' }]
        : [{ key: 'frogger', fuel: 'fuel', tip: 'Frog Rolls + Free Bombs' }]),
    ],
  };

  const presets = {};
  for (const [k, list] of Object.entries(candidates)) {
    presets[k] = buildDynamicSlots(list, droneCount);
  }

  const nextSlotUnlock = droneCount < 5 ? DRONE_SLOT_UNLOCKS[droneCount] : null;
  const dcDone = (s?.challenge_upgrades_array || []).slice(27, 52).filter(x => x > 0).length;
  const w4StatuesBuilt = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 1).length;

  // Floor audit
  const curSpeedTrap = SPEED_TRAP_FLOORS.find(f => curFloor >= f.a && curFloor <= f.b) || null;
  const curGoldTrap = GOLD_TRAP_FLOORS.find(f => curFloor >= f.a && curFloor <= f.b) || null;
  const eqDrones = DRONES.filter(d => s?.[`is_drone_${d.key}_equipped`]);

  const buffPills = [
    { name: '2x Ore', sec: realOre2x, icon: BB.buff2xOre },
    { name: '3x Vein', sec: realVein3x, icon: BB.buff3xVein },
    { name: '2x Star', sec: realStar2x, icon: BB.buff2xStar },
    { name: '3x Fish (Real)', sec: realFish3x, icon: BB.buff3xFish },
    { name: '3x Exp', sec: realExp3x, icon: BB.buff3xExp },
    { name: '3x Super Star', sec: realSS3x, icon: BB.buff3xSS },
    { name: '3x Coal', sec: realCoal3x, icon: BB.buff3xCoal },
    { name: '10x Bomb', sec: realBomb10x, icon: BB.buff10xBomb },
  ];

  // Build universal stage-aware setups list
  const setups = [];

  // Early W1 Setup (shown as Priority for OB < 23, available in All Setups anytime)
  setups.push({
    id: 'early_push',
    minOb: 2,
    contractGoal: 'obelisk',
    contractLabel: 'Obelisk & Boss Push',
    neededNow: ob >= 2 && ob < 23,
    badge: ob < 18 ? `Active • Early W1 Pre-Fuel (${droneCount} ${droneCount===1?'Drone':'Drones'})` : 'World 1 Bomb, Ore & Challenge Push',
    title: 'Early World 1 Obelisk, Bomb & Ore Push',
    solves: ob < 18
      ? `Targets: Obelisk ${ob}→18 (Unlocks Drone Fuel at OB18 & Construct at OB19), Early Challenges, and Cherry → Battery Bomb Cap Loop`
      : 'Targets: World 1 Ore/Bar Cards, Prestige Points, and Regular Challenges 1–39',
    slots: presets.early_push,
    math: [
      { lbl: 'Active Drone Slots', val: `${droneCount} / 5 (${canFuel ? 'Fuel Unlocked' : 'Fuel @ OB18'})` },
      { lbl: 'Bear Suit Bomb Dmg', val: `+${15 * Math.max(1, bearSuit)}% (Lv ${Math.max(1, bearSuit)}/15)` },
      { lbl: 'Chain 2x Size Chance', val: ob >= 4 ? `+${4 * Math.max(1, chainSuit)}%` : 'Unlocks @ OB4' },
      { lbl: 'Frogger Autofire', val: ob >= 8 ? `Every ${frogInterval.toFixed(1)}s` : 'Unlocks @ OB8' },
    ],
    floors: `<strong>Early World 1 Strategy:</strong> ${!canFuel ? 'Drone Fuel unlocks at <strong>Obelisk 18</strong> — until then, drones run for free using their base Suit abilities! ' : ''}Equip <strong>Bomb Bear</strong>${droneCount >= 2 ? ' + <strong>Chain Bomber / Frogger</strong>' : ''} on the highest floor you clear smoothly, claim Store <strong>Freebies</strong> on cooldown, and chain <strong>Cherry Bomb → Battery Bomb</strong> (then D20/Gem Bomb) to permanently grow your Bomb Capacity.`,
    items: [
      { img: BB.cherry, txt: 'Cherry → Battery Bomb Cap Loop' },
      { img: UI.freebie, txt: 'Claim Store Freebies on Cooldown' },
      ...(droneCount < 2 ? [{ img: UI.gem, txt: 'Save 250 Gems for 2nd Drone Slot' }] : []),
    ],
  });

  // SETUP: STARGAZING & BLACK HOLE
  setups.push({
    id: 'stars',
    minOb: 23,
    contractGoal: 'stars',
    contractLabel: 'Stars & Super Stars',
    neededNow: ob >= 23 && (
      (worlds === 2 && (s?.stars_star_level_array?.[4] || 0) < 4) ||
      (worlds === 3 && (bh < 14 || (trib[7] || 0) === 2)) ||
      (worlds >= 4 && (s?.stars_star_level_array?.[18] || 0) < 30)
    ),
    badge: ob < 23 ? 'Unlocks at Obelisk 23' : (worlds === 3 && bh < 14 ? `Priority • BH Lv ${bh}→14/15 & 66b Aries` : 'Stargazing & Black Hole'),
    title: 'Stargazing, Super Stars & Black Hole',
    solves: ob < 23
      ? 'Unlocks at Obelisk 23 (World 2): Constellations, Auto-Catch, Super Stars, and Black Hole (W3)'
      : (worlds === 2
        ? 'Targets: Auto-Catch 100%, Super Star Upgrades, Taurus/Gemini/Virgo/Scorpio, and Pisces Lv 4 before W3'
        : (bh < 15
          ? `Targets: Black Hole Lv ${bh} → 14–15 (+5% Gleaming Veins & +40 Scorpio Cap), 66b Aries (D8T2), 40b Phoenix / 150b Orion (D9T1/T2), and Infernal Star Cards`
          : 'Targets: Black Hole Lv 18–30, Eridanus–Vulpecula Caps, and DC13/DC23 Radiant Stars')),
    slots: ob >= 23 ? presets.stars : [],
    math: [
      { lbl: 'Star Spawn Rate', val: `${fmt(baseStarSpawn)}x → ${fmt(starSpawnWith)}x` },
      { lbl: `All Star (${isOffline ? '0.85x Off' : 'Online'})`, val: `${baseAllStar.toFixed(2)}x → ${allStarWithMidas.toFixed(2)}x` },
      { lbl: 'Triple Star Chance', val: `${baseStarTriple}% → ${starTripleWith}%` },
      { lbl: 'Drone Star Throughput', val: `${totalStarThroughputMult.toFixed(2)}x Total Stars` },
    ],
    floors: `<strong>Recommended Floors:</strong> Use <strong>${hasCtrlS ? 'Ctrl+S Wish (Owned)' : (hasCtrlF ? 'Ctrl+F Follow (Owned)' : 'Unlock Ctrl+F (OB23) / Ctrl+S (OB55)')}</strong> to follow or lock your target Star onto a <strong>W1/W2 floor (F1–60)</strong> or clean W3 floor (<strong>F73–74, 87–88, 95–96, 99–100</strong>; in W4 lock Eridanus to <strong>F115</strong>).${worlds >= 3 ? '<br/><strong>Avoid Speed Traps:</strong> Do not wish onto <strong>F71–72, 89–92, 97–98</strong> (-25% Game Speed).' : ''}${isOffline ? '<br/><strong style="color:var(--gold);">Offline Rule:</strong> Confirm Ctrl+S Wish or Ctrl+F Follow is active before closing — without it, offline Star gain takes an extra <strong>1/5 (20%) penalty</strong> on top of 0.85x (and Starburst\'s +100% Auto-Catch only applies online).' : ''}`,
    items: [
      ...(ob >= 37 ? [
        { img: itemImg(15), txt: `${hasGoldenStarfruit ? 'Golden ' : ''}Starfruit (+${starfruitStarPct.toFixed(0)}% All Star, +10% Nova)` },
        { img: itemImg(19), txt: 'Ice Cream (2.5x Super Star Spawn)' },
      ] : []),
      ...(ob >= 61 ? [{ img: itemImg(26), txt: 'Cosmic Candy (3x All Star — pop on 3x SS Crit)' }] : []),
      { img: UI.superStar, txt: worlds >= 3 ? `Supernova: ${s?.star_supernova_chance||0}% (${fmt(s?.star_supernova_multi)}x)` : `Auto-Catch: ${s?.star_auto_catch_chance||0}% (+100% Starburst)` },
    ],
  });

  // SETUP: MONUMENT & STATUE VEINS
  setups.push({
    id: 'veins',
    minOb: 19,
    contractGoal: 'veins',
    contractLabel: 'Veins & Rainbow Veins',
    neededNow: ob >= 19 && (worlds < 4 || (s?.vein_researched_array || 0) < 21 || w4StatuesBuilt < 9),
    badge: ob < 19 ? 'Unlocks at Obelisk 19' : (worlds === 3 ? 'Priority • 1.00q W3 Veins & 160t Volcano' : `Priority • World ${worlds} Statues & Monument Veins`),
    title: 'Monument & Statue Veins (Veinseeker + Void)',
    solves: worlds === 1
      ? 'Targets: Stone, Magma & Virtual Vein Research, 9 World 1 Statues, and 2,000 each for World 2 Monument'
      : (worlds === 2
        ? 'Targets: Gilded/Platinized W1 Statues and 750k Valley, Jungle & Volcano Veins for World 3 Monument'
        : (worlds === 3
          ? 'Targets: 1.00q Industrial, 1.00q Warfront & 1.00q Neon Veins (World 4 Monument) + 160t Volcano (D8T2) + 250t Valley / 700t Warfront (D9T1/T2)'
          : 'Targets: World 4 Vein Research (Wonderland–Candyland) & W4 Statues 1–9')),
    slots: ob >= 19 ? presets.veins : [],
    math: [
      { lbl: 'Vein Spawn Multi', val: `${fmt(baseVeinSpawn)}x → ${fmt(veinSpawnWith)}x` },
      { lbl: 'Golden Vein Multi', val: `${fmt(baseGoldVein)}x → ${fmt(goldVeinWith)}x` },
      { lbl: `W${worlds} Veins / Screen`, val: `${veinsPerScreen.toFixed(2)}${ob >= 23 ? ' + Portals' : ''}` },
      { lbl: `Net Vein Gain (${isOffline ? '0.85x Off' : 'Online'})`, val: `~${netVeinBoost.toFixed(2)}x vs No-Veinseeker` },
    ],
    floors: worlds === 1
      ? '<strong>Recommended W1 Floors:</strong> Farm the highest instant-clear floor of your target zone: <strong>F8</strong> (Stone), <strong>F18</strong> (Magma), <strong>F24</strong> (Virtual), <strong>F30</strong> (Space), <strong>F36</strong> (Cloud), <strong>F42</strong> (Atomic).'
      : (worlds === 2
        ? '<strong>Recommended W2 Floors:</strong> With <strong>Void + Veinseeker</strong> fueled, farming <strong>Floor 70</strong> (Volcano) portals Jungle, Valley, Beach, Deepsea, and all W1 Veins simultaneously! Avoid <strong>F71–72</strong> (-25% Pinnaclite Speed).'
        : '<strong>Recommended W3 Floors:</strong> <strong>Floor 102</strong> farms <strong>Neon + Warfront + Industrial + Volcano Veins simultaneously</strong> via Void Portals at 100% speed (Ransomite/MVPD floor modifiers affect Ores only, never Veins). Single-zone: <strong>F96</strong> (Warfront), <strong>F88</strong> (Industrial), <strong>F70</strong> (Volcano). Skip <strong>F71–72, 89–92, 97–98</strong> (-25% Speed).'),
    items: [
      { img: BB.veinmorpher, txt: 'Auto-Fire Veinmorpher Bomb' },
      ...(ob >= 37 && chioneVeinPct > 0 ? [{ img: itemImg(19), txt: `Ice Cream (+${chioneVeinPct.toFixed(0)}% Vein Multi via Chione)` }] : []),
      ...(bh >= 4 ? [{ img: itemImg(7), txt: 'Golden Strawberries (+400% G.Vein Multi)' }] : []),
      ...(worlds >= 3 ? [{ img: UI.cardInf, txt: `Gleaming: ${s?.gleaming_vein_chance||0}% (${s?.gleaming_vein_multi||5}x)` }] : []),
    ],
  });

  // SETUP: ACTIVE GEMS, FROGS, COAL & PRISM PREP
  setups.push({
    id: 'gems',
    minOb: 2,
    contractGoal: worlds >= 4 ? 'frogs' : 'balanced',
    contractLabel: worlds >= 4 ? 'Lootfrogs & W4 Prep' : 'Balanced (All-Around)',
    neededNow: ob >= 2 && (worlds <= 3 || butterflyLvl < 20 || (ob >= 64 && (prismGrd < 25 || prismSuit < 15))),
    badge: (ob >= 64 && (prismGrd < 20 || prismSuit < 15 || butterflyLvl < 5))
      ? `Priority • Gems${butterflyLvl < 5 && bh >= 1 ? ' + Butterfly Lv 5' : ''} + Gen Lv 30 + Prism Gr 25`
      : 'Active Gems, Lootbugs & Coal',
    title: 'Active Gems, Lootbugs, Coal Generator & Frogs',
    solves: worlds < 3
      ? `Targets: Active Gems/hr (Freebies + Gem Bomb + Bear Lootbugs), Coal Upgrades & Generator Lv ${worlds === 1 ? '16' : '20'}, and Crab/Happybot Pet Levels`
      : (worlds === 3
        ? `Targets: Gems (D8T2 + D9T1/T2 + W4 Monument + Gen Lv 30${(s?.pet_skin_set_a_array?.[14]||0)===0 && butterflyLvl >= 5 ? ' + Butterfly Skin' : ''}), ${butterflyLvl < 5 ? `Butterfly Lv ${butterflyLvl}→5, ` : `Butterfly Quest (Lv ${butterflyLvl}→10), `}and ${ob >= 64 ? `Prism Suit ${prismSuit}→15 & Grade ${prismGrd}→25 ` : 'Drone Grades '}in W3`
        : 'Targets: Active Gems/hr, Lootbug Ticks/Chests, Butterfly Lv 20 & Generator Lv 30–34 (Run in W3, not W4)'),
    slots: presets.gems,
    math: [
      { lbl: 'Lootbug Spawn Rate', val: canFuel ? `${baseBugRate.toFixed(2)}x → ${bugRateWithBear.toFixed(2)}x` : `${baseBugRate.toFixed(2)}x (Fuel @ OB18)` },
      { lbl: `Free Bombs / ${frogInterval.toFixed(1)}s`, val: canFuel && ob >= 8 ? `${frogFreeBombs} (${Math.round(freeBombsPerHr).toLocaleString()}/hr)` : (ob >= 8 ? '1 (Consumes Charge)' : 'Frogger @ OB8') },
      { lbl: bh >= 1 ? 'Frogger Frog Roll' : 'Coal Cycle', val: bh >= 1 ? `${frogRollPct.toFixed(3)}% / ${frogInterval.toFixed(1)}s (Cap ${s?.lootfrog_capacity||10})` : `${(s?.coal_generation_seconds||90).toFixed(1)}s` },
      { lbl: 'Drone EXP Speed', val: `${(s?.coal_drone_exp_multi||1).toFixed(2)}x × ${gameSpeed.toFixed(2)}x${worlds >= 3 ? ' (~5x W4)' : ''}` },
    ],
    floors: `<strong>Recommended Floors:</strong> Keep the game <strong>ONLINE</strong> on an instant-clear zero-debuff floor in <strong>World 1 (F1–42)</strong>${worlds >= 3 ? ' or <strong>World 3 (F96 or F100)</strong>' : ''}.<br/><strong>Key Rule:</strong> ${isOffline ? '<strong style="color:var(--crimson);">Offline Mode Selected: Lootbugs, Freebies, and active Chest/Gem Bomb cycles do not farm at active rates offline. Switch to Veins or Stargazing before closing the game.</strong>' : `${worlds >= 3 ? '<strong>Do not farm Gems or Prism Grades in World 4</strong> (-80% speed cuts Gem, Lootfrog, Lootbug, and Drone EXP rates — drop back to W3). ' : ''}Always buy <strong>10x Bomb Recharge</strong> from Lootbugs (gem-positive).`}`,
    items: [
      ...(bh >= 1 ? [{ img: itemImg(23), txt: 'Frogspawn (Guaranteed Lootfrog Spawns)' }] : []),
      { img: BB.gemBomb, txt: 'Cherry → Battery / D20 → Gem Bomb' },
      { img: UI.coal, txt: `Coal Cycle: ${(s?.coal_generation_seconds||90).toFixed(1)}s${ob >= 23 ? ' (3x w/ Elixir)' : ''}` },
    ],
  });

  // SETUP: ORES & BARS (Plat Statues, Tributes & Workshop)
  setups.push({
    id: 'bars',
    minOb: 18,
    contractGoal: 'ores',
    contractLabel: 'Ores, Bars & Contracts',
    neededNow: ob >= 18 && (
      (worlds === 2 && [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 3).length < 9) ||
      (worlds === 3 && ((trib[7] || 0) < 3 || (trib[8] || 0) < 3)) ||
      (worlds >= 4 && w4StatuesBuilt < 9)
    ),
    badge: worlds === 2
      ? 'Priority • Floor 60 W1 Platinum Statues'
      : ((trib[7] || 0) === 2 ? 'Needed • 666oc Infernite & 75no Omeletite' : 'Ore & Bar Multiplier Stack'),
    title: 'Tribute & Statue Bars (Portal × Golden × Bomb of Plenty)',
    solves: worlds <= 2
      ? 'Targets: World 1 Gilded & Platinized Statues (Floor 60 Plat Strat), Ore/Bar Cards, and Bar Upgrades'
      : ((trib[7] || 0) === 2
        ? 'Targets: 666oc Infernite Bars (D8 Laviathan T2), 75no Omeletite Bars (D9 Storm Serpent T1) & 755no Tricerastone Bars (D9 Storm Serpent T2)'
        : 'Targets: Multi-Ore Statue Bars, Polychrome/Infernal Bar Shards & Workshop Caps'),
    slots: ob >= 18 ? presets.bars : [],
    math: [
      { lbl: 'Golden Floor Multi', val: `${fmt(baseGoldFloor)}x → ${fmt(goldFloorWithChain)}x` },
      { lbl: 'Gold × Rainbow Floor', val: `${fmt(goldFloorWithChain * (s?.rainbow_floor_multi || 50))}x` },
      { lbl: ob >= 64 ? `+ Galactic (${galChanceWithPrism.toFixed(1)}%)` : 'Void Portal Chance', val: ob >= 64 ? `${fmt(goldFloorWithChain * (s?.rainbow_floor_multi || 50) * (s?.galactic_floor_multi || 10))}x` : `${ob >= 23 ? voidPortalChanceWith + '%' : 'OB23'}` },
      { lbl: `Bar Output (${isOffline ? '0.85x Off' : 'Online'})`, val: `${((s?.bar_output_multi||1) * (isOffline ? 0.92*0.92 : 1)).toFixed(2)}x @ ${((s?.bar_craft_cost_multi||1)*100).toFixed(1)}% Cost` },
    ],
    floors: worlds <= 2
      ? '<strong>Floor 60 Plat Strat (W2):</strong> Gild Ore/Bar cards through Floor 60, equip & fuel <strong>Void + Chain</strong>, auto-fire <strong>Bomb of Plenty + Transmuter</strong> on <strong>Floor 60</strong> (pause drones if needed so Transmuter hits ores), and platinize all 9 W1 Statues.'
      : `<strong>Recommended Floors (80%/20% Single-Ore Rule):</strong> Farm <strong>Floor 73</strong> (80% Omeletite / 20% Resinite) to collect <strong>75no Omeletite + portaled 666oc Infernite simultaneously</strong> at 100% Golden Floor & 100% Speed (or <strong>Floor 67</strong> for pure 80% Infernite, <strong>Floor 79</strong> for 80% Tricerastone).<br/><strong>Avoid Golden-Cap Traps:</strong> Skip <strong>F69–72</strong> (Cyrogem caps Golden Floor = 50% + Pinnaclite -25% Speed), <strong>F75–78, 81–84, 87–94, 99–102</strong>.${isOffline ? '<br/><strong style="color:var(--gold);">Offline Penalty:</strong> Offline Ore (0.92x) × Offline Transmuter Bar (0.92x) = <strong>0.846x</strong> bar rate.' : ''}`,
    items: [
      { img: itemImg(11), txt: `Eye of Newt (+${(irisCount*0.25).toFixed(0)}% G.Floor via Iris)` },
      ...(ob >= 37 ? [
        { img: itemImg(16), txt: 'Rainbow Lollipop' },
        { img: itemImg(18), txt: 'Lasagna + Yummy Pizza' },
      ] : []),
      { img: BB.bop, txt: 'Auto-BoP + Zero-Dmg Transmuter' },
    ],
  });

  // SETUP: FISHING LEGENDARIES & ANGLER BURST SWAP
  setups.push({
    id: 'fishing',
    minOb: 37,
    contractGoal: 'balanced',
    contractLabel: 'Balanced (All-Around)',
    neededNow: ob >= 37 && (
      (worlds === 3 && ((trib[5] || 0) < 3 || infLegs < 4 || (legCards[8] || 0) === 0 || (regFish[43] || 0) < 3)) ||
      (worlds >= 4 && (trib[10] || 0) < 3)
    ),
    badge: ob < 37
      ? 'Unlocks at Obelisk 37'
      : ((worlds >= 3 && (trib[5] || 0) < 3)
        ? 'Priority • Dock 6 Cthulhu T2 (Unlocks 4th Drone!)'
        : (infLegs < 4 ? `Needed • ${infLegs}/4 Inf Leg Fish & Docks 8–11` : 'Legendary Fish Shard Burst')),
    title: 'Fishing Tributes & Angler Burst-Swap Protocol',
    solves: ob < 37
      ? 'Unlocks at Obelisk 37 (World 2): Docks 1–11, Notices, Legendary Tributes, and 4th & 5th Drone Slots'
      : ((worlds >= 3 && (trib[5] || 0) < 3)
        ? 'Targets: Tier 1 Notice #15 (Removes W3 -30% Speed), Docks 1 & 2 Tributes, and Abyss Dock 6 Cthulhu Tribute 2 (4th Mining Drone!)'
        : `Targets: 6.66b Basalturtle (D8T2), Polychrome Dark Matter Blackdragon (${regFish[43]||0}/3 on Dock 11), Catching Docks 9–11 Legendaries, and ${infLegs}/4 Infernal Leg Fish`),
    slots: ob >= 37 ? presets.fishing : [],
    math: [
      { lbl: 'Angler Leg Fish Boost', val: `+${angLegBonusPct}% (1.${String(angLegBonusPct).padStart(2,'0')}x Odds)` },
      { lbl: '3x Fish Tick Buff', val: realFish3x > 0 ? `${fmtDuration(realFish3x)} Real-Time` : 'Proc via Elixir' },
      { lbl: 'Base Tick Interval', val: `${Math.max(4, 60 - (s?.fishing_tick_reduction_seconds||0))}s (2x:${(s?.fishing_double_tick_chance||0).toFixed(0)}% • 3x:${(s?.fishing_triple_tick_chance||0).toFixed(0)}%)` },
      { lbl: 'T2 Dock Power Multi', val: `${(s?.fishing_tier2_dock_multi||1).toFixed(2)}x (${s?.fishing_drone_capacity||0} Drones)` },
    ],
    floors: `<strong>Two-Phase Protocol:</strong><br/>1) <strong>Normal Play:</strong> Do not camp Angler 24/7 — run <strong>Bomb Bear${ob >= 23 ? ' + Elixir' : ''} + Frogger</strong> because Bear's ${bearFactor.toFixed(2)}x Lootbugs generate far more Fishing Ticks${bh >= 1 ? ' and Frogger Sushi' : ''}.<br/>2) <strong>Burst Window:</strong> Focus all ${s?.fishing_drone_capacity||0} Fishing Drones on your target dock (>100% power), <strong>equip & fuel Angler Drone</strong>, pop all banked <strong>Sushi + Lootbug Fishing Ticks</strong> for +${angLegBonusPct}% Legendary odds, then swap Angler back out.`,
    items: [
      { img: itemImg(17), txt: 'Pop Banked Sushi ONLY w/ Angler Fueled' },
      ...(worlds >= 3 && (trib[5] || 0) < 3
        ? [{ img: DOCKS[5].legImg, txt: 'Rush Dock 6 Cthulhu T2 → 4th Drone!' }]
        : [
          { img: DOCKS[7].legImg, txt: '1st: Volcano (6.66b Basalturtle → D8T2)' },
          { img: DOCKS[10].fish[3].img, txt: `2nd: Poly Dock 11 Fish #4 (Cur: ${['None','Std','Gild','Poly','Inf'][regFish[43]||0]})` },
          { img: DOCKS[0].legImg, txt: '3rd: Docks 1–4 (40 Inf Shards after D8T2)' },
        ]),
    ],
  });

  // SETUP: CONTRACTS & DC9 RAINBOW VEINS
  const contractBasePts = s?.contract_points_rewarded || 10;
  const contractBarRed = s?.contract_cost_reduction || 0;
  const contractUpgRed = (s?.contract_upgrade_cost_reduction || 1) * 100;
  setups.push({
    id: 'contracts',
    minOb: 12,
    contractGoal: 'ores',
    contractLabel: 'Ores, Bars & Contracts',
    neededNow: ob >= 12 && (!hasAutoPrestige || (dcDone < 10 && (s?.challenge_upgrades_array?.[26] || 0) > 0) || worlds >= 4),
    badge: ob < 12 ? 'Unlocks at Obelisk 12' : (dcDone < 10 && (s?.challenge_upgrades_array?.[26] || 0) > 0 ? 'Needed • Contracts & DC9 Rainbow Veins' : 'Contract Points & Bar Farming'),
    title: (s?.challenge_upgrades_array?.[26] || 0) > 0 && dcDone < 10
      ? 'Contract Points & DC9 Rainbow Portal Veins'
      : 'Contract Points & Hands-Free Bar Farming',
    solves: (s?.challenge_upgrades_array?.[26] || 0) > 0 && dcDone < 10
      ? `Targets: Divine Challenge 9 (2,500 Rainbow Veins in Rainbow Void Portals on Rainbow Floors) & World ${worlds} Contract Points`
      : `Targets: Fast Contract Bar completions, Auto-Prestige loops, and maximizing World ${worlds} Contract Upgrades`,
    slots: ob >= 12 ? ((s?.challenge_upgrades_array?.[26] || 0) > 0 && dcDone < 10 ? presets.dc9_veins : presets.contracts) : [],
    math: [
      { lbl: 'Contract Points', val: `${contractBasePts} Base • 2x:${s?.contract_double_points_chance||0}% • 3x:${s?.contract_triple_points_chance||0}% • 5x:${s?.contract_5x_points_chance||0}% • 10x:${s?.contract_10x_points_chance||0}%` },
      { lbl: 'Bar & Upg Cost', val: `${fmt(contractBarRed, 0)}% Bar Red • ${contractUpgRed.toFixed(1)}% Upg Cost` },
      { lbl: 'Rainbow Floor × Portal', val: `${(s?.rainbow_floor_chance||0).toFixed(1)}% Floor • ${(s?.rainbow_void_portal_chance||0).toFixed(1)}% Portal` },
      { lbl: 'Auto-Prestige Skill', val: hasAutoPrestige ? 'Owned (Node #63)' : 'Buy Node #63 (65 SP / 650 Bits)' },
    ],
    floors: (s?.challenge_upgrades_array?.[26] || 0) > 0 && dcDone < 10
      ? `<strong>Contract & DC9 Setup:</strong> Run <strong>Veinseeker + Void + Chain${droneCount >= 4 ? ' + Frogger' : ''}</strong> on a clean 100%-Golden W3 floor (<strong>Floor 96 or 100</strong>) with <strong>Rainbow Lollipop</strong> + <strong>Veinmorpher Bomb</strong> on Auto-Fire. Once DC9/10 are done, swap Veinseeker for <strong>${ob >= 64 ? 'Prism' : 'Elixir'}</strong> and run <strong>Void + Chain + Frogger + ${ob >= 64 ? 'Prism' : 'Elixir'}</strong> with <strong>Transmuter + Bomb of Plenty</strong> to print Contract Bars.`
      : `<strong>Recommended Contract Farming Setup:</strong> Run <strong>Void + Chain + Frogger${droneCount >= 4 ? (ob >= 64 ? ' + Prism' : ' + Elixir') : ''}</strong> with <strong>Transmuter + Bomb of Plenty</strong> on Auto-Fire. Void portals fill all bar tiers at once while Chain/Prism multiply Golden/Rainbow/Prismatic floors. Respec Contract Points into <em>Ores, Bars & Contracts</em> in the <strong>Contracts</strong> tab while pushing contracts, then respec to <em>Stars / Veins / Obelisk</em>.`,
    items: [
      ...(ob >= 37 ? [{ img: itemImg(16), txt: 'Rainbow Lollipop (+Rainbow Floor Chance)' }] : []),
      { img: BB.transmuter, txt: 'Auto-Fire Transmuter + Bomb of Plenty' },
      { img: UI.btnContracts, txt: 'See Contracts Tab for Respec Build' },
    ],
  });

  // SETUP: WORLD 4 FLOOR 115 HOME & 5TH DRONE
  setups.push({
    id: 'w4home',
    minOb: 64,
    contractGoal: 'balanced',
    contractLabel: 'Balanced (All-Around)',
    neededNow: worlds >= 4,
    badge: worlds >= 4 ? `Priority • W4 Quests, Statues & ${droneCount}/5 Drones` : 'Post-Monument Preview • World 4 Floor 115',
    title: 'World 4 Floor 115 Home (Ores, Veins, Eridanus & Drone Shards)',
    solves: 'Targets: WQ1–19 (-80% → -30% Speed), W4 Statues 1–6, D10/D11 Tributes (5th Mining Drone), Drone Infernal Shards & OB66→OB70',
    slots: ob >= 60 ? [
      ...presets.w4home,
      // Show 5th drone preview slot on W4 Home card when player currently has 4 drones
      ...(droneCount === 4 ? [{
        key: ob >= 70 ? 'minotaur' : 'frogger',
        fuelMode: 'fuel',
        tip: '5th Slot Preview (Unlock via Galaxy Dock 11 Blackened Basker T2)',
        owned: true,
        isPreview: true,
      }] : []),
    ] : [],
    math: [
      { lbl: 'Prism @ Grade 25', val: `${prismChanceAtTarget.toFixed(2)}% Chance • ${prismMultiAtTarget.toFixed(1)}x Multi` },
      { lbl: 'F115 Fuel Burn Bonus', val: '2.0x Drone EXP & Card Shards (Djinnium)' },
      { lbl: 'W4 vs W3 Shard Break-Even', val: 'Tie @ WQ7 (-50%) • W4 Wins @ WQ12 (-40%)' },
      { lbl: 'Tribute Order (5th Drone)', val: 'Cheese T1 → Basker T1 → Basker T2' },
    ],
    floors: `<strong>Why Floor 115 Is W4's Home Floor:</strong> Most early W4 floors carry steep penalties (<strong>F105–108, 111–114, 117–120</strong> cap Golden Floor = 30–40%; <strong>F107–108</strong> drains items 2x; <strong>F119–120</strong> -30% speed). <strong>Floor 115</strong> (80% Carpetite / 20% Djinnium) keeps <strong>100% Golden/Rainbow/Prismatic floors</strong>, lets you <strong>Ctrl+S Wish Eridanus</strong> onto F115, and Djinnium's <strong>2x Fuel Depletion</strong> doubles Drone Card Shard rolls. (Use <strong>F116/F118</strong> for pure Arabian Veins, <strong>F121</strong> once 1-shotting post-OB70, and return to W3 for Gems/Frogs.)`,
    items: [
      { img: UI.w4Monument, txt: 'Return to W3 whenever farming Gems' },
      { img: itemImg(25), txt: 'Gold Flake Steak (Save for F121+ Push)' },
      { img: DOCKS[10].legImg, txt: 'Basker T2 → Unlocks 5th Drone Slot' },
    ],
  });

  return {
    ob,
    worlds,
    droneCount,
    canFuel,
    gameSpeed,
    curFloor,
    isOffline,
    hasMidasEnh,
    midasGrd,
    prismSuit,
    prismGrd,
    elixCritExp,
    realOre2x,
    realVein3x,
    realStar2x,
    realSS3x,
    realCoal3x,
    realBomb10x,
    realFish3x,
    curSpeedTrap,
    curGoldTrap,
    eqDrones,
    buffPills,
    nextSlotUnlock,
    presets,
    setups,
  };
}
