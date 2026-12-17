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

export function computeDroneMath(s, playMode = 'online') {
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

  return { ob, worlds, bh, droneCount, canFuel, gameSpeed, curFloor, isOffline, suitLvls, suitOwned, skArr, trib, legCards, regFish, infLegs, hasMidasEnh, hasCtrlS, hasCtrlF, hasAutoPrestige, butterflyLvl, irisCount, getSuit, bearSuit, chainSuit, midasSuit, frogSuit, elixSuit, starSuit, veinSuit, voidSuit, angSuit, prismSuit, minoSuit, bearFactor, baseBugRate, bugRateWithBear, chainFactor, baseGoldFloor, goldFloorWithChain, midasStarFactor, baseAllStar, allStarWithMidas, starSpawnFactor, baseStarSpawn, starSpawnWith, starTripleAdd, baseStarTriple, starTripleWith, starTripleGain, totalStarThroughputMult, veinSpawnFactor, baseVeinSpawn, veinSpawnWith, veinGoldFactor, baseGoldVein, goldVeinWith, gVeinChance, rVeinChance, rVeinMult, veinValueBefore, veinValueAfter, netVeinBoost, zoneRarity, veinsPerScreen, voidPortalChanceWith, rawVpBase, gVpC, gVpM, rVpC, rVpM, galVpC, galVpM, expectedVpMulti, frogInterval, frogFreeBombs, frogTriggersPerHr, freeBombsPerHr, frogRollPct, elixCritExp, targetPrismGrd, prismGalAdd, baseGalChance, galChanceWithPrism, prismChanceAtTarget, basePrismMulti, prismMultiAtTarget, angLegBonusPct, angBonusTicks, hasGoldenStarfruit, starfruitStarPct, chioneVeinPct, elb, realOre2x, realVein3x, realBomb10x, realStar2x, realExp3x, realCoal3x, realSS3x, realFish3x, presets, nextSlotUnlock, dcDone, w4StatuesBuilt, curSpeedTrap, curGoldTrap, eqDrones, buffPills, midasGrd, starGrd, veinGrd, voidGrd, chainGrd, frogGrd, prismGrd, elixGrd, angGrd, bearGrd };
}
