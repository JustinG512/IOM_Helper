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

export function buildWorld1Roadmap(ctx) {
  const { s, ob, worlds, droneCount, bh, skArr, trib, legCards, regFishCards, butterflyLvl, totalPetLvls, dinoQuest, idols, infLegs, P } = ctx;
  const recs = [];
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
