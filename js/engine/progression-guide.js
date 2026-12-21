// Wiki Progression Guide Stage Advisor & Obelisk Pierce Breakdown
// Aligns live EXPORTSTATS with https://shminer.miraheze.org/wiki/Guides/Progression_Guide
import { getWorldsUnlocked, getDroneSlotCount, fmt } from './format.js';
import { W4_QUESTS } from '../data/challenges.js';
import { WORKSHOP_UPGRADES } from '../data/workshop.js';

const WIKI_GUIDE_BASE = 'https://shminer.miraheze.org/wiki/Guides/Progression_Guide';

export function getW4SpeedPenalty(wq) {
  let p = 80;
  if (wq >= 1) p -= 10;
  if (wq >= 4) p -= 10;
  if (wq >= 7) p -= 10;
  if (wq >= 12) p -= 10;
  if (wq >= 15) p -= 10;
  if (wq >= 23) p -= 10;
  return p;
}

export function getW4QuestTip(qNum, s) {
  const prismGrd = s?.prism_fuel_grade || 0;
  const prismWarn = prismGrd < 20
    ? ` Your Prism Drone is Grade ${prismGrd} — Wiki recommends leveling Prism in W3 before heavy W4 ore grinding.`
    : '';
  const tips = {
    1: 'Quick win: reach Floor 104 and Prestige to immediately drop the W4 speed debuff from -80% to -70%.',
    2: 'Farm Wonderland Veins (F103–108) once Neon veins are covered. Prepares the way for WQ5 (Eridanus).' + prismWarn,
    3: 'Catch a Golden Lootfrog — fastest in World 3 (full game speed) with Frogger fueled.',
    4: 'Farm Pishalvite Bars on Wonderland floors with Chain + Veinseeker + Void + Prism. Buying 2x Wonderland Veins helps; gilding Wonderland Vein card is not required.' + prismWarn,
    5: 'Unlock Eridanus Star in Stargazing, then move to Floor 115 and wish-lock Eridanus to Floor 115.',
    6: 'Build your 1st World 4 Statue while farming Floor 115 (Chain + Veinseeker + Void + Prism).',
    7: 'Gild Eridanus Star Card on Floor 115 — drops W4 speed debuff to -50%!',
    8: 'Build your 2nd W4 Statue. Drop back to W3 for Gems if needed to gild Wonderland ore cards (also finishes WQ9).',
    9: 'Gild all Wonderland Ore Cards (farm Gems in W3, not W4).',
    10: 'Research Pirate Veins ASAP (Floors 109–114) — essential for Statues 3–6.',
    11: 'Level Butterfly Pet to Lv 5 — farm Frogs & Gems in W3 (Bear + Elixir + Frogger), not W4.',
    12: 'Prestige on Floor 112+ to cut W4 speed debuff to -40%. If close to finishing DC10, wait before prestiging.',
    13: 'Reach Prism Drone Grade 10 (fastest to level drone grades in W3 until speed debuff is -40%).',
    14: 'The First True W4 Wall (4th Statue): Polychrome ore/bar cards below Simbadium, buy 2x Pirate Veins, and pair with DC13 (12.5k Radiant Eridanus Stars).',
    15: 'Reach Butterfly Lv 10 in W3 — drops W4 speed debuff to -30%!',
    16: 'Research Arabian Veins (F115–120). After Arabian, Floor 121 beats 115 once one-shotting; F127 is best for pure Arabian Veins (avoid F118 for ores).',
    17: 'Prestige on Floor 120 (time around Statue / Tribute progress).',
    18: 'Catch a Big Lootfrog — keep Butterfly Quest active in W3; save Frogspawn for DC15 (Golden Big Frog).',
    19: 'Build 6th W4 Statue (all mats farmable on F115 once ores/bars are Polychromed) → +5 Butterfly Pet Cap.',
    20: 'Polychrome Eridanus Card → unlocks Golden Cosmic Candy! Save Cosmic Candy until this is done for DC14.',
  };
  return tips[qNum] || 'Farm Floor 115 (or Floor 121+ once one-shotting) with Chain + Veinseeker + Void + Prism; drop to W3 whenever Gem-limited.';
}

export function detectProgressionStage(s) {
  const ob = s?.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const drones = getDroneSlotCount(s);
  const wq = s?.world_4_quest_progress || 0;
  const bh = s?.black_hole_level || 0;
  const prismGrd = s?.prism_fuel_grade || 0;
  const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 1).length;

  // World 1
  if (worlds === 1 && ob < 10) {
    return {
      id: 'w1_early',
      world: 1,
      badge: 'World 1 • Early (OB 0–9)',
      title: 'Prestige Loops, Workshop & Bomb Capacity',
      summary: 'Focus on rapid prestiges whenever progress stalls, unlocking Workshop upgrades, and building your Cherry + Battery Bomb capacity loop.',
      focusNow: [
        'Unlock Workshop upgrades & early Bombs (Cherry → Battery loop).',
        'Prestige as soon as floor pushing slows — don\'t wait for level cap.',
        'Save Gems for high-value early Skill Tree nodes instead of minor boosts.',
      ],
      avoidOrWatch: [
        'Avoid spending Gems on temporary buffs or weak store upgrades early.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Obelisk_0_to_Obelisk_9`,
    };
  }
  if (worlds === 1 && ob < 19) {
    return {
      id: 'w1_mid',
      world: 1,
      badge: 'World 1 • Mid (OB 10–18)',
      title: 'Challenges, Cards, Pets & Stonks Skill',
      summary: 'Unlock Challenges (OB10), Contracts (OB12), Cards (OB15), Pets (OB17), and Drone Fueling (OB18) while pushing toward the OB19 Construct wall.',
      focusNow: [
        'Grab Free? That\'s A Great Price! and Stonks in the Skill Tree.',
        'Keep Pets leveling passively and run Contracts every prestige.',
        'Prepare for OB18 Drone Fueling and OB19 Construct.',
      ],
      avoidOrWatch: [
        'Don\'t neglect Challenges — their permanent multipliers carry you into W2.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Obelisk_10_to_Obelisk_19`,
    };
  }
  if (worlds === 1) {
    return {
      id: 'w1_construct',
      world: 1,
      badge: 'World 1 • OB19+ Construct Wall',
      title: 'Fill Out Statues, Veins & Cards Before World 2',
      summary: 'OB19 Construct is the first real slowdown. Build W1 Statues, research W1 Veins, and strengthen your multipliers before rushing the World 2 Monument.',
      focusNow: [
        'Build World 1 Statues and farm Veins with Veinmorpher Bomb.',
        'Push OB23+ Pickaxe & Bomb multipliers so W2 floors (15x clear req) don\'t stall you.',
        'Build the World 2 Monument once you comfortably clear Floor 36–42.',
      ],
      avoidOrWatch: [
        'Jumping into W2 under-statted forces you right back to W1 to farm.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Construct_(World_1)`,
    };
  }

  // World 2
  if (worlds === 2 && ob < 37) {
    return {
      id: 'w2_early',
      world: 2,
      badge: 'World 2 • Statues, Stargazing & Arch',
      title: 'Gilded Statues, Constellations & Archaeology',
      summary: 'World 2 opens Stargazing, Archaeology Idols, and Gilded Statues. Balance star farming (Taurus/Gemini), Idol levels, and 3rd Drone unlock (Skill Tree).',
      focusNow: [
        'Unlock 3rd Drone slot (Three\'s A Crowd @ OB26) and Polychrome Cards.',
        'Level Stargazing constellations and start Archaeology Idols.',
        'Gild World 1/2 Statues and push toward OB37 Fishing.',
      ],
      avoidOrWatch: [
        'Keep Fuel Generator upgrading steadily so fueled drones stay active.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Construct_(World_2),_Gilded_Statues`,
    };
  }
  if (worlds === 2) {
    return {
      id: 'w2_fishing',
      world: 2,
      badge: 'World 2 • OB37+ Fishing & W3 Monument',
      title: 'Fishing Docks, Plat W1 Statues & World 3 Prep',
      summary: 'OB37 unlocks Fishing and Mythic Chests. Push early Docks (Guppy Poly + Poseidon Idol), Platinum W1 Statues, and gather mats for the World 3 Monument.',
      focusNow: [
        'Push Fishing Docks 1–6 and Polychrome Guppy for Poseidon Idol.',
        'Platinum W1 Statues and max key W2 Archaeology Idols.',
        'Build the World 3 Monument once W2/Fishing foundations are solid.',
      ],
      avoidOrWatch: [
        'Don\'t ignore Fishing — Tier 1/2 Tributes gate your 4th Drone in World 3.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Fishing_(World_2)`,
    };
  }

  // World 3
  if (worlds === 3 && drones < 4) {
    return {
      id: 'w3_early',
      world: 3,
      badge: 'World 3 • Road to 4th Drone (D6T2)',
      title: 'T1 Legendaries, Tier 2 Docks & Cthulhu Tribute 2',
      summary: 'Early World 3 revolves around the Lootbug trade, Gilded/Plat Statues, Tier 2 Docks, and unlocking your 4th Mining Drone via Dock 6 Tribute 2 (Cthulhu).',
      focusNow: [
        'Catch & Gild D1/D2/D4 Legendaries → push to Tier 2 Docks & Cthulhu (D6).',
        'Complete D6 Tribute 2 to unlock your 4th simultaneous Mining Drone.',
        'Invest 1.4m–2m Gems into Fishing Enhancements and push Fuel Generator to Lv 24–28.',
      ],
      avoidOrWatch: [
        'Don\'t rush World 4 Monument early — W4 starts with a brutal -80% speed debuff.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#The_4th_Drone`,
    };
  }
  if (worlds === 3) {
    return {
      id: 'w3_late',
      world: 3,
      badge: `World 3 • Late (OB${ob}, BH${bh})`,
      title: 'OB62–66 Armor Wall, Infernal Cards, Gen 30 & W4 Prep',
      summary: 'Push through the OB62–66 Armor Wall, finish D7/D8 Tributes (Infernal Ores/Bars/Fish), unlock Butterfly + Skin (Infernal Pets), and prep Fuel Gen 30 + Prism Grade before World 4.',
      focusNow: [
        'Finish D7T2 (Golden Gem Bomb), D8T1/T2 (Infernal Ores/Bars & Fish), and BH 12–13.',
        'Unlock Butterfly Pet + Skin (Infernal Pets) and push Fuel Generator to Lv 30 (1.23m Gems total from Lv 22).',
        'Level Prism Drone near max grade in W3 before entering World 4.',
      ],
      avoidOrWatch: [
        'Check the W4 Prep checklist before rushing World 4 — farming Gems & Stars is much faster in W3.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Obelisks_62_to_66,_the_armor_wall`,
    };
  }

  // World 4
  const penalty = getW4SpeedPenalty(wq);
  if (wq < 5) {
    return {
      id: 'w4_early',
      world: 4,
      badge: `World 4 • Early (WQ ${wq}/30 • -${penalty}% Speed)`,
      title: 'Beat the Early Speed Debuff → Wonderland Veins & Eridanus',
      summary: `Your W4 speed debuff is currently -${penalty}%. Focus on WQ1–WQ5 (Wonderland Veins, 25oc Pishalvite Bars, Eridanus Star) to reach Floor 115 and cut the debuff down to -50%.`,
      focusNow: [
        `Next Quest (WQ${wq + 1}): ${W4_QUESTS[wq]?.task || 'Push W4 Quests'} → ${W4_QUESTS[wq]?.reward || ''}`,
        'W4 Ore/Vein Loadout: Chain + Veinseeker + Void + Prism (switch to Floor 115 & wish-lock Eridanus after WQ5).',
        'Tribute Order: Melting Gibbous "Cheese" T1 → Blackened Basker T1 → Basker T2 (5th Drone + Hades Idol).',
      ],
      avoidOrWatch: [
        'Never farm Gems, Frogs, Stars, or Fishing on W4 while speed debuff is heavy — drop back to W3 for speed!',
        ...(prismGrd < 20 ? [`Prism Drone is Grade ${prismGrd} — Wiki advises leveling Prism near max in W3 before heavy W4 ore grinding.`] : []),
        'After Archaeology Ascension, stop buying Arch seconds from Lootbugs until you reach ~Floor 100 again.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#The_World_Quests,_part_1`,
    };
  }
  if (wq < 14) {
    return {
      id: 'w4_mid',
      world: 4,
      badge: `World 4 • Mid (WQ ${wq}/30 • -${penalty}% Speed)`,
      title: 'Floor 115 Grind, First Statues & Cutting Speed to -40%',
      summary: `W4 speed debuff is -${penalty}% (${w4Built}/9 W4 Statues built). Grind Floor 115 (Eridanus wish-locked) with Chain + Veinseeker + Void + Prism through WQ13.`,
      focusNow: [
        `Next Quest (WQ${wq + 1}): ${W4_QUESTS[wq]?.task || ''} → ${W4_QUESTS[wq]?.reward || ''}`,
        'Build W4 Statues 1–2, gild Eridanus (WQ7 → -50% speed), and unlock Pirate Veins ASAP (WQ10).',
        'Tribute Order: Cheese T1 → Basker T1 → Basker T2 (5th Drone + Hades Idol for Infernal Arch Cards).',
      ],
      avoidOrWatch: [
        'Drop back to W3 whenever you need Gems, Butterfly levels (WQ11), or Fishing progress.',
        'WQ12 requires a Prestige — wait if you are close to finishing DC10 or a Statue/Tribute.',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#The_World_Quests,_part_1`,
    };
  }
  if (wq < 16) {
    return {
      id: 'w4_wall_wq14',
      world: 4,
      badge: `World 4 • First Wall (WQ ${wq}/30 • -${penalty}% Speed)`,
      title: 'The First Wall: WQ14 (4th Statue) & DC13',
      summary: 'WQ14 is the first true World 4 wall. Push Gilded → Polychrome cards below Simbadium, buy 2x Pirate Veins, and pair this grind with DC13 (12.5k Radiant Eridanus Stars).',
      focusNow: [
        'Polychrome W4 ore/bar cards below Simbadium to hit hundreds of nonillion bars for Statue #4.',
        'Upgrade to 2x Pirate Veins (helps hugely with Statues 5 & 6).',
        'Stack Radiant Chance (Super Star upgrade + Infernal Starfish Card) to bank DC13 progress.',
      ],
      avoidOrWatch: [
        'Don\'t push past Floor 120 before OB70 (except F127 if hunting the Cookie Clicker Misc Card).',
        'Save Frogspawn for DC15 (Golden Big Frog, ~1/2000 chance).',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#The_first_wall:_WQ14_and_DC13`,
    };
  }
  if (ob < 70) {
    return {
      id: 'w4_arcanist_prep',
      world: 4,
      badge: `World 4 • Arcanist Prep (OB${ob}/70 • WQ ${wq}/30)`,
      title: 'Arabian Veins, Statues 5–6 & Preparing for OB70 Arcanist',
      summary: 'Farm Arabian Veins (F121 once one-shotting, or F127 for pure veins), finish Statues 5–6 (WQ19), get Infernal Bear Drone Card, and push BH18 for OB70.',
      focusNow: [
        'Infernal Bear Drone Card is a must for OB70 (ideally infernalize all Drone cards to boost it).',
        'Push Black Hole 18 (unlocks Hyperion Arch Idol; BH19 is first Arcanist upgrade).',
        'Save Cosmic Candy until WQ20 (Poly Eridanus → Golden Cosmic Candy) for the DC14 grind.',
      ],
      avoidOrWatch: [
        'Avoid Floor 118 for Ore grinding (its 30% Golden Floor cap kills ore yields).',
        'Expect "lumpy returns" — wait for Rainbow Void Portal + Prismatic + Golden Ore jackpots (or use offline time).',
      ],
      wikiUrl: `${WIKI_GUIDE_BASE}#Preparing_for_Arcanist`,
    };
  }
  return {
    id: 'w4_endgame',
    world: 4,
    badge: `World 4 • Endgame (OB${ob}/75 • WQ ${wq}/30)`,
    title: 'OB70+ Arcanist, Rhino Pet, DC14 & OB75 Push',
    summary: 'Arcanist is unlocked! Scale Essence Blocks & Spells, level Rhino Pet, finish W4 Statues 7–9 & Gilded W4 Statues, and plan your DC14 (5 Ultra Stonks) run.',
    focusNow: [
      'For DC14: level Eridanus to 14–17/22, get Poly/Infernal Blackened Basker, then leave W4 for full-speed Freebies!',
      'Farm Enchanted & Candyland (F121–132) once one-shotting and push OB73 Rainbow Road Spell.',
      'Push Archaeology Ascension 2 Idols (Hermes, Theseus, Mnemosyne, Themis, Prometheus, Sisyphus).',
    ],
    avoidOrWatch: [
      'DC14 averages 60–70 days of active Freebies — never farm DC14 on a speed-debuffed W4 floor.',
    ],
    wikiUrl: `${WIKI_GUIDE_BASE}#DC14`,
  };
}

// Computes exact damage gap and top concrete upgrades to pierce the Next Obelisk
export function computeObeliskPierceBreakdown(s, sim, activeBuffs = {}) {
  if (!sim || !sim.boss || sim.realisticNow) return null;
  const ob = sim.ob || 0;
  const worlds = sim.worlds || 1;
  const needArmorMult = sim.buffedBaseDmg > 0 ? sim.boss.effArmor / sim.buffedBaseDmg : 0;
  const needKillMult = sim.dmgPerAttempt > 0 ? sim.boss.baseHp / sim.dmgPerAttempt : 0;
  const bottleneck = !sim.canPierce ? 'armor' : 'dps';
  const gapMult = bottleneck === 'armor' ? needArmorMult : needKillMult;

  const levers = [];
  const wsArr = s?.workshop_array || [];
  const skArr = s?.skill_tree_nodes_array || [];
  const cArr = s?.contracts_array || [];
  const cCap = s?.contract_cap_increase || 0;

  if (worlds >= 4 && (wsArr[26] || 0) < 20) {
    levers.push({
      name: `W4 Workshop: Pickaxe & Bomb Damage (Lv ${wsArr[26] || 0})`,
      gain: '+10% / level (stacks up to ~5.2x)',
      tab: 'workshop',
    });
  }

  if (worlds >= 4) {
    const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 1).length;
    if (w4Built < 9) {
      levers.push({
        name: `Build World 4 Statues (${w4Built}/9 built)`,
        gain: 'Major Pickaxe Dmg, Crit & Game Speed multipliers',
        tab: 'construct',
      });
    }
  } else if (worlds >= 2) {
    const platCount = [0,1,2,3,4,5,6,7,8].reduce((a, i) => a + ((s?.[`statue_${i}_set1`] || 0) >= 3 ? 1 : 0) + ((s?.[`statue_${i}_set2`] || 0) >= 3 ? 1 : 0), 0);
    if (platCount < 18) {
      levers.push({
        name: `Platinum W1/W2 Statues (${platCount}/18)`,
        gain: 'Craftsmanship & Combat Platinum damage multipliers',
        tab: 'construct',
      });
    }
  }

  if (ob >= 45 && (cArr[23] || 0) < (5 + cCap)) {
    levers.push({
      name: `Contract: Pickaxe & Bomb Damage (${cArr[23] || 0}/${5 + cCap})`,
      gain: '1.08x multiplicative per level',
      tab: 'contracts',
    });
  }
  if (ob >= 12 && (cArr[0] || 0) < (1 + cCap)) {
    levers.push({
      name: `Contract: Pickaxe Dmg / Contract (${cArr[0] || 0}/${1 + cCap})`,
      gain: '+1% per contract completed this prestige',
      tab: 'contracts',
    });
  }

  if (ob >= 64 && (skArr[60] || 0) < 1) {
    levers.push({
      name: 'Skill Tree: Idle Obelisk Mincer',
      gain: '+1.5x Pickaxe Damage + Contract & Workshop Caps',
      tab: 'skills',
    });
  }

  if (!activeBuffs?.hamburger && worlds >= 3 && sim.hamBaseFactor > 1) {
    levers.push({
      name: 'Enable Hamburger Buff',
      gain: `${sim.hamBaseFactor.toFixed(2)}x Pickaxe Damage immediately`,
      tab: null,
    });
  }

  if (ob >= 66) {
    levers.push({
      name: 'Infernal Bear Drone Card & Drone Infernals',
      gain: 'Wiki must-have for OB70+ (boosted by all Infernal Drone cards)',
      tab: 'checklists',
    });
  }

  return {
    bottleneck,
    gapMult,
    gapLabel: gapMult > 1 ? `${gapMult < 10 ? gapMult.toFixed(2) : fmt(gapMult, 1)}x more ${bottleneck === 'armor' ? 'Pickaxe Dmg to pierce armor' : 'DPS to kill in time'}` : 'Close — stack buffs & crit RNG',
    levers: levers.slice(0, 4),
  };
}
