// Universal OB1–75 & 0–5 Drone Blocker-Aware Roadmap Engine ("Do Now" vs "Gated" Cards)
import { UI, BOMBS_AND_BUFFS as BB } from '../data/ui-sprites.js';
import { STATUE_DEFS } from '../data/construct.js';
import { DRONES } from '../data/drones.js';
import { PETS } from '../data/pets.js';
import { DOCKS } from '../data/fishing.js';
import { SKILLS } from '../data/skills.js';
import { DIVINE_CHALLENGES, W4_QUESTS } from '../data/challenges.js';
import { fmt, arrSum, getWorldsUnlocked, getDroneSlotCount } from './format.js';
import { getObeliskStats } from './combat-sim.js';
import { solveDroneLoadouts } from './drone-solver.js';

export function buildRoadmapCards(s, playMode = 'online') {
  const recs = [];
  const ob = s?.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const droneCount = getDroneSlotCount(s);
  const bh = s?.black_hole_level || 0;
  const skArr = s?.skill_tree_nodes_array || [];
  const trib = s?.fishing_legendary_tribute_levels_array || [];
  const legCards = s?.fishing_legendary_card_levels_array || [];
  const regFishCards = s?.fishing_regular_card_array || [];
  const butterflyLvl = s?.pet_array?.[14] || 0;
  const totalPetLvls = arrSum(s?.pet_array);
  const dinoQuest = s?.pet_quest_array?.[11] || 0;
  const idols = s?.idols_array || [];
  const infLegs = legCards.filter(x => x >= 4).length;

  const loadoutModel = solveDroneLoadouts(s, playMode);
  const P = loadoutModel.presets;

  // =========================================================================
  // WORLD 1 PROGRESSION (OB0–18 Early W1 & OB19–22 Pre-W2 Gate)
  // =========================================================================
  if (worlds === 1) {
    const w1Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 1).length;
    const regChal = (s?.challenge_upgrades_array || []).slice(0, 18).reduce((a, b) => a + b, 0);

    if (droneCount === 0) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • Tutorial & Drones (OB2)',
        title: 'Defeat Obelisk 2 & Unlock Your 1st Mining Drone',
        img: UI.droneCountIcon,
        loadoutId: 'early_push',
        droneFloor: 'Unlock @ OB2',
        drones: [],
        prereqs: [
          { label: `Obelisk 2 (OB${ob}/2)`, met: ob >= 2 },
          { label: `1st Drone (${droneCount}/1)`, met: droneCount >= 1 },
        ],
        why: 'Mining Drones automatically gather ores and veins online and offline, and unlock Drone Suits starting with Bomb Bear at Obelisk 2.',
        how: '<strong>How to obtain:</strong> Upgrade Pickaxe Damage with Gold Coins, defeat <strong>Obelisk 2</strong>, then open <strong>Drones → Upgrades</strong> and buy <em>Unlock Drone</em> + <em>Bomb Bear Suit</em>.',
        tag: 'First Drone Unlock',
        url: 'https://shminer.miraheze.org/wiki/Drones',
      });
    } else if (droneCount < 2) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • Store Gem Unlock',
        title: 'Unlock Your 2nd Mining Drone in Store (250 Gems)',
        img: UI.droneCountIcon,
        loadoutId: 'gems',
        droneFloor: 'Online W1',
        drones: P.gems,
        prereqs: [
          { label: '1st Drone Owned', met: true },
          { label: `2nd Drone (${droneCount}/2)`, met: false },
        ],
        why: 'Doubles your active mining drones from 1 → 2 permanently, letting you run Bomb Bear + Chain Bomber / Frogger together across all of World 1.',
        how: '<strong>How to obtain:</strong> Claim Store <strong>Freebie Packs</strong> on cooldown + Obelisk Gem rewards and purchase the Extra Drone unlock in <strong>Store → Gem Unlocks</strong> for <strong>250 Gems</strong>.',
        tag: '250 Gems • 2nd Drone',
        url: 'https://shminer.miraheze.org/wiki/Store#Gem_Unlocks',
      });
    }

    if (ob < 19) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • World 1 Obelisks',
        title: `Push Obelisk ${ob} → Obelisk 19 (Pets @ 17, Fuel @ 18, Construct @ 19)`,
        img: UI.btnObelisk,
        loadoutId: 'early_push',
        droneFloor: ob < 18 ? 'Pre-Fuel W1' : 'Fueled W1',
        drones: P.early_push,
        prereqs: [
          { label: `OB17 Pets (OB${ob}/17)`, met: ob >= 17 },
          { label: `OB18 Fuel (OB${ob}/18)`, met: ob >= 18 },
          { label: `OB19 Construct (OB${ob}/19)`, met: ob >= 19 },
        ],
        why: 'Obelisk 17 unlocks Pets (Crab & Dwarf), Obelisk 18 unlocks Drone Fuel & Coal Generator, and Obelisk 19 unlocks Construct (Statues, Veins, and World 2 Monument).',
        how: '<strong>How to obtain in W1:</strong> Max Store Pickaxe Damage, buy Prestige Tier 3 Obelisk Armor Reduction, chain <strong>Cherry → Battery Bomb</strong>, and clear Regular Challenges.',
        tag: `OB ${ob}/19`,
        url: 'https://shminer.miraheze.org/wiki/Obelisk',
      });

      recs.push({
        blocked: false,
        priority: 'now-high',
        cat: 'Unblocked • Bomb Cap & Gem Engine',
        title: 'Chain Cherry → Battery Bomb & Unlock Treasure Hunter Freebies',
        img: BB.battery,
        loadoutId: 'gems',
        droneFloor: 'Online W1',
        drones: P.gems,
        prereqs: [
          { label: 'OB5 Cherry Bomb', met: ob >= 5 },
          { label: 'Gem Bomb & Treasure Hunter', met: (skArr[16] || 0) >= 1 && (skArr[18] || 0) >= 1 },
        ],
        why: 'Firing Cherry Bomb into Battery Bomb permanently scales your Bomb Capacity (which directly multiplies Gem Bomb gem income later), while Treasure Hunter turns Freebies into Relic Chests.',
        how: '<strong>How to obtain in W1:</strong> Buy <strong>Battery Bomb</strong> in Store, fire Cherry Bomb then Battery Bomb whenever charged, and rush <strong>Gem Bomb + Treasure Hunter</strong> on the Skill-Tree.',
        tag: 'Core Gem Engine',
        url: 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide',
      });
    }

    if (ob >= 17 && totalPetLvls < 20) {
      recs.push({
        blocked: false,
        priority: 'now-high',
        cat: 'Unblocked • Early Pets (OB17+)',
        title: `Unlock & Level Early World 1 Pets (${totalPetLvls} Total Pet Lvls)`,
        img: PETS[0].imgAnim,
        loadoutId: 'gems',
        droneFloor: 'Online W1',
        drones: P.gems,
        prereqs: [
          { label: 'OB17 Pets Menu', met: true },
          { label: `20+ Pet Lvls (${totalPetLvls}/20)`, met: totalPetLvls >= 20 },
        ],
        why: 'Equipping Bomb Bear rapidly levels Crab Pet (+Bomb Dmg), Prestiging levels Dwarf & Rabbit, and Penguin boosts Bar income for World 1 Statues.',
        how: '<strong>How to obtain in W1:</strong> Buy new Pets as soon as total pet levels allow and keep Bomb Bear equipped so auto-fired basic bombs roll Crab XP.',
        tag: 'Pet Foundations',
        url: 'https://shminer.miraheze.org/wiki/Pets',
      });
    }

    if (ob >= 18 && ((s?.coal_generation_seconds || 90) > 45 || (skArr[31] || 0) === 0)) {
      recs.push({
        blocked: false,
        priority: 'now-high',
        cat: 'Unblocked • Coal Generator (OB18+)',
        title: 'Reach Generator Lv 16, Buy Gasoline Guzzler & Max Early Coal Upgrades',
        img: UI.generatorAnim,
        loadoutId: 'gems',
        droneFloor: 'W1 Coal Prep',
        drones: P.gems,
        prereqs: [
          { label: 'OB18 Drone Fuel', met: true },
          { label: 'Gasoline Guzzler Skill', met: (skArr[31] || 0) >= 1 },
          { label: 'Gen Lv 16+ Cycle', met: (s?.coal_generation_seconds || 90) <= 45 },
        ],
        why: 'Wiki Guide: upgrade your Coal Generator to Lv 16 and max Coal Upgrades before burning large amounts of fuel so Fuel Duration & Drone EXP scale efficiently.',
        how: '<strong>How to obtain in W1:</strong> Spend Fuel on Generator levels up to Lv 16, unlock <strong>Gasoline Guzzler</strong> on the Skill-Tree, and cap your Coal Upgrades.',
        tag: 'Do Before Heavy Fueling',
        url: 'https://shminer.miraheze.org/wiki/Drones#Drone_Fuel',
      });
    }

    if (ob >= 19 && (w1Built < 9 || regChal < 39)) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • Pre-World 2 Construct',
        title: `Build All 9 World 1 Statues (${w1Built}/9 Built) & 39+ Challenges (${regChal}/39)`,
        img: UI.statueIcon,
        loadoutId: 'veins',
        droneFloor: 'F8–F42',
        drones: P.veins,
        prereqs: [
          { label: 'OB19 Construct', met: ob >= 19 },
          { label: `9 W1 Statues (${w1Built}/9)`, met: w1Built >= 9 },
          { label: `Reg Challenges (${regChal}/39)`, met: regChal >= 39 },
        ],
        why: 'Building all 9 World 1 Statues and clearing 39+ Regular Challenges gives the Pickaxe/Bomb Damage and Bar multipliers needed so World 2 ores do not stall you.',
        how: '<strong>How to obtain in W1:</strong> Unlock Stone Vein first to reveal Statue & Monument tabs, equip <strong>Veinseeker</strong>, and build all 9 W1 Statues before building the World 2 Monument.',
        tag: 'Do Before World 2',
        url: 'https://shminer.miraheze.org/wiki/Construct#Statues',
      });
    }

    if (ob >= 19) {
      recs.push({
        blocked: false,
        priority: 'world-unlock',
        cat: 'World Gatekeeper • Construct Monuments',
        title: 'Build the World 2 Monument (Unlocks Floors 43–72 & OB23+)',
        img: UI.w2Monument,
        loadoutId: 'veins',
        droneFloor: 'F8 / F18 / F24',
        drones: P.veins,
        prereqs: [
          { label: `OB19+ (OB${ob})`, met: ob >= 19 },
          { label: `9 W1 Statues (${w1Built}/9)`, met: w1Built >= 9 },
          { label: `Reg Chal (${regChal}/39)`, met: regChal >= 39 },
        ],
        why: 'Unlocks World 2 Floors 43–72, W2 Contracts & Upgrades, Gilded/Platinized W1 Statues, Stargazing (OB23), Archaeology (OB30), and Fishing (OB37).',
        how: '<strong>Monument Cost:</strong> Farm <strong>2,000 Stone Veins</strong>, <strong>2,000 Magma Veins</strong>, <strong>2,000 Virtual Veins</strong>, and <strong>2,000 Gems</strong>.',
        tag: 'World 2 Unlock',
        url: 'https://shminer.miraheze.org/wiki/Construct#Monuments',
      });
    }

    recs.push({
      blocked: true,
      blockerLabel: ob < 19 ? 'Obelisk 19 + World 2 Monument' : 'World 2 Monument',
      priority: 'blocked',
      cat: 'Gated by World 2 • OB23–37 Midgame Systems',
      title: 'Push OB23+ (Stargazing, 3rd Drone, Archaeology & Fishing)',
      img: UI.btnStargazing,
      prereqs: [
        { label: `9 W1 Statues (${w1Built}/9)`, met: w1Built >= 9 },
        { label: 'Unlock World 2 Monument', met: false },
      ],
      blockerWhy: 'World 1 hits a Pickaxe Damage ceiling around OB22–23 without World 2 Bar Upgrades, W2 Contracts, and Gilded/Platinized W1 Statues.',
      why: 'Stargazing (OB23), 3rd Drone (OB26), Archaeology (OB30), and Fishing (OB37) unlock across World 2.',
      how: '<strong>Unblock Sequence:</strong> Reach OB19 → Build 9 W1 Statues → Build <strong>World 2 Monument</strong> → Gild W1 Statues → Push OB23–42.',
      tag: 'Requires World 2',
      url: 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide',
    });

    return recs;
  }

  // =========================================================================
  // WORLD 2 PROGRESSION (OB23–42 → World 3 Gate)
  // =========================================================================
  if (worlds === 2) {
    const w1Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 3).length;
    const piscesLvl = s?.stars_star_level_array?.[4] || 0;
    const elixirGrd = s?.elixir_fuel_grade || 0;

    if (ob >= 26 && droneCount < 3) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • 3rd Mining Drone (OB26)',
        title: 'Unlock "Three\'s A Crowd" Skill (40 SP → 3rd Mining Drone!)',
        img: SKILLS.find(k => k.id === 40)?.img || UI.droneCountIcon,
        loadoutId: 'gems',
        droneFloor: 'Online W2',
        drones: P.gems,
        prereqs: [
          { label: `Obelisk 26+ (OB${ob})`, met: ob >= 26 },
          { label: `3rd Drone (${droneCount}/3)`, met: false },
        ],
        why: 'Adds your 3rd simultaneous Mining Drone slot for just 40 Skill Points — letting you run Void + Chain + Elixir or Starburst + Elixir + Bear together!',
        how: '<strong>How to obtain in W2:</strong> Open <strong>Skill-Tree</strong> and unlock <strong>"Three\'s A Crowd"</strong> (40 SP / ~5,000 Gems or banked Skill Bits).',
        tag: '3rd Drone Slot',
        url: 'https://shminer.miraheze.org/wiki/Skill-Tree',
      });
    }

    if (w1Plats < 9) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • Pre-World 3 Statues',
        title: `Gild & Platinize All 9 World 1 Statues (${w1Plats}/9 Platinized)`,
        img: STATUE_DEFS[0].imgPlat,
        loadoutId: 'bars',
        droneFloor: 'Floor 60 Plat',
        drones: P.bars,
        prereqs: [
          { label: `OB35 Platinize (OB${ob}/35)`, met: ob >= 35 },
          { label: 'Polychrome Cards Skill', met: (skArr[41] || 0) >= 1 },
          { label: `9 W1 Plat Statues (${w1Plats}/9)`, met: w1Plats >= 9 },
        ],
        why: 'Platinizing all 9 World 1 Statues causes a massive jump in Gem, Bar, and Pickaxe scaling before entering World 3 (-30% Game Speed).',
        how: '<strong>Floor 60 Plat Strat:</strong> Gild Ore/Bar cards through Floor 60, equip & fuel <strong>Void + Chain</strong>, and auto-fire <strong>Bomb of Plenty + Transmuter</strong> on Floor 60.',
        tag: 'Do Before World 3',
        url: 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide',
      });
    }

    if (ob >= 23 && (piscesLvl < 4 || elixirGrd < 20)) {
      recs.push({
        blocked: false,
        priority: 'now-high',
        cat: 'Unblocked • Stargazing & Elixir Prep',
        title: `Max Pisces Star (${piscesLvl}/4) & Level Elixir Drone Grade (${elixirGrd}/25)`,
        img: DRONES[4].img,
        loadoutId: 'stars',
        droneFloor: hasSkill(skArr, 38) ? 'Ctrl+F Stars' : 'Star Floor',
        drones: P.stars,
        prereqs: [
          { label: 'OB23 Stargazing', met: true },
          { label: `Pisces Lv 4 (${piscesLvl}/4)`, met: piscesLvl >= 4 },
          { label: `Elixir Gr 20+ (${elixirGrd}/25)`, met: elixirGrd >= 20 },
        ],
        why: 'Fueling Starburst grants +100% Auto-Catch online, Ctrl+F automates floor following, and Elixir Grade 20+ + Dionysus Idol powers infinite buffs & Coal in W3.',
        how: '<strong>How to obtain in W2:</strong> Unlock <strong>Ctrl+F \'Stars\'</strong> on Skill-Tree, focus Auto-Catch & Star Spawn upgrades first, and keep Elixir fueled.',
        tag: 'W2 Star & Drone Prep',
        url: 'https://shminer.miraheze.org/wiki/Stargazing',
      });
    }

    if (ob >= 30 && (s?.idols_array?.[12] || 0) < 100) {
      recs.push({
        blocked: false,
        priority: 'now-high',
        cat: 'Unblocked • Archaeology & Fishing (OB30–37)',
        title: 'Max Dionysus & Poseidon Idols + Push Fishing Docks 1–4',
        img: UI.btnArch,
        loadoutId: ob >= 37 ? 'fishing' : 'gems',
        droneFloor: ob >= 37 ? 'Docks 1–4' : 'Online W2',
        drones: ob >= 37 ? P.fishing : P.gems,
        prereqs: [
          { label: 'OB30 Archaeology', met: ob >= 30 },
          { label: `Dionysus (${s?.idols_array?.[12] || 0}/100)`, met: (s?.idols_array?.[12] || 0) >= 100 },
          { label: `OB37 Fishing (OB${ob}/37)`, met: ob >= 37 },
        ],
        why: 'Dionysus Idol adds +5 Coal Upgrade Caps & Drone Suit Lv 15, while polychroming Dock 1 Guppy unlocks Poseidon Idol (+166% Fishing Drone Power).',
        how: '<strong>How to obtain in W2:</strong> Buy fragment upgrades before Idols in Archaeology, reach Void Grade 15 + Generator Lv 20, and gild fish cards across Docks 1–4.',
        tag: 'Idol & Dock Engine',
        url: 'https://shminer.miraheze.org/wiki/Archaeology',
      });
    }

    recs.push({
      blocked: false,
      priority: 'world-unlock',
      cat: 'World Gatekeeper • Construct Monuments',
      title: 'Build the World 3 Monument (Unlocks Floors 73–102, Black Hole & T2 Fishing)',
      img: UI.w3Monument,
      loadoutId: 'veins',
      droneFloor: 'Floor 70',
      drones: P.veins,
      prereqs: [
        { label: `OB42+ (OB${ob}/42)`, met: ob >= 42 },
        { label: `9 W1 Plat Statues (${w1Plats}/9)`, met: w1Plats >= 9 },
      ],
      why: 'Unlocks World 3 Floors 73–102, 9 World 3 Statues, Black Hole & Lootfrogs, Tier 2 Fishing Docks (6–11), and your 4th Mining Drone (Cthulhu T2).',
      how: '<strong>Monument Cost:</strong> Defeat <strong>Obelisk 42+</strong> and farm <strong>750k Valley Veins</strong>, <strong>750k Jungle Veins</strong>, <strong>750k Volcano Veins</strong>, and <strong>7,500 Gems</strong>.',
      tag: 'World 3 Unlock',
      url: 'https://shminer.miraheze.org/wiki/Construct#Monuments',
    });

    recs.push({
      blocked: true,
      blockerLabel: 'World 3 Monument (OB42)',
      priority: 'blocked',
      cat: 'Gated by World 3 • OB43+, Black Hole & 4th Drone',
      title: 'Push OB43+, Unlock Black Hole / Lootfrogs & 4th Mining Drone',
      img: UI.blackHole,
      prereqs: [
        { label: `9 W1 Plat Statues (${w1Plats}/9)`, met: w1Plats >= 9 },
        { label: 'Defeat OB42 & Build W3 Monument', met: false },
      ],
      blockerWhy: 'OB43+ hits the World 2 damage ceiling, and Black Hole, W3 Statues, and Tier 2 Fishing Docks (Cthulhu T2 → 4th Drone) require World 3.',
      why: 'World 3 opens Supergiant/Supernova multipliers, Black Hole, Lootfrogs, Butterfly Pet, and Infernal Cards.',
      how: '<strong>Unblock Sequence:</strong> Finish W2 prep → Defeat OB42 → Build <strong>World 3 Monument</strong> → Rush T1 Fishing Notice #15 to remove W3 speed penalty.',
      tag: 'Requires World 3',
      url: 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide',
    });

    return recs;
  }

  // =========================================================================
  // EARLY / MID WORLD 3 SPECIFIC MILESTONES (When in W3 before late-W3)
  // =========================================================================
  if (worlds === 3) {
    if ((s?.fishing_notices_array?.[14] || 0) === 0) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • Urgent World 3 Speed Fix',
        title: 'Purchase Tier 1 Fishing Notice #15 (Removes W3 -30% Game Speed!)',
        img: UI.gameSpeed,
        loadoutId: 'fishing',
        droneFloor: 'T1 Notices',
        drones: P.fishing,
        prereqs: [
          { label: 'World 3 Unlocked', met: true },
          { label: 'T1 Notice #15', met: false },
        ],
        why: 'World 3 applies a -30% Game Speed penalty until you buy Tier 1 Fishing Notice #15 — slowing down Freebies, Bombs, Drones, and Stars.',
        how: '<strong>How to obtain in W3:</strong> Turn in Tier 1 Fishing Notices immediately and purchase <strong>Notice Upgrade #15</strong> (Remove W3 -30% Game Speed Mod).',
        tag: 'Top W3 Priority',
        url: 'https://shminer.miraheze.org/wiki/Fishing#Notices',
      });
    }

    if (droneCount < 4) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • 4th Mining Drone (Dock 6)',
        title: 'Complete Abyss Dock 6 Cthulhu Tribute 2 → Unlock 4th Mining Drone!',
        img: DOCKS[5].legImg,
        loadoutId: 'fishing',
        droneFloor: 'Abyss Dock 6',
        drones: P.fishing,
        prereqs: [
          { label: 'Tier 2 Boat Unlocked', met: (s?.fishing_upgrades_array?.[14] || 0) > 0 || (regFishCards[20] || 0) > 0 },
          { label: 'Cthulhu Caught', met: (trib[5] || 0) >= 1 },
          { label: `Cthulhu T2 (${droneCount}/4 Drones)`, met: false },
        ],
        why: 'Cthulhu Tribute 2 permanently unlocks your 4th Mining Drone — letting you keep Elixir + Frogger running alongside your primary Star/Vein/Bar drones!',
        how: '<strong>How to obtain in W3:</strong> Finish Docks 1 & 2 Tributes (Eelworm T2 lets Elixir buffs crit!), focus Fishing Power on Abyss Dock 6, swap in <strong>Angler</strong> for Sushi/Tick bursts, and pay Cthulhu T2 (750k Gems).',
        tag: '4th Drone Slot',
        url: 'https://shminer.miraheze.org/wiki/Fishing#Tributes',
      });
    }

    const w3Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set2`] || 0) >= 3).length;
    if (w3Plats < 9) {
      recs.push({
        blocked: false,
        priority: 'now-high',
        cat: 'Unblocked • World 3 Construct',
        title: `Build, Gild & Platinize All 9 World 3 Statues (${w3Plats}/9 Platinized)`,
        img: STATUE_DEFS[9].imgPlat,
        loadoutId: 'veins',
        droneFloor: 'F73–F102',
        drones: P.veins,
        prereqs: [
          { label: 'World 3 Unlocked', met: true },
          { label: `9 W3 Plat Statues (${w3Plats}/9)`, met: false },
        ],
        why: 'World 3 Statues unlock Black Hole (between 8th Gilded & 3rd Plat) and provide huge Supernova, Fishing Power, and Pickaxe/Bomb multipliers.',
        how: '<strong>How to obtain in W3:</strong> Research Jurassic → Neon Veins, run <strong>Veinseeker + Void</strong> on clean W3 floors (F88, F96, F102), and alternate Statues with T2 Fishing.',
        tag: `W3 Statues ${w3Plats}/9`,
        url: 'https://shminer.miraheze.org/wiki/Construct#Statues',
      });
    }

    if (ob >= 60 && ((skArr[53] || 0) === 0 || (skArr[54] || 0) === 0)) {
      recs.push({
        blocked: false,
        priority: 'now-critical',
        cat: 'Unblocked • OB60 Infernal Cards',
        title: 'Buy "Flaming Veins" & "Astral Forge" Skills (Unlocks Infernal Vein & Star Cards)',
        img: UI.cardInf,
        loadoutId: 'gems',
        droneFloor: 'Online F96',
        drones: P.gems,
        prereqs: [
          { label: `Obelisk 60+ (OB${ob})`, met: true },
          { label: 'Flaming Veins', met: (skArr[53] || 0) >= 1 },
          { label: 'Astral Forge', met: (skArr[54] || 0) >= 1 },
        ],
        why: 'Infernal Vein Cards are essential to farm 1.00q W3 Veins for the World 4 Monument, and Infernal Star Cards power Black Hole Lv 12–15.',
        how: '<strong>How to obtain in W3:</strong> Unlock both OB60 Skill-Tree nodes immediately so every Vein and Star you farm starts rolling Infernal Shards (10 shards/card).',
        tag: 'Mandatory for W4 Prep',
        url: 'https://shminer.miraheze.org/wiki/Cards#Infernal_Cards',
      });
    }
  }

  // =========================================================================
  // LATE WORLD 3 (AND CARRYOVER IF MISSED) ACTIONABLE STEPS
  // =========================================================================
  if (ob >= 64 && (skArr[60] || 0) === 0) {
    const mincer = SKILLS.find(x => x.id === 60);
    recs.push({
      blocked: false,
      priority: 'now-critical',
      cat: 'Unblocked • Skill-Tree',
      title: 'Buy "Idle Obelisk Mincer" Skill (2,000 SP)',
      img: mincer ? mincer.img : UI.skillPoint,
      loadoutId: 'gems',
      droneFloor: 'Online F96',
      drones: P.gems,
      prereqs: [
        { label: 'Obelisk 64+', met: ob >= 64 },
        { label: 'Frog Frenzy Lv 3', met: (skArr[59] || 0) >= 3 },
        { label: 'No World 4 Req', met: true },
      ],
      why: 'Unblocked right now. Grants 2.5x Pickaxe Damage, +5 Scorpio Star Cap, +2 Contract Upgrade Cap, and +1 Workshop Cap.',
      how: '<strong>How to obtain in W3:</strong> Combine banked Skill Bits in your Item Bag, claim your 500 SP reward from OB64, or buy remaining Skill Points for 125 Gems each.',
      tag: 'Unblocked • 2.5x Pickaxe Dmg',
      url: 'https://shminer.miraheze.org/wiki/Skill-Tree',
    });
  }

  if (ob >= 30 && (skArr[63] || 0) === 0) {
    const autoPrest = SKILLS.find(x => x.id === 63);
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: `Unblocked • Skill-Tree (World ${worlds})`,
      title: 'Buy "Take it back now y\'all" Skill (65 SP → Auto-Prestige)',
      img: autoPrest ? autoPrest.img : UI.skillPoint,
      loadoutId: 'contracts',
      droneFloor: worlds >= 3 ? 'F96 / F100' : 'Auto-Prestige',
      drones: P.contracts,
      prereqs: [
        { label: 'Obelisk 30+', met: ob >= 30 },
        { label: 'This Is Gonna Take A While..', met: (skArr[41] || 0) >= 1 },
        { label: 'No World 4 Req', met: true },
      ],
      why: 'Unlocks Auto-Prestige so Prestige Point, Pet prestige triggers, and Contract Upgrade cycling run completely hands-free.',
      how: '<strong>How to obtain:</strong> Combine <strong>650 Skill Bits</strong> in your Item Bag into <strong>65 Skill Points</strong> (0 Gems needed if you have 650+ Skill Bits banked) and unlock the left branch below <em>This Is Gonna Take A While..</em>.',
      tag: 'Unblocked • 65 SP',
      url: 'https://shminer.miraheze.org/wiki/Skill-Tree',
    });
  }

  if (worlds === 3 && (trib[7] || 0) >= 1 && ((trib[7] || 0) < 3 || infLegs < 4)) {
    const lavDone = (trib[7] || 0) >= 3;
    recs.push({
      blocked: false,
      priority: 'now-critical',
      cat: 'Unblocked • Pre-World 4 Fishing',
      title: lavDone
        ? `Collect First 4 Infernal Legendary Fish (${infLegs}/4)`
        : 'Complete Dock 8 Laviathan Tribute 2 → Infernal Fish & Leg Cards',
      img: DOCKS[7].legImg,
      loadoutId: 'fishing',
      droneFloor: lavDone ? 'Sushi Swap' : 'F67/70 + Swap',
      drones: lavDone ? P.fishing : P.d8t2_mix,
      prereqs: [
        { label: 'Laviathan T1 Done', met: (trib[7] || 0) >= 2 },
        { label: 'Laviathan T2 Done', met: lavDone },
        { label: `First 4 Inf Leg Fish (${infLegs}/4)`, met: infLegs >= 4 },
      ],
      why: 'Laviathan T2 only requires World 1/2 resources (Aries, Infernite Bars, Volcano Veins, Basalturtle). Unlocking Infernal Legendary Fish cards (and getting your first 4) is an official in-game benchmark before building the World 4 Monument.',
      how: lavDone
        ? '<strong>How to obtain in W3:</strong> Place >100% power on Docks 1–4, equip & fuel <strong>Angler Drone</strong>, and pop banked Sushi + Lootbug Ticks to collect 10 Infernal Shards each.'
        : '<strong>How to obtain in W3:</strong> Farm <strong>66b Aries</strong>, <strong>666oc Infernite Bars</strong>, <strong>160t Volcano Veins</strong>, <strong>6.66b Basalturtle</strong> (focus Rod + Drones on Volcano Dock 8), and <strong>1.26m Gems</strong>. Then catch 10 shards each for Docks 1–4 Legendaries with Angler fueled.',
      tag: `Do Before World 4 • ${infLegs}/4 Inf`,
      url: 'https://shminer.miraheze.org/wiki/Fishing#Tributes',
    });
  }

  if (totalPetLvls >= 310 && butterflyLvl < 5) {
    const frogGrd = s?.frogger_fuel_grade || 0;
    const frogSuit = s?.drones_suit_level_array?.[3] || 0;
    const frogInt = Math.max(7.5, 30 - 1.5 * Math.max(1, frogSuit));
    const frogRollPct = (0.003 * frogGrd).toFixed(3);
    recs.push({
      blocked: false,
      priority: 'now-critical',
      cat: 'Unblocked • Pre-World 4 Pets',
      title: `Level Butterfly Pet (Lv ${butterflyLvl} → 5 for Infernal Pet Skin)`,
      img: PETS[14].imgAnim,
      loadoutId: 'gems',
      droneFloor: 'Online F96',
      drones: P.gems,
      prereqs: [
        { label: '310+ Pet Lvls', met: true },
        { label: 'Lootfrogs Unlocked', met: bh >= 1 },
        { label: `Butterfly Lv 5 (${butterflyLvl}/5)`, met: butterflyLvl >= 5 },
      ],
      why: 'Butterfly Lv 5 is an in-game World 4 Monument benchmark and unlocks Scorchwing Skin (250k Gems → <strong>Infernal Pet Cards</strong>). Do this in World 3 before W4\'s -80% Game Speed modifier slows Lootfrog rolls.',
      how: `<strong>How to obtain in W3:</strong> Keep <strong>Frogger Drone equipped & fueled</strong> (fires ${5 + frogGrd} free bombs every ${frogInt.toFixed(1)}s and rolls a <strong>${frogRollPct}%</strong> Lootfrog spawn chance per autofire alongside bomb triggers) and use <strong>Frogspawn</strong> items to hit Lv 5.`,
      tag: `Do Before World 4 • Lv ${butterflyLvl}/5`,
      url: 'https://shminer.miraheze.org/wiki/Pets',
    });
  }

  if (worlds === 3 && bh >= 1 && bh < 14) {
    recs.push({
      blocked: false,
      priority: 'now-critical',
      cat: 'Unblocked • Pre-World 4 Stargazing',
      title: `Push Black Hole Lv ${bh} → Lv 14 (+ Lv 15 for +40 Scorpio Cap)`,
      img: UI.blackHole,
      loadoutId: 'stars',
      droneFloor: hasSkill(skArr, 68) ? 'Ctrl+S Wish' : 'Ctrl+F Stars',
      drones: P.stars,
      prereqs: [
        { label: 'Uses Stone–Neon Veins (W1–W3)', met: true },
        { label: 'Uses Aries–Cetus Stars (W2–W3)', met: true },
        { label: `BH Lv 14 Benchmark (${bh}/14)`, met: bh >= 14 },
      ],
      why: 'Black Hole only uses World 1–3 Veins and Stars 1–17. BH13 unlocks Golden Primal Meat (3x Pickaxe Dmg), BH14 hits the W4 Monument benchmark (+5% Gleaming Veins), and BH15 adds +40 Scorpio Star Cap.',
      how: '<strong>How to obtain in W3:</strong> Farm <strong>Infernal Star Cards</strong>, run <strong>Starburst + Midas (Enhanced) + Elixir + Frogger</strong> on a locked <strong>Ctrl+S</strong> clean floor, keep Starfruit + Ice Cream active, and pop Cosmic Candy (3x All Star) during critted 3x Super Star procs.',
      tag: `Do Before World 4 • BH ${bh}/14`,
      url: 'https://shminer.miraheze.org/wiki/Stargazing#Black_Hole',
    });
  }

  if (worlds === 3 && ob >= 64 && ((s?.prism_fuel_grade || 0) < 20 || (s?.drones_suit_level_array?.[9] || 0) < 15)) {
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'Unblocked • Pre-World 4 Drones',
      title: `Max Prism Drone in W3 (Suit ${s?.drones_suit_level_array?.[9] || 0}/15, Grade ${s?.prism_fuel_grade || 0}/25) & Gen Lv 30`,
      img: DRONES[9].img,
      loadoutId: 'gems',
      droneFloor: 'Online F96',
      drones: P.gems,
      prereqs: [
        { label: 'OB64 Prism Unlocked', met: true },
        { label: `Suit Lv 15 (${s?.drones_suit_level_array?.[9] || 0}/15)`, met: (s?.drones_suit_level_array?.[9] || 0) >= 15 },
        { label: `Grade 20+ (${s?.prism_fuel_grade || 0}/25)`, met: (s?.prism_fuel_grade || 0) >= 20 },
      ],
      why: 'Wiki Progression Guide: grind Prism fuel grades in World 3 before entering World 4 because Drone EXP scales with Game Speed (~5x faster in W3 than W4 at -80%). Generator Lv 30 also unlocks Drone Infernal Cards.',
      how: '<strong>How to obtain in W3:</strong> Spend Drone Points to hit Prism Suit Lv 15, equip & fuel Prism while farming W3 veins/gems, and keep Elixir active for critted 3x Coal Generation toward Generator Lv 30.',
      tag: '5x Faster in W3',
      url: 'https://shminer.miraheze.org/wiki/Drones#Fuel_Grades',
    });
  }

  if (worlds === 3 && (regFishCards[32] || 0) > 0 && ((trib[8] || 0) < 3 || (legCards[9] || 0) === 0 || (legCards[10] || 0) === 0)) {
    const poly44 = (regFishCards[43] || 0) >= 3;
    const caughtCount = [8, 9, 10].filter(i => (legCards[i] || 0) > 0 || (trib[i] || 0) > 0).length;
    const d9t2Done = (trib[8] || 0) >= 3;
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'Unblocked Catch & Dock 9 Tributes',
      title: 'Catch Sky, Solaris & Galaxy Legendaries + Storm Serpent T1/T2',
      img: DOCKS[8].legImg,
      loadoutId: 'fishing',
      droneFloor: 'Sushi Swap',
      drones: P.fishing,
      prereqs: [
        { label: `Dock 11 All Poly (${poly44 ? '4/4' : '3/4'})`, met: poly44 },
        { label: `D9–11 Caught (${caughtCount}/3)`, met: caughtCount >= 3 },
        { label: `Storm Serpent T2 (${d9t2Done ? 'Done' : 'Todo'})`, met: d9t2Done },
      ],
      why: 'Catching Storm Serpent (D9), Melting Gibbous (D10), and Blackened Basker (D11) requires no World 4 items. Dock 9 Tribute 1 (40b Phoenix, 75no Omeletite, 250t Valley) and Tribute 2 (150b Orion, 755no Tricerastone, 700t Warfront — your 9th T2 Tribute benchmark) are both completable in W3.',
      how: '<strong>How to obtain in W3:</strong> Polychrome Dark Matter Blackdragon (last fish on Dock 11), place >100% power on Docks 9–11, and equip + fuel <strong>Angler Drone</strong> right before popping banked Sushi and Lootbug Fishing Ticks.',
      tag: 'D9T1/T2 Unblocked • D10/11 Wait for W4',
      url: 'https://shminer.miraheze.org/wiki/Fishing#Legendary_Fish',
    });
  }

  const chArr = s?.challenge_upgrades_array || [];
  let dcDone = 0;
  for (let i = 27; i < 52; i++) if ((chArr[i] || 0) > 0) dcDone++;
  if (worlds === 3 && dcDone < 10 && (chArr[26] || 0) > 0) {
    const nextDc = DIVINE_CHALLENGES[dcDone];
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: `Unblocked • World 3 Divine Challenge (DC${nextDc.dc}/10)`,
      title: `Complete DC${nextDc.dc} (${nextDc.reward}) & DC10 (Golden Starfruit)`,
      img: UI.divineCoin,
      loadoutId: 'contracts',
      droneFloor: 'F96 / F100',
      drones: P.dc9_veins,
      prereqs: [
        { label: 'DC1–DC10 Completable in W3', met: true },
        { label: `W3 Divine Cap (${dcDone}/10)`, met: dcDone >= 10 },
      ],
      why: 'DC9 (+2 Divine Relic Caps) and DC10 (Golden Starfruit — doubles Starfruit All Star Multi!) require no World 4 content, whereas DC11 hits a hard World 4 wall (1k Prismatic Floors in W4).',
      how: `<strong>How to obtain in W3:</strong> ${nextDc.task}. Run <strong>Veinseeker + Void + Chain${droneCount >= 4 ? ' + Frogger' : ''}</strong> on Floor 96 or 100 with <strong>Rainbow Lollipop</strong> + Auto-Veinmorpher Bomb; then DC10 completes passively from Stonks Relic Chest procs.`,
      tag: `W3 Cap: DC10 (${dcDone}/10)`,
      url: 'https://shminer.miraheze.org/wiki/Challenges#Divine',
    });
  }

  if (ob >= 60 && (idols[24] || 0) === 0 && dinoQuest < 10) {
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'Unblocked • Archaeology Pre-Ascension',
      title: `Rank Dino Pet Quest (${dinoQuest} → 10) & Cap Asc 0 Idols in W3`,
      img: PETS[11].imgQuest,
      loadoutId: 'gems',
      droneFloor: 'Online F96',
      drones: P.gems,
      prereqs: [
        { label: 'Dino Quest Skin Owned', met: (s?.pet_skin_set_b_array?.[11] || 0) >= 1 },
        { label: 'Arch Speed Unaffected by W3', met: true },
        { label: `Dino Rank 10 (${dinoQuest}/10)`, met: dinoQuest >= 10 },
      ],
      why: 'Archaeology runs on real time + Lootbug Arch Seconds (farmed faster in W3 than W4). Ranking Dino Quest to 10 raises Astraeus/Chione (+500) and Aphrodite/Tethys (+300) caps permanently before Ascension in W4.',
      how: '<strong>How to obtain in W3:</strong> Switch Arch stats to a Stage-Pushing build (Luck + Strength/Agility) to clear Stage 110+ repeatedly, buy Lootbug Arch Seconds in W3, and max all 24 Asc 0 Idols.',
      tag: 'Prep for W4 OB66',
      url: 'https://shminer.miraheze.org/wiki/Archaeology',
    });
  }

  if (worlds === 3) {
    const hasInfVein = (skArr[53] || 0) >= 1;
    const w3Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set2`] || 0) >= 3).length;
    recs.push({
      blocked: false,
      priority: 'world-unlock',
      cat: 'World Gatekeeper • Construct Monuments',
      title: 'Build the World 4 Monument (Unlocks Floors 103–132 & Unblocks OB66)',
      img: UI.w4Monument,
      loadoutId: 'veins',
      droneFloor: 'Floor 102',
      drones: P.veins,
      prereqs: [
        { label: `OB64+ (OB${ob})`, met: ob >= 64 },
        { label: `9 W3 Plat Statues (${w3Plats}/9)`, met: w3Plats >= 9 },
        { label: 'Infernal Vein Cards', met: hasInfVein },
        { label: `BH14 (${bh}/14)`, met: bh >= 14 },
        { label: `Butterfly 5 (${butterflyLvl}/5)`, met: butterflyLvl >= 5 },
        { label: `4 Inf Leg Fish (${infLegs}/4)`, met: infLegs >= 4 },
      ],
      why: 'Once your Phase 1 World 3 prep above is done, building the World 4 Monument unlocks W4 Damage Upgrades, W4 Statues, OB66 Archaeology Ascension, Eridanus Star, and Docks 10–11 Tributes (5th Mining Drone).',
      how: '<strong>Monument Cost:</strong> Farm <strong>1.00q Industrial Veins</strong>, <strong>1.00q Warfront Veins</strong>, and <strong>1.00q Neon Veins</strong> (with Infernal Vein Cards + Void + Veinseeker) plus <strong>1,000,000 Gems</strong>.',
      tag: 'World 4 Unlock',
      url: 'https://shminer.miraheze.org/wiki/Construct#Monuments',
    });

    // BLOCKED BY WORLD 4
    const boss66 = getObeliskStats(66, s?.obelisk_armor_reduction || 1);
    const curPick = s?.pickaxe_damage || 0;
    const pct66 = ((curPick / boss66.effArmor) * 100).toFixed(1);
    recs.push({
      blocked: true,
      blockerLabel: 'World 4 Monument',
      priority: 'blocked',
      cat: 'Gated by World 4 • Obelisk 66 & Ascension',
      title: 'Defeat Obelisk 66 & Unlock Archaeology Ascension 1',
      img: UI.ascension,
      prereqs: [
        { label: 'Finish W3 Pre-Prep', met: bh >= 14 && butterflyLvl >= 5 },
        { label: 'Unlock World 4 Monument', met: false },
        { label: 'Buy Early W4 Damage Upgrades', met: false },
      ],
      blockerWhy: `Your exported ${fmt(curPick)} Pickaxe Damage already includes your active Hamburger/Primal/Cake buffs and reaches only ${pct66}% of OB66's ${fmt(boss66.effArmor)} reduced Armor (0 damage dealt, with ${fmt(boss66.baseHp)} HP behind it — a 30x HP jump over OB65).`,
      why: 'Defeating OB66 unlocks Archaeology Ascension 1 & 2, Divine Blocks, and Divine Idols (Hestia, Ares, Hyperion, Hades).',
      how: '<strong>Unblock Sequence:</strong> 1) Finish W3 Prep → 2) Build <strong>World 4 Monument</strong> → 3) Buy early W4 Chronite/Carpetite Pickaxe Upgrades & W4 Pickaxe+Bomb Workshop (+5.2x) → 4) Defeat OB66.',
      tag: 'Requires World 4',
      url: 'https://shminer.miraheze.org/wiki/Obelisk',
    });

    recs.push({
      blocked: true,
      blockerLabel: 'World 4 Bars & Veins',
      priority: 'blocked',
      cat: 'Gated by World 4 • 5th Mining Drone (D10 & D11 Tributes)',
      title: 'Melting Gibbous & Blackened Basker Tributes → 5th Mining Drone',
      img: DOCKS[10].legImg,
      prereqs: [
        { label: 'Catch D10 & D11 Fish (W3 OK)', met: (legCards[10] || 0) > 0 },
        { label: 'Unlock World 4 Monument', met: false },
        { label: 'Research Wonderland/Pirate/Arabian Veins', met: false },
      ],
      blockerWhy: 'Dock 10 Tributes require W4 Teatimium/Anchorium Bars & Wonderland/Pirate Veins, and Dock 11 Tributes (5th Drone) require W4 Djinnium/Turbanite Bars & 4q Arabian Veins (Floors 115–120).',
      why: 'Grants Notice Cap +5, All Drone Caps +5, Radiant Star Chance +2%, and your 5th Mining Drone.',
      how: '<strong>Unblock Sequence:</strong> Catch the fish in W3 now, unlock World 4, progress to Floor 115–120 (Arabian Veins), then complete Cheese T1 → Basker T1 → Basker T2.',
      tag: 'Requires W4 Floors 107–120',
      url: 'https://shminer.miraheze.org/wiki/Fishing#Tributes',
    });

    recs.push({
      blocked: true,
      blockerLabel: 'World 4 + Obelisk 70',
      priority: 'blocked',
      cat: 'Gated by World 4 & OB70 • Arcanist, Minotaur & Rhino',
      title: 'Unlock Arcanist Menu, Minotaur Suit, Spells & Rhino Pet',
      img: UI.btnArcanist,
      prereqs: [
        { label: 'Unlock World 4 Monument', met: false },
        { label: 'Defeat Obelisk 70', met: ob >= 70 },
        { label: '340 Pet Lvls (DC13 or WQ19)', met: totalPetLvls >= 340 },
      ],
      blockerWhy: 'Rhino Pet requires 340 total pet levels (needs +5 Dwarf Cap from W4 DC13 or +5 Butterfly Cap from W4 WQ19) and levels up via Arcanist Essence Blocks (locked until OB70).',
      why: 'Opens the endgame Arcanist loop (Essence, Altars, Runes, Spells, Wizards) and Minotaur Drone.',
      how: '<strong>Unblock Sequence:</strong> Unlock W4 → Clear WQ1–19 & W4 Statues 1–6 → Infernal Bear/Drone Cards → Beat OB70.',
      tag: 'Requires W4 + OB70',
      url: 'https://shminer.miraheze.org/wiki/Arcanist',
    });

    return recs;
  }

  // =========================================================================
  // WORLD 4 & OB70+ ARCANIST ENDGAME
  // =========================================================================
  const wq = s?.world_4_quest_progress || 0;
  const nextWq = W4_QUESTS[wq];
  const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 1).length;

  if (ob < 66) {
    recs.unshift({
      blocked: false,
      priority: 'now-critical',
      cat: 'Unblocked in World 4 • Obelisk 66 & Ascension',
      title: 'Buy Early W4 Damage Upgrades → Defeat Obelisk 66 & Ascend Archaeology',
      img: UI.ascension,
      loadoutId: 'w4home',
      droneFloor: 'W4 F103–115',
      drones: P.w4home,
      prereqs: [
        { label: 'World 4 Unlocked', met: true },
        { label: `Obelisk 66 (OB${ob}/66)`, met: false },
      ],
      why: 'With World 4 unlocked, early W4 Chronite/Carpetite Pickaxe Upgrades and W4 Workshop (+5.2x Pickaxe/Bomb) pierce OB66 and unlock Archaeology Ascension 1 & 2.',
      how: '<strong>Strategy:</strong> Prestige for early W4 Pickaxe Upgrades + W4 Workshop, ensure Hamburger is active, defeat OB66, and begin Ascension 1.',
      tag: 'Unblocked in W4',
      url: 'https://shminer.miraheze.org/wiki/Archaeology#Ascension',
    });
  }

  if (droneCount < 5) {
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'Unblocked in World 4 • 5th Mining Drone',
      title: 'Complete Dock 10 T1 + Dock 11 T1 & T2 → Unlock 5th Mining Drone',
      img: DOCKS[10].legImg,
      loadoutId: 'w4home',
      droneFloor: 'W4 F115–116',
      drones: P.w4home,
      prereqs: [
        { label: 'World 4 Unlocked', met: true },
        { label: 'Reach Arabian Floors 115–120', met: (s?.vein_researched_array || 0) >= 19 },
        { label: `5th Drone (${droneCount}/5)`, met: false },
      ],
      why: 'Unlocks Notice Cap +5, All Drone Caps +5, Radiant Star Chance +2%, and your 5th simultaneous Mining Drone.',
      how: '<strong>Strategy:</strong> Research Wonderland, Pirate, and Arabian Veins (Floors 103–120), craft Teatimium/Anchorium/Djinnium/Turbanite Bars, and finish Cheese T1 → Basker T1 → Basker T2.',
      tag: '5th Mining Drone',
      url: 'https://shminer.miraheze.org/wiki/Fishing#Tributes',
    });
  }

  if (w4Built < 9) {
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'Unblocked in World 4 • Construct Statues',
      title: `Construct World 4 Statues (${w4Built}/9 Built)`,
      img: UI.statueIcon,
      loadoutId: 'w4home',
      droneFloor: 'W4 F115',
      drones: P.w4home,
      prereqs: [
        { label: 'World 4 Unlocked', met: true },
        { label: `W4 Statues (${w4Built}/9)`, met: false },
      ],
      why: 'World 4 Statues provide Pickaxe/Bomb Damage, Vein Income, Game Speed, and Radiant Star multipliers needed to push OB70+.',
      how: '<strong>Strategy:</strong> Farm W4 veins with Chain + Veinseeker + Void + Prism on Floor 115 and build W4 Statues 1–6 before pushing OB70.',
      tag: `W4 Statues ${w4Built}/9`,
      url: 'https://shminer.miraheze.org/wiki/Construct#Statues',
    });
  }

  if (nextWq) {
    recs.unshift({
      blocked: false,
      priority: 'now-critical',
      cat: `Unblocked • World 4 Quest #${nextWq.q}/30`,
      title: `Complete WQ${nextWq.q}: ${nextWq.task}`,
      img: nextWq.img || UI.w4Monument,
      loadoutId: 'w4home',
      droneFloor: 'W4 F115',
      drones: P.w4home,
      prereqs: [
        { label: 'World 4 Unlocked', met: true },
        { label: `WQ ${wq}/30`, met: false },
      ],
      why: `Advances World 4 progression and grants: <strong>${nextWq.reward}</strong>.`,
      how: '<strong>Strategy:</strong> Farm W4 ores/veins on Floor 115 (or 121+ once one-shotting) with Chain + Veinseeker + Void + Prism; drop back to W3 when farming pure Gems.',
      tag: `WQ ${wq}/30`,
      url: 'https://shminer.miraheze.org/wiki/Floors#World_Quests',
    });
  }

  if (ob >= 70 && ob < 75) {
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'Unblocked • OB70+ Arcanist & Endgame',
      title: `Scale Arcanist Spells, Minotaur Suit & Rhino Pet → Push OB${ob + 1}–75`,
      img: UI.btnArcanist,
      loadoutId: 'w4home',
      droneFloor: 'W4 F121–132',
      drones: P.w4home,
      prereqs: [
        { label: 'OB70 Arcanist Unlocked', met: true },
        { label: `Rhino Pet (${(s?.pet_array?.[15] || 0)}/25)`, met: (s?.pet_array?.[15] || 0) >= 1 },
        { label: `OB75 Max (OB${ob}/75)`, met: false },
      ],
      why: 'Arcanist Essence Blocks level Rhino Pet, Minotaur Suit adds +450% Pickaxe/Bomb Damage & +All Portal Multi, and OB73 unlocks Rainbow Road Spell.',
      how: '<strong>Strategy:</strong> Farm Enchanted & Candyland Zones (Floors 121–132) once one-shotting, gild W4 Statues, and clear Divine Challenges 16–25.',
      tag: `Endgame • OB${ob}/75`,
      url: 'https://shminer.miraheze.org/wiki/Arcanist',
    });
  }

  if (ob < 70) {
    recs.push({
      blocked: true,
      blockerLabel: 'Obelisk 70',
      priority: 'blocked',
      cat: 'Gated by Obelisk 70 • Arcanist, Minotaur & Rhino',
      title: 'Unlock Arcanist Menu, Spells, Minotaur Suit & Essence Blocks',
      img: UI.btnArcanist,
      prereqs: [
        { label: 'World 4 Unlocked', met: true },
        { label: `W4 Statues 1–6 (${w4Built}/6)`, met: w4Built >= 6 },
        { label: `Defeat Obelisk 70 (OB${ob}/70)`, met: false },
      ],
      blockerWhy: `You are at OB${ob}/70. Arcanist, Minotaur Suit, Portal Schmortal, and Rhino Pet leveling (requires Essence Blocks) unlock at Obelisk 70.`,
      why: 'Opens the endgame Arcanist loop (Essence, Altars, Runes, Spells, Wizards) and Minotaur Drone.',
      how: '<strong>Unblock Sequence:</strong> Clear WQ1–19 → Build W4 Statues 1–6 → Infernal Bear & Drone Cards → Beat OB70.',
      tag: 'Requires OB70',
      url: 'https://shminer.miraheze.org/wiki/Arcanist',
    });
  }

  return recs;
}

function hasSkill(skArr, idx) {
  return (skArr?.[idx] || 0) >= 1;
}
