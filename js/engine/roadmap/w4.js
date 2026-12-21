import { UI, BOMBS_AND_BUFFS as BB } from '../../data/ui-sprites.js';
import { STATUE_DEFS } from '../../data/construct.js';
import { DRONES } from '../../data/drones.js';
import { PETS } from '../../data/pets.js';
import { DOCKS } from '../../data/fishing.js';
import { SKILLS } from '../../data/skills.js';
import { DIVINE_CHALLENGES, W4_QUESTS } from '../../data/challenges.js';
import { fmt } from '../format.js';
import { getObeliskStats } from '../combat-sim.js';
import { getW4QuestTip, getW4SpeedPenalty } from '../progression-guide.js';

function hasSkill(skArr, id) {
  return (skArr?.[id] || 0) >= 1;
}

export function buildWorld4Roadmap(ctx) {
  const { s, ob, worlds, droneCount, bh, skArr, trib, legCards, regFishCards, butterflyLvl, totalPetLvls, dinoQuest, idols, infLegs, P } = ctx;
  const recs = [];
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
    const wqTip = getW4QuestTip(nextWq.q, s);
    const penalty = getW4SpeedPenalty(wq);
    const recFloor = wq < 5 ? 'W4 F103–108 (Wonderland)' : (wq < 16 ? 'W4 F115 (Eridanus Locked)' : 'W4 F115 / F121+');
    recs.unshift({
      blocked: false,
      priority: 'now-critical',
      cat: `Unblocked • World 4 Quest #${nextWq.q}/30 (-${penalty}% Speed)`,
      title: `Complete WQ${nextWq.q}: ${nextWq.task}`,
      img: nextWq.img || UI.w4Monument,
      loadoutId: 'w4home',
      droneFloor: recFloor,
      drones: P.w4home,
      prereqs: [
        { label: 'World 4 Unlocked', met: true },
        { label: `WQ ${wq}/30 (-${penalty}% Speed)`, met: false },
      ],
      why: `Advances World 4 progression and grants: <strong>${nextWq.reward}</strong>.`,
      how: `<strong>Wiki Strategy:</strong> ${wqTip}`,
      tag: `WQ ${wq}/30`,
      url: 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide#The_World_Quests,_part_1',
    });
  }

  if ((s?.prism_fuel_grade || 0) < 20 && wq < 14) {
    recs.push({
      blocked: false,
      priority: 'now-high',
      cat: 'World 4 Prep • Prism Drone Grade',
      title: `Level Prism Drone Grade in W3 (Grade ${s?.prism_fuel_grade || 0} → 20+)`,
      img: DRONES[9]?.img || UI.btnDrones,
      loadoutId: 'w3gems',
      droneFloor: 'W3 Full Speed Floor',
      drones: P.gems,
      prereqs: [
        { label: 'Prism Drone Unlocked', met: true },
        { label: `Prism Grade ${s?.prism_fuel_grade || 0}/20+`, met: false },
      ],
      why: 'Wiki advises leveling Prism near max grade before heavy W4 ore grinding — W3 drone XP/shards are faster until W4 speed debuff hits -40% (WQ12).',
      how: '<strong>Strategy:</strong> Drop back to a full-speed W3 floor when farming Gems/Stars/Frogs and keep Prism fueled alongside your farming drones.',
      tag: `Prism Grd ${s?.prism_fuel_grade || 0}`,
      url: 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide#General_Early_Advice',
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
