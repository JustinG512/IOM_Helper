// Stage-Aware Drone Farming Setups Builder (0–5 Slots, Pre-Fuel & Fueled)
import { ITEMS } from '../data/items-relics.js';
import { SKILLS } from '../data/skills.js';
import { DOCKS } from '../data/fishing.js';
import { UI, BOMBS_AND_BUFFS as BB } from '../data/ui-sprites.js';
import { fmt, fmtDuration } from './format.js';
import { computeDroneMath, droneByKey } from './drone-math.js';

export { droneByKey };

function itemImg(idx) {
  return (ITEMS.find(x => x.idx === idx) || {}).img || UI.itemChest;
}

export function solveDroneLoadouts(s, playMode = 'online') {
  const m = computeDroneMath(s, playMode);
  const { ob, worlds, bh, droneCount, canFuel, gameSpeed, curFloor, isOffline, suitLvls, suitOwned, skArr, trib, legCards, regFish, infLegs, hasMidasEnh, hasCtrlS, hasCtrlF, hasAutoPrestige, butterflyLvl, irisCount, getSuit, bearSuit, chainSuit, midasSuit, frogSuit, elixSuit, starSuit, veinSuit, voidSuit, angSuit, prismSuit, minoSuit, bearFactor, baseBugRate, bugRateWithBear, chainFactor, baseGoldFloor, goldFloorWithChain, midasStarFactor, baseAllStar, allStarWithMidas, starSpawnFactor, baseStarSpawn, starSpawnWith, starTripleAdd, baseStarTriple, starTripleWith, starTripleGain, totalStarThroughputMult, veinSpawnFactor, baseVeinSpawn, veinSpawnWith, veinGoldFactor, baseGoldVein, goldVeinWith, gVeinChance, rVeinChance, rVeinMult, veinValueBefore, veinValueAfter, netVeinBoost, zoneRarity, veinsPerScreen, voidPortalChanceWith, rawVpBase, gVpC, gVpM, rVpC, rVpM, galVpC, galVpM, expectedVpMulti, frogInterval, frogFreeBombs, frogTriggersPerHr, freeBombsPerHr, frogRollPct, elixCritExp, targetPrismGrd, prismGalAdd, baseGalChance, galChanceWithPrism, prismChanceAtTarget, basePrismMulti, prismMultiAtTarget, angLegBonusPct, angBonusTicks, hasGoldenStarfruit, starfruitStarPct, chioneVeinPct, elb, realOre2x, realVein3x, realBomb10x, realStar2x, realExp3x, realCoal3x, realSS3x, realFish3x, presets, nextSlotUnlock, dcDone, w4StatuesBuilt, curSpeedTrap, curGoldTrap, eqDrones, buffPills, midasGrd, starGrd, veinGrd, voidGrd, chainGrd, frogGrd, prismGrd, elixGrd, angGrd, bearGrd } = m;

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

