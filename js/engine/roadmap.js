// Universal OB1–75 & 0–5 Drone Blocker-Aware Roadmap Coordinator
import { arrSum, getWorldsUnlocked, getDroneSlotCount } from './format.js';
import { solveDroneLoadouts } from './drone-solver.js';
import { buildWorld1Roadmap } from './roadmap/w1.js';
import { buildWorld2Roadmap } from './roadmap/w2.js';
import { buildWorld3Roadmap } from './roadmap/w3.js';
import { buildWorld4Roadmap } from './roadmap/w4.js';

export function buildRoadmapCards(s, playMode = 'online') {
  const worlds = getWorldsUnlocked(s);
  const legCards = s?.fishing_legendary_card_levels_array || [];
  const ctx = {
    s,
    ob: s?.obelisk_level || 0,
    worlds,
    droneCount: getDroneSlotCount(s),
    bh: s?.black_hole_level || 0,
    skArr: s?.skill_tree_nodes_array || [],
    trib: s?.fishing_legendary_tribute_levels_array || [],
    legCards,
    regFishCards: s?.fishing_regular_card_array || [],
    butterflyLvl: s?.pet_array?.[14] || 0,
    totalPetLvls: arrSum(s?.pet_array),
    dinoQuest: s?.pet_quest_array?.[11] || 0,
    idols: s?.idols_array || [],
    infLegs: legCards.filter(x => x >= 4).length,
    P: solveDroneLoadouts(s, playMode).presets,
  };

  if (worlds === 1) return buildWorld1Roadmap(ctx);
  if (worlds === 2) return buildWorld2Roadmap(ctx);
  if (worlds === 3) return buildWorld3Roadmap(ctx);
  return buildWorld4Roadmap(ctx);
}
