// Universal 6-Era Progression & World Monument Gate Sequence (OB1–75, Worlds 1–4)
import { UI } from '../data/ui-sprites.js';
import { VEINS, STATUE_DEFS } from '../data/construct.js';
import { STARS } from '../data/stargazing.js';
import { DRONES } from '../data/drones.js';
import { PETS } from '../data/pets.js';
import { DOCKS } from '../data/fishing.js';
import { getWorldsUnlocked, getDroneSlotCount } from './format.js';

export function buildGateSequence(s) {
  const worlds = getWorldsUnlocked(s);
  const ob = s?.obelisk_level || 0;
  const bh = s?.black_hole_level || 0;
  const droneCount = getDroneSlotCount(s);
  const skArr = s?.skill_tree_nodes_array || [];
  const trib = s?.fishing_legendary_tribute_levels_array || [];
  const legCards = s?.fishing_legendary_card_levels_array || [];
  const infLegs = legCards.filter(x => x >= 4).length;

  const w1Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 1).length;
  const w1Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 3).length;
  const w3Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set2`] || 0) >= 3).length;
  const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 1).length;
  const w4Gilded = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 2).length;
  const regChal = (s?.challenge_upgrades_array || []).slice(0, 18).reduce((a, b) => a + b, 0);
  const extChal = (s?.challenge_upgrades_array || []).slice(18, 27).reduce((a, b) => a + b, 0);

  // ERA 1 & 2: WORLD 1
  if (worlds === 1) {
    const guzzlerDone = (skArr[31] || 0) >= 1 && (s?.coal_generation_seconds || 90) <= 45;
    return {
      era: ob < 19 ? 'w1_early' : 'w1_gate',
      title: ob < 19 ? 'Early World 1 → Obelisk 19 Construct Sequence' : 'World 1 → World 2 Gate Sequence',
      subtitle: ob < 19
        ? 'Unlock your early Drone Suits, Workshop Bombs, Pets (OB17), and Drone Fuel (OB18) on the way to Obelisk 19 Construct.'
        : 'Complete your World 1 Statues, Coal Upgrades, and Regular Challenges before spending Veins & Gems on the World 2 Monument.',
      badges: [
        { cls: 'badge-green', text: ob < 19 ? `Stage: Early World 1 (OB${ob})` : 'Stage: Late World 1 Prep' },
        { cls: 'badge-blocker', text: ob < 19 ? 'Next Gate: OB19 Construct' : 'Next Gate: World 2 Monument' },
      ],
      phases: [
        {
          style: 'step-active',
          color: 'var(--emerald)',
          eyebrow: `Phase 1 • Finish in World 1 (${droneCount} ${droneCount === 1 ? 'Drone' : 'Drones'})`,
          heading: ob < 19 ? 'Early World 1 Foundations' : 'Pre-Monument Benchmarks',
          items: [
            { state: droneCount >= 1 ? 'done' : 'todo', html: `Unlock <strong>1st Mining Drone</strong> (OB2) & <strong>2nd Drone</strong> in Store (${droneCount}/2)` },
            { state: ob >= 18 ? 'done' : 'todo', html: `Reach <strong>Obelisk 18</strong> for Drone Fuel & <strong>Obelisk 19</strong> for Construct (OB${ob}/19)` },
            { state: w1Built >= 9 ? 'done' : 'todo', html: `Build all <strong>9 World 1 Statues</strong> (${w1Built}/9 Built)` },
            { state: regChal >= 39 ? 'done' : 'todo', html: `Complete <strong>39+ Regular Challenges</strong> (${regChal}/43 Tiers)` },
            { state: guzzlerDone ? 'done' : 'todo', html: 'Reach <strong>Generator Lv 16</strong> + <strong>Gasoline Guzzler</strong> Skill' },
          ],
        },
        {
          style: 'step-gate',
          color: 'var(--gold)',
          eyebrow: 'Phase 2 • Build World 2 Monument',
          heading: 'Construct → Monuments',
          items: [
            { state: ob >= 19 ? 'done' : 'todo', html: `Defeat <strong>Obelisk 19+</strong> (Current: OB${ob})` },
            { state: 'todo', html: '<strong>2,000 Stone Veins</strong>' },
            { state: 'todo', html: '<strong>2,000 Magma Veins</strong>' },
            { state: 'todo', html: '<strong>2,000 Virtual Veins</strong>' },
            { state: 'todo', html: '<strong>2,000 Gems</strong>' },
          ],
        },
        {
          style: 'step-blocked',
          color: 'var(--crimson)',
          eyebrow: 'Phase 3 • Unlocks in World 2',
          heading: 'Requires World 2 Monument',
          items: [
            { state: 'lock', html: '<strong>Floors 43–72</strong>, W2 Bar Upgrades & W2 Contracts' },
            { state: 'lock', html: '<strong>Gilded & Platinized (OB35)</strong> World 1 Statues' },
            { state: 'lock', html: '<strong>Stargazing (OB23)</strong> + Starburst, Elixir & Void Drones' },
            { state: 'lock', html: '<strong>3rd Mining Drone (OB26)</strong>, <strong>Archaeology (OB30)</strong> & <strong>Fishing (OB37)</strong>' },
          ],
        },
      ],
    };
  }

  // ERA 3: WORLD 2
  if (worlds === 2) {
    const piscesLvl = s?.stars_star_level_array?.[4] || 0;
    const elixirGrd = s?.elixir_fuel_grade || 0;
    return {
      era: 'w2_gate',
      title: 'World 2 → World 3 Gate Sequence',
      subtitle: 'World 3 imposes a -30% Game Speed penalty until Tier 1 Fishing Notice #15. Finish your W1 Platinum Statues, 3rd Drone, Pisces, and Elixir Grades in W2 first.',
      badges: [
        { cls: 'badge-green', text: `Stage: World 2 Prep (${droneCount}/3 W2 Drones)` },
        { cls: 'badge-blocker', text: 'Next Gate: World 3 Monument (OB42)' },
      ],
      phases: [
        {
          style: 'step-active',
          color: 'var(--emerald)',
          eyebrow: `Phase 1 • Finish in World 2 (${(s?.game_speed_multi || 1).toFixed(2)}x Speed)`,
          heading: 'Pre-World 3 Benchmarks',
          items: [
            { state: droneCount >= 3 ? 'done' : 'todo', html: `Unlock <strong>3rd Mining Drone</strong> via OB26 <em>Three's A Crowd</em> (${droneCount}/3)` },
            { state: w1Plats >= 9 ? 'done' : 'todo', html: `<strong>Platinize all 9 World 1 Statues</strong> (${w1Plats}/9 Plat)` },
            { state: piscesLvl >= 4 ? 'done' : 'todo', html: `Max <strong>Pisces Star Lv 4</strong> (${piscesLvl}/4)` },
            { state: elixirGrd >= 20 ? 'done' : 'todo', html: `Level <strong>Elixir Drone Grade 20+</strong> (${elixirGrd}/25) & Generator Lv 20` },
            { state: extChal >= 10 ? 'done' : 'todo', html: `Push <strong>Extreme Challenges</strong> (${extChal}/16 Tiers)` },
          ],
        },
        {
          style: 'step-gate',
          color: 'var(--gold)',
          eyebrow: 'Phase 2 • Build World 3 Monument',
          heading: 'Construct → Monuments',
          items: [
            { state: ob >= 42 ? 'done' : 'todo', html: `Defeat <strong>Obelisk 42+</strong> (Current: OB${ob})` },
            { state: 'todo', html: '<strong>750,000 Valley Veins</strong>' },
            { state: 'todo', html: '<strong>750,000 Jungle Veins</strong>' },
            { state: 'todo', html: '<strong>750,000 Volcano Veins</strong>' },
            { state: 'todo', html: '<strong>7,500 Gems</strong>' },
          ],
        },
        {
          style: 'step-blocked',
          color: 'var(--crimson)',
          eyebrow: 'Phase 3 • Unlocks in World 3',
          heading: 'Requires World 3 Monument',
          items: [
            { state: 'lock', html: '<strong>Floors 73–102</strong> (-30% Speed until T1 Fishing Notice #15)' },
            { state: 'lock', html: '<strong>9 World 3 Statues</strong>, <strong>Black Hole</strong> & <strong>Lootfrogs</strong>' },
            { state: 'lock', html: '<strong>Tier 2 Fishing Docks (6–11)</strong> & <strong>4th Mining Drone</strong> (Cthulhu T2)' },
            { state: 'lock', html: '<strong>Infernal Cards (OB60+)</strong> & <strong>Divine Challenges 1–10</strong>' },
          ],
        },
      ],
    };
  }

  // ERA 4: EARLY / MID WORLD 3 (OB42–63)
  if (worlds === 3 && ob < 64) {
    const w3DebuffRemoved = (s?.fishing_notices_array?.[14] || 0) >= 1;
    const hasMidasEnh = (s?.fishing_notices_array?.[19] || 0) >= 1;
    const hasInfVeinStar = (skArr[53] || 0) >= 1 && (skArr[54] || 0) >= 1;
    return {
      era: 'w3_mid',
      title: 'World 3 Midgame → Obelisk 64 & 4th Drone Sequence',
      subtitle: 'Clear World 3\'s -30% speed penalty, rush Cthulhu Tribute 2 for your 4th Mining Drone, platinize W3 Statues, and push to OB64.',
      badges: [
        { cls: 'badge-green', text: `Stage: Mid World 3 (OB${ob} • ${droneCount}/4 Drones)` },
        { cls: 'badge-blocker', text: 'Next Gate: OB64 & Late W3 Prep' },
      ],
      phases: [
        {
          style: 'step-active',
          color: 'var(--emerald)',
          eyebrow: 'Phase 1 • Core World 3 Unlocks',
          heading: 'Speed, 4th Drone & Statues',
          items: [
            { state: w3DebuffRemoved ? 'done' : 'todo', html: 'Remove <strong>W3 -30% Game Speed</strong> (Tier 1 Fishing Notice #15)' },
            { state: droneCount >= 4 ? 'done' : 'todo', html: `Unlock <strong>4th Mining Drone</strong> via Dock 6 Cthulhu Tribute 2 (${droneCount}/4)` },
            { state: bh >= 1 ? 'done' : 'todo', html: `Unlock <strong>Black Hole & Lootfrogs</strong> (Current: BH Lv ${bh})` },
            { state: w3Plats >= 9 ? 'done' : 'todo', html: `<strong>Platinize all 9 World 3 Statues</strong> (${w3Plats}/9 Plat)` },
            { state: hasMidasEnh ? 'done' : 'todo', html: 'Unlock <strong>Midas Star Enhancement</strong> (Tier 2 Notice #20)' },
            { state: hasInfVeinStar ? 'done' : 'todo', html: 'Reach <strong>OB60</strong> & buy <strong>Flaming Veins + Astral Forge</strong> (Infernal Cards)' },
          ],
        },
        {
          style: 'step-gate',
          color: 'var(--gold)',
          eyebrow: 'Phase 2 • Reach Obelisk 64 & Pre-W4 Prep',
          heading: 'Unlocks Prism Suit & W4 Monument Tab',
          items: [
            { state: ob >= 64 ? 'done' : 'todo', html: `Defeat <strong>Obelisk 64</strong> (Current: OB${ob}/64)` },
            { state: 'todo', html: 'Level <strong>Prism Suit (15) & Grade (20+)</strong> + <strong>Generator Lv 30</strong> in W3' },
            { state: 'todo', html: 'Push <strong>Black Hole Lv 14+</strong>, <strong>Butterfly Lv 5+</strong> & <strong>Laviathan T2</strong>' },
          ],
        },
        {
          style: 'step-blocked',
          color: 'var(--crimson)',
          eyebrow: 'Phase 3 • World 4 & OB66+ Gates',
          heading: 'Requires World 4 Monument',
          items: [
            { state: 'lock', html: '<strong>World 4 Monument</strong> (1.00q Industrial, Warfront, Neon Veins + 1m Gems)' },
            { state: 'lock', html: '<strong>Obelisk 66</strong> Archaeology Ascension 1 & 2' },
            { state: 'lock', html: '<strong>5th Mining Drone</strong> (W4 Dock 11 Blackened Basker T2) & <strong>OB70 Arcanist</strong>' },
          ],
        },
      ],
    };
  }

  // ERA 5: LATE WORLD 3 → WORLD 4 GATE (OB64–65)
  if (worlds === 3) {
    const butterflyLvl = s?.pet_array?.[14] || 0;
    const hasButterflySkin = (s?.pet_skin_set_a_array?.[14] || 0) >= 1;
    const prismLvl = s?.drones_suit_level_array?.[9] || 0;
    const prismGrade = s?.prism_fuel_grade || 0;
    const lavT2 = (trib[7] || 0) >= 3;
    const mincerDone = (skArr[60] || 0) >= 1;
    const dinoQ = s?.pet_quest_array?.[11] || 0;
    const fishPrepDone = lavT2 && infLegs >= 4;
    const prismPrepDone = prismLvl >= 15 && prismGrade >= 20;

    return {
      era: 'w3_gate',
      title: 'World 3 → World 4 Gate Sequence',
      subtitle: 'World 4 starts with a -80% Game Speed modifier, while OB66, Docks 10–11 Tributes, and W4 Statues require World 4 upgrades.',
      badges: [
        { cls: 'badge-green', text: 'Stage: Late World 3 Prep' },
        { cls: 'badge-blocker', text: 'Next Gate: World 4 Monument' },
      ],
      phases: [
        {
          style: 'step-active',
          color: 'var(--emerald)',
          eyebrow: `Phase 1 • Finish in World 3 (${(s?.game_speed_multi || 1).toFixed(2)}x Speed)`,
          heading: 'Pre-Monument Benchmarks',
          items: [
            { state: mincerDone ? 'done' : 'todo', html: 'Buy <strong>Idle Obelisk Mincer</strong> (2,000 SP → 2.5x Pickaxe Dmg + Caps)' },
            { state: butterflyLvl >= 5 ? 'done' : 'todo', html: `Level <strong>Butterfly Pet Lv 5+</strong> (Cur: Lv ${butterflyLvl}${hasButterflySkin ? ' • Skin ✓' : ''})` },
            { state: bh >= 14 ? 'done' : 'todo', html: `Push <strong>Black Hole Lv ${bh} → 14+</strong> (+5% Gleaming Veins; Lv 15 = +40 Scorpio)` },
            { state: fishPrepDone ? 'done' : 'todo', html: `Finish <strong>Dock 8 Laviathan T2</strong> & <strong>${infLegs}/4 Infernal Leg Fish</strong> (+ Dock 9 T1/T2)` },
            { state: prismPrepDone ? 'done' : 'todo', html: `Level <strong>Prism Suit (${prismLvl}/15) & Grade (${prismGrade}/25)</strong> + <strong>Generator Lv 30</strong>` },
            { state: dinoQ >= 10 ? 'done' : 'todo', html: `Push <strong>Dino Pet Quest (${dinoQ}/10)</strong> & cap Asc 0 Idols` },
          ],
        },
        {
          style: 'step-gate',
          color: 'var(--gold)',
          eyebrow: 'Phase 2 • Build World 4 Monument',
          heading: 'Construct → Monuments',
          items: [
            { state: ob >= 64 ? 'done' : 'todo', html: `Defeat <strong>Obelisk 64+</strong> (Current: OB${ob})` },
            { state: 'todo', html: '<strong>1.00q Industrial Veins</strong>' },
            { state: 'todo', html: '<strong>1.00q Warfront Veins</strong>' },
            { state: 'todo', html: '<strong>1.00q Neon Veins</strong>' },
            { state: 'todo', html: '<strong>1,000,000 Gems</strong> (farmed in W3)' },
          ],
        },
        {
          style: 'step-blocked',
          color: 'var(--crimson)',
          eyebrow: 'Phase 3 • Unblocked in World 4',
          heading: 'Requires World 4 Monument',
          items: [
            { state: 'lock', html: '<strong>W4 Damage Upgrades</strong>: Chronite/Carpetite + W4 Workshop (+5.2x Dmg) + W4 Statues' },
            { state: 'lock', html: '<strong>Obelisk 66</strong> → Unlocks <strong>Archaeology Ascension 1 & 2</strong> + Divine Idols' },
            { state: 'lock', html: '<strong>World Quests 1–15</strong> (reduces W4 speed penalty from -80% → -30%)' },
            { state: 'lock', html: '<strong>Dock 10 & 11 Tributes</strong> (Melting Gibbous & Blackened Basker → <strong>5th Mining Drone</strong>)' },
            { state: 'lock', html: '<strong>Eridanus Star (#19)</strong> & <strong>Divine Challenges 11–15</strong>' },
          ],
        },
        {
          style: 'step-blocked',
          color: 'var(--purple)',
          eyebrow: 'Phase 4 • Obelisk 70 & Endgame',
          heading: 'Requires World 4 + Obelisk 70',
          items: [
            { state: 'lock', html: '<strong>Arcanist Menu (OB70)</strong>: Essence Blocks, Runes, Spells & Wizards' },
            { state: 'lock', html: '<strong>Minotaur Drone Suit (OB70)</strong> & <strong>Portal Schmortal / Mess With The Bull</strong>' },
            { state: 'lock', html: '<strong>Rhino Pet (340 Pet Lvls)</strong>: Needs DC13 (+5 Dwarf) or WQ19 (+5 Butterfly)' },
            { state: 'lock', html: '<strong>Enchanted & Candyland Zones</strong> (Floors 121–132, Stars 20–23, DC16–25)' },
          ],
        },
      ],
    };
  }

  // ERA 6: WORLD 4 & OB70+ ARCANIST
  const wq = s?.world_4_quest_progress || 0;
  const curSpeedPenalty = -80 + [1, 4, 7, 12, 15, 23].filter(q => wq >= q).length * 10;
  return {
    era: 'w4_endgame',
    title: 'World 4 & Obelisk 70 Arcanist Sequence',
    subtitle: `World 4 unlocked (Current W4 Speed Modifier: ${curSpeedPenalty}%). Clear World Quests and W4 Statues toward OB70 and Floor 121.`,
    badges: [
      { cls: 'badge-green', text: `All 4 Worlds Open (${droneCount}/5 Drones)` },
      { cls: 'badge-gold', text: `W4 Speed Modifier: ${curSpeedPenalty}% (WQ ${wq}/30)` },
    ],
    phases: [
      {
        style: 'step-active',
        color: 'var(--emerald)',
        eyebrow: 'Phase 1 • Early W4 & Speed Recovery',
        heading: 'Ascension, Quests & 5th Drone',
        items: [
          { state: wq >= 15 ? 'done' : 'todo', html: 'Complete <strong>WQ1 → WQ15</strong> (lowers W4 speed penalty to -30%)' },
          { state: ob >= 66 ? 'done' : 'todo', html: 'Beat <strong>Obelisk 66</strong> & complete <strong>Archaeology Ascension 1 → 2</strong>' },
          { state: droneCount >= 5 ? 'done' : 'todo', html: `Complete <strong>D10T1 + D11T1 + D11T2</strong> (unlocks <strong>5th Mining Drone</strong> • ${droneCount}/5)` },
          { state: w4Built >= 6 ? 'done' : 'todo', html: `Construct <strong>World 4 Statues 1–6</strong> (${w4Built}/9 Built)` },
        ],
      },
      {
        style: ob >= 70 ? 'step-active' : 'step-gate',
        color: 'var(--gold)',
        eyebrow: 'Phase 2 • Obelisk 70 & Arcanist',
        heading: 'Spells, Minotaur & Rhino',
        items: [
          { state: ob >= 70 ? 'done' : 'todo', html: 'Infernal <strong>Bomb Bear & All Drone Cards</strong> + W4 Statues → Defeat <strong>Obelisk 70</strong>' },
          { state: (s?.pet_array?.[15] || 0) > 0 ? 'done' : 'todo', html: 'Complete <strong>DC13 or WQ19</strong> (340 Pet Lvls) → Unlock <strong>Rhino Pet</strong>' },
          { state: (s?.drones_suit_owned_array?.[10] || 0) >= 1 ? 'done' : 'todo', html: 'Unlock & upgrade <strong>Minotaur Drone Suit</strong> (OB70)' },
        ],
      },
      {
        style: ob >= 72 ? 'step-active' : 'step-blocked',
        color: 'var(--purple)',
        eyebrow: 'Phase 3 • Enchanted & Candyland (F121–132)',
        heading: 'Late World 4 Mastery',
        items: [
          { state: wq >= 23 ? 'done' : (ob >= 70 ? 'todo' : 'lock'), html: 'Unlock <strong>Lynx & Vulpecula Stars</strong> (WQ23 lowers W4 penalty to -20%)' },
          { state: w4Gilded >= 9 ? 'done' : (ob >= 70 ? 'todo' : 'lock'), html: `Gild all <strong>9 World 4 Statues</strong> (${w4Gilded}/9 Gilded)` },
          { state: ob >= 75 ? 'done' : (ob >= 70 ? 'todo' : 'lock'), html: `Push <strong>OB71–75</strong> (Cur: OB${ob}/75 • Fronks, Rainbow Road Spell, DC16–25)` },
        ],
      },
    ],
  };
}

export function buildMonumentReadiness(s) {
  const worlds = getWorldsUnlocked(s);
  const ob = s?.obelisk_level || 0;
  const bh = s?.black_hole_level || 0;
  const droneCount = getDroneSlotCount(s);
  const butterflyLvl = s?.pet_array?.[14] || 0;
  const legCards = s?.fishing_legendary_card_levels_array || [];
  const infLegs = legCards.filter(v => v >= 4).length;
  const trib = s?.fishing_legendary_tribute_levels_array || [];
  const t2Tribs = trib.filter(v => v >= 3).length;
  const w1Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 1).length;
  const w1Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set1`] || 0) >= 3).length;
  const w3Plats = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set2`] || 0) >= 3).length;
  const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 1).length;
  const w4Gilded = [0,1,2,3,4,5,6,7,8].filter(i => (s?.[`statue_${i}_set3`] || 0) >= 2).length;
  const vRes = s?.vein_researched_array || 0;

  if (worlds === 1) {
    const regChal = (s?.challenge_upgrades_array || []).slice(0, 18).reduce((a, b) => a + b, 0);
    return {
      title: 'World 2 Monument & Pre-Unlock Checklist',
      subtitle: 'Monument construction costs and recommended World 1 foundations before entering World 2',
      gates: [
        { type: 'HARD REQ', name: 'Obelisk 19+ (Construct Menu)', done: ob >= 19, prog: `Hard Unlock Gate: OB ${ob} / 19`, img: UI.btnObelisk },
        { type: 'HARD REQ', name: 'Stone, Magma & Virtual Veins', done: vRes >= 3, prog: 'Hard Cost: 2,000 of each Vein + 2,000 Gems', img: VEINS[2].img },
        { type: 'W1 PREP', name: '2nd Mining Drone (250 Gems)', done: droneCount >= 2, prog: `${droneCount} / 2 Drones Unlocked`, img: UI.droneCountIcon },
        { type: 'W1 PREP', name: '9 World 1 Statues Built', done: w1Built >= 9, prog: `${w1Built} / 9 Built`, img: UI.statueIcon },
        { type: 'W1 PREP', name: 'Regular Challenges (39+)', done: regChal >= 39, prog: `${regChal} / 43 Challenge Tiers`, img: UI.challengeCoin },
        { type: 'W1 PREP', name: 'Coal Generator & Guzzler Skill', done: (s?.coal_generation_seconds || 90) <= 45 && (s?.skill_tree_nodes_array?.[31] || 0) >= 1, prog: `Cycle ${(s?.coal_generation_seconds || 90).toFixed(1)}s`, img: UI.generatorAnim },
      ],
    };
  }

  if (worlds === 2) {
    const piscesLvl = s?.stars_star_level_array?.[4] || 0;
    const extChal = (s?.challenge_upgrades_array || []).slice(18, 27).reduce((a, b) => a + b, 0);
    return {
      title: 'World 3 Monument & Pre-Unlock Checklist',
      subtitle: 'Monument construction costs and World 2 tasks to finish before World 3 (-30% Game Speed until Notice #15)',
      gates: [
        { type: 'HARD REQ', name: 'Obelisk 42+ Defeated', done: ob >= 42, prog: `Hard Unlock Gate: OB ${ob} / 42`, img: UI.btnObelisk },
        { type: 'HARD REQ', name: 'Valley, Jungle & Volcano Veins', done: vRes >= 11, prog: 'Hard Cost: 750k of each Vein + 7,500 Gems', img: VEINS[10].img },
        { type: 'W2 PREP', name: '3rd Mining Drone (OB26 Skill)', done: droneCount >= 3, prog: `${droneCount} / 3 Drones Active`, img: UI.droneCountIcon },
        { type: 'W2 PREP', name: '9 Platinized W1 Statues', done: w1Plats >= 9, prog: `${w1Plats} / 9 Platinized`, img: STATUE_DEFS[0].imgPlat },
        { type: 'W2 PREP', name: 'Pisces Star Maxed (Lv 4)', done: piscesLvl >= 4, prog: `Pisces Lv ${piscesLvl} / 4`, img: STARS[4].img },
        { type: 'W2 PREP', name: 'Elixir Drone Grade 20+', done: (s?.elixir_fuel_grade || 0) >= 20, prog: `Elixir Grade ${s?.elixir_fuel_grade || 0} / 25`, img: DRONES[4].img },
        { type: 'W2 PREP', name: 'Extreme Challenges Progress', done: extChal >= 10, prog: `${extChal} / 16 Extreme Tiers`, img: UI.extremeCoin },
      ],
    };
  }

  if (worlds === 3) {
    return {
      title: 'World 4 Monument & Pre-Unlock Checklist',
      subtitle: 'Monument construction costs and in-game recommended benchmarks before entering World 4 (-80% Game Speed)',
      gates: [
        { type: 'HARD REQ', name: 'Obelisk 64+ Defeated', done: ob >= 64, prog: `Hard Unlock Gate: OB ${ob} / 64`, img: UI.btnObelisk },
        { type: 'HARD REQ', name: 'Industrial, Warfront & Neon Veins', done: vRes >= 16, prog: 'Hard Cost: 1.00q of each W3 Vein + 1,000,000 Gems', img: VEINS[15].img },
        { type: 'W3 PREP', name: '9 Platinized W3 Statues', done: w3Plats >= 9, prog: `${w3Plats} / 9 Platinized`, img: STATUE_DEFS[9].imgPlat },
        { type: 'W3 PREP', name: 'Infernal Vein & Star Skills', done: (s?.skill_tree_nodes_array?.[53] || 0) >= 1 && (s?.skill_tree_nodes_array?.[54] || 0) >= 1, prog: 'Flaming Veins & Astral Forge (Needed for 1q Veins)', img: UI.cardInf },
        { type: 'W3 PREP', name: '4th Mining Drone (Cthulhu T2)', done: droneCount >= 4, prog: `${droneCount} / 4 Drones Active`, img: DOCKS[5].legImg },
        { type: 'W4 REC', name: 'Black Hole Level 14+', done: bh >= 14, prog: `In-Game W4 Rec: Level ${bh} / 14 (Do in W3)`, img: UI.blackHole },
        { type: 'W4 REC', name: 'Butterfly Pet Level 5+', done: butterflyLvl >= 5, prog: `In-Game W4 Rec: Lv ${butterflyLvl} / 5 (Do in W3)`, img: PETS[14].imgAnim },
        { type: 'W4 REC', name: '9 Tier-2 Fish Tributes (D1–D9)', done: t2Tribs >= 9, prog: `In-Game W4 Rec: ${t2Tribs} / 9 (D8T2 & D9T1/T2 in W3)`, img: UI.tribute2 },
        { type: 'W4 REC', name: 'First 4 Infernal Leg Fish', done: infLegs >= 4, prog: `In-Game W4 Rec: ${infLegs} / 4 (Via Laviathan T2)`, img: DOCKS[7].legImg },
        { type: 'W4 REC', name: 'Prism Suit 15 & Grade 20+', done: (s?.drones_suit_level_array?.[9] || 0) >= 15 && (s?.prism_fuel_grade || 0) >= 20, prog: `Prism Suit ${s?.drones_suit_level_array?.[9] || 0}/15 • Grade ${s?.prism_fuel_grade || 0}/25`, img: DRONES[9].img },
      ],
    };
  }

  return {
    title: 'Obelisk 70 Arcanist & Late World 4 Checklist',
    subtitle: 'Gates and recommended milestones for unlocking Arcanist (OB70), Rhino Pet, and Enchanted/Candyland Zones',
    gates: [
      { type: 'HARD REQ', name: 'Obelisk 70 (Arcanist Menu)', done: ob >= 70, prog: `Obelisk ${ob} / 70`, img: UI.btnArcanist },
      { type: 'W4 GOAL', name: 'Obelisk 66 (Arch Ascension)', done: ob >= 66, prog: `Obelisk ${ob} / 66`, img: UI.ascension },
      { type: 'W4 GOAL', name: '5th Mining Drone (Basker T2)', done: droneCount >= 5, prog: `${droneCount} / 5 Drones`, img: DOCKS[10].legImg },
      { type: 'W4 GOAL', name: 'World 4 Statues Built', done: w4Built >= 9, prog: `${w4Built} / 9 Built (${w4Gilded}/9 Gilded)`, img: UI.statueIcon },
      { type: 'W4 GOAL', name: 'World 4 Quests (WQ 23+)', done: (s?.world_4_quest_progress || 0) >= 23, prog: `${s?.world_4_quest_progress || 0} / 30 Quests`, img: UI.w4Monument },
      { type: 'W4 GOAL', name: 'Black Hole Level 19+ (Spells)', done: bh >= 19, prog: `Level ${bh} / 30`, img: UI.blackHole },
      { type: 'W4 GOAL', name: 'Rhino Pet (340 Pet Lvls)', done: (s?.pet_array?.[15] || 0) >= 1, prog: `Rhino Lv ${s?.pet_array?.[15] || 0}/25`, img: PETS[15].imgAnim },
      { type: 'W4 GOAL', name: 'Ascension 1/2 Idols Active', done: (s?.idols_array?.[24] || 0) > 0, prog: `${(s?.idols_array || []).filter(x => x > 0).length} / 37 Idols Active`, img: UI.ascension },
    ],
  };
}
