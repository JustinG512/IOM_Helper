import { UI, BOMBS_AND_BUFFS as BB } from '../../data/ui-sprites.js';
import { STATUE_DEFS } from '../../data/construct.js';
import { DRONES } from '../../data/drones.js';
import { PETS } from '../../data/pets.js';
import { DOCKS } from '../../data/fishing.js';
import { SKILLS } from '../../data/skills.js';
import { DIVINE_CHALLENGES, W4_QUESTS } from '../../data/challenges.js';
import { fmt } from '../format.js';
import { getObeliskStats } from '../combat-sim.js';

function hasSkill(skArr, id) {
  return (skArr?.[id] || 0) >= 1;
}

export function buildWorld2Roadmap(ctx) {
  const { s, ob, worlds, droneCount, bh, skArr, trib, legCards, regFishCards, butterflyLvl, totalPetLvls, dinoQuest, idols, infLegs, P } = ctx;
  const recs = [];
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
