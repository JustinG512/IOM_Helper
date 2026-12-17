// Contract Upgrades Data (Worlds 1–4, OB12–OB73) & Farming Goal Definitions
import { UI } from './ui-sprites.js';

export const CONTRACT_GOALS = [
  {
    key: 'balanced',
    label: 'Balanced (All-Around)',
    desc: 'Prioritizes Game Speed, Bomb Recharge, Crafting, Star & Vein scaling, and World 4 multipliers.',
  },
  {
    key: 'stars',
    label: 'Stars & Super Stars',
    desc: 'Maxes Super Star Spawn, Supernova, Star/Super Star Supergiant, All Star Multi, and Game Speed.',
  },
  {
    key: 'veins',
    label: 'Veins & Rainbow Veins',
    desc: 'Prioritizes Vein Income, Golden Vein Chance, Rainbow Vein Multi, Void/Portal Multi, and Bomb Recharge.',
  },
  {
    key: 'ores',
    label: 'Ores & Bars',
    desc: 'Maxes Golden Ore, Rainbow/Golden/Prismatic Floor, Crafting, and Game Speed first.',
  },
  {
    key: 'gold',
    label: 'Gold (Ore Selling)',
    desc: 'Maxes Ore Sell Price, Golden Ore, Rainbow/Golden/Prismatic Floor, and Stonks first.',
  },
  {
    key: 'obelisk',
    label: 'Obelisk Dmg',
    desc: 'Maxes Pickaxe Damage, Per-Contract Pickaxe Dmg, and Super/Ultra/Omega Crit first.',
  },
  {
    key: 'frogs',
    label: 'Lootfrogs & W4 Prep',
    desc: 'Prioritizes Lootfrog Triple Spawn, Rainbow Vein Multi, Golden Vein Chance, Bomb Recharge, and Game Speed.',
  },
];

// Each entry maps to stats.contracts_array[idx] (0..33 in v2.2.64, plus 34..37 for OB67–73)
export const CONTRACT_UPGRADES = [
  // World 1 (OB 12–18)
  { idx: 0, world: 1, ob: 12, name: 'Pickaxe Dmg / Contract', perLvl: '+1% / Contract', baseMax: 1, baseCost: 700, growth: 1.4, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'Scales pickaxe damage for every contract completed this prestige.' },
  { idx: 1, world: 1, ob: 12, name: 'Triple Craft Chance', perLvl: '+1%', baseMax: 5, baseCost: 14, img: UI.btnContracts, tags: ['ores', 'balanced'], why: 'Increases 3x bar craft output for faster contract completion.' },
  { idx: 2, world: 1, ob: 12, name: 'Pickaxe Super Crit Chance', perLvl: '+2%', baseMax: 5, baseCost: 18, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'Boosts pickaxe super crit consistency.' },
  { idx: 3, world: 1, ob: 12, name: 'Bomb Recharge Rate', perLvl: '+3%', baseMax: 5, baseCost: 22, img: UI.bombDmg, tags: ['stars', 'veins', 'ores', 'gold', 'obelisk', 'frogs', 'balanced'], why: 'Faster bomb cycling for Transmuter, Veinmorpher, BoP & Frogger.' },
  { idx: 4, world: 1, ob: 12, name: 'Exp Gain', perLvl: '+10%', baseMax: 5, baseCost: 26, img: UI.btnStats, tags: ['balanced'], why: 'Faster player levels during auto-prestige loops.' },
  { idx: 5, world: 1, ob: 12, name: 'Pickaxe Crit Damage', perLvl: '+8%', baseMax: 5, baseCost: 30, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'Increases pickaxe critical hit damage.' },
  { idx: 6, world: 1, ob: 14, name: 'Pickaxe Damage', perLvl: '+15%', baseMax: 3, baseCost: 35, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'Boosts base pickaxe damage for rocks and Obelisks.' },
  { idx: 7, world: 1, ob: 16, name: 'Upgrade Bar Costs', perLvl: '-5%', baseMax: 3, baseCost: 40, img: UI.btnWorkshop, tags: ['ores', 'obelisk', 'balanced'], why: 'Reduces bar cost on regular and prestige upgrades.' },
  { idx: 8, world: 1, ob: 18, name: 'Prestige Point Gain', perLvl: '+10%', baseMax: 3, baseCost: 45, img: UI.btnStats, tags: ['balanced'], why: 'Increases Prestige Points earned per reset.' },
  { idx: 9, world: 1, ob: 18, name: '10x Craft Chance', perLvl: '+1%', baseMax: 1, baseCost: 150, growth: 1.6, img: UI.btnContracts, tags: ['ores', 'balanced'], why: 'High-leverage bar crafting multiplier for deep contracts.' },

  // World 2 (OB 20–38)
  { idx: 10, world: 2, ob: 20, name: 'Bomb Dmg / Contract', perLvl: '+1% / Contract', baseMax: 1, baseCost: 700, growth: 1.4, img: UI.bombDmg, tags: ['obelisk', 'balanced'], why: 'Scales bomb damage with completed contracts for floor clearing.' },
  { idx: 11, world: 2, ob: 20, name: 'Ore Sell Price', perLvl: '+15%', baseMax: 10, baseCost: 75, img: UI.btnStore, tags: ['gold', 'balanced'], why: 'Boosts gold income from selling ores.' },
  { idx: 12, world: 2, ob: 22, name: 'Vein Income Multiplier', perLvl: '+4%', baseMax: 5, baseCost: 100, img: UI.btnConstruct, tags: ['veins', 'balanced'], why: 'Directly multiplies veins gained from every vein node.' },
  { idx: 13, world: 2, ob: 24, name: 'Pickaxe & Bomb Ultra Crit', perLvl: '+1%', baseMax: 5, baseCost: 125, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'Adds Ultra Crit chance for both pickaxe and bombs.' },
  { idx: 14, world: 2, ob: 25, name: 'Golden Floor Multiplier', perLvl: '+3%', baseMax: 5, baseCost: 150, img: UI.btnContracts, tags: ['ores', 'gold', 'veins', 'balanced'], why: 'Multiplies ore and bar yields on Golden Floors.' },
  { idx: 15, world: 2, ob: 26, name: 'Golden Vein Chance', perLvl: '+1%', baseMax: 5, baseCost: 175, img: UI.btnConstruct, tags: ['veins', 'frogs', 'balanced'], why: 'More Golden Veins also directly increases Rainbow Vein rolls.' },
  { idx: 16, world: 2, ob: 28, name: 'Super Star Spawn Rate', perLvl: '+3%', baseMax: 5, baseCost: 200, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Increases Super Star spawns for Super Star upgrades & quests.' },
  { idx: 17, world: 2, ob: 30, name: 'Base Game Speed', perLvl: '+1%', baseMax: 10, baseCost: 225, img: UI.gameSpeed, tags: ['stars', 'veins', 'ores', 'gold', 'obelisk', 'frogs', 'balanced'], why: 'Universal speed boost — helps counter W3/W4 speed penalties.' },
  { idx: 18, world: 2, ob: 33, name: 'Golden Floor Chance', perLvl: '+0.50%', baseMax: 5, baseCost: 250, img: UI.btnContracts, tags: ['ores', 'gold', 'veins', 'balanced'], why: 'Increases frequency of Golden Floors when cycling floors.' },
  { idx: 19, world: 2, ob: 35, name: 'Super Star Supernova', perLvl: '+0.15%', baseMax: 10, baseCost: 275, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Higher Supernova chance on Super Stars for massive star bursts.' },

  // World 3 (OB 40–52)
  { idx: 20, world: 3, ob: 40, name: 'Void Portal Multiplier', perLvl: '+5%', baseMax: 5, baseCost: 200, img: UI.btnDrones, tags: ['veins', 'ores', 'balanced'], why: 'Amplifies resources pulled through Void Drone portals.' },
  { idx: 21, world: 3, ob: 41, name: 'Rainbow Floor Multiplier', perLvl: '+2%', baseMax: 5, baseCost: 225, img: UI.btnContracts, tags: ['ores', 'gold', 'veins', 'balanced'], why: 'Scales the 50x Rainbow Floor ore multiplier.' },
  { idx: 22, world: 3, ob: 42, name: 'Rainbow Floor Chance', perLvl: '+0.20%', baseMax: 10, baseCost: 250, img: UI.btnContracts, tags: ['ores', 'gold', 'veins', 'balanced'], why: 'Stacks multiplicatively with Golden Floors for Grainbow farming.' },
  { idx: 23, world: 3, ob: 43, name: 'Vein Spawn Rate', perLvl: '+2%', baseMax: 5, baseCost: 275, img: UI.btnConstruct, tags: ['veins', 'balanced'], why: 'Increases overall vein spawn frequency.' },
  { idx: 24, world: 3, ob: 44, name: 'Star Spawn Rate', perLvl: '+2%', baseMax: 5, baseCost: 300, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Increases star spawns across unlocked floors.' },
  { idx: 25, world: 3, ob: 45, name: 'Pickaxe & Bomb Damage', perLvl: '1.08x', baseMax: 5, baseCost: 400, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'Multiplicative 1.08x damage per level for Obelisk & deep floors.' },
  { idx: 26, world: 3, ob: 42, name: 'Golden Ore Chance', perLvl: '+0.20%', baseMax: 15, baseCost: 325, img: UI.btnContracts, tags: ['ores', 'gold', 'balanced'], why: 'Boosts Golden Ore rolls (5x base) on every mined rock.' },
  { idx: 27, world: 3, ob: 42, name: 'Pickaxe & Bomb Omega Crit', perLvl: '+2%', baseMax: 15, baseCost: 350, img: UI.pickaxeDmg, tags: ['obelisk', 'balanced'], why: 'High-tier Omega Crit chance for pickaxe and bombs.' },
  { idx: 28, world: 3, ob: 50, name: 'Star Supergiant Chance', perLvl: '+0.20%', baseMax: 5, baseCost: 600, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Increases Supergiant star spawns (3x+ star yield).' },
  { idx: 29, world: 3, ob: 52, name: 'Super Star Supergiant', perLvl: '+0.10%', baseMax: 5, baseCost: 750, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Boosts Supergiant chance on Super Stars.' },

  // World 4 (OB 62–73)
  { idx: 30, world: 4, ob: 62, name: 'Rainbow Vein Multiplier', perLvl: '+1%', baseMax: 5, baseCost: 2500, img: UI.btnConstruct, tags: ['veins', 'frogs', 'balanced'], why: 'Scales Rainbow Vein payouts for W4 monuments, BH & quests.' },
  { idx: 31, world: 4, ob: 64, name: 'Prismatic Floor Multi', perLvl: '+0.50%', baseMax: 5, baseCost: 3250, img: UI.btnContracts, tags: ['ores', 'gold', 'veins', 'balanced'], why: 'Multiplies ore yields on Prismatic Galactic Rainbow floors.' },
  { idx: 32, world: 4, ob: 65, name: 'All Star Multiplier', perLvl: '+0.65%', baseMax: 5, baseCost: 4000, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Scales both regular Star and Super Star income in W4.' },
  { idx: 33, world: 4, ob: 66, name: 'Lootfrog Triple Spawn', perLvl: '+0.10%', baseMax: 5, baseCost: 4750, img: UI.btnPets, tags: ['frogs', 'balanced'], why: 'Increases triple Lootfrog spawns while Frogger is fueled.' },
  { idx: 34, world: 4, ob: 67, name: 'Golden Void Portal Chance', perLvl: '+0.10%', baseMax: 5, baseCost: 5500, img: UI.btnDrones, tags: ['veins', 'ores', 'balanced'], why: 'Boosts Golden Void Portal spawns with Void Drone.' },
  { idx: 35, world: 4, ob: 70, name: 'All Radiant Multis', perLvl: '+1%', baseMax: 5, baseCost: 6500, img: UI.btnStargazing, tags: ['stars', 'balanced'], why: 'Scales Radiant Star & Super Star multipliers.' },
  { idx: 36, world: 4, ob: 71, name: 'Rune Craft Multi', perLvl: '+0.50%', baseMax: 5, baseCost: 7500, img: UI.btnConstruct, tags: ['ores', 'balanced'], why: 'Increases Rune crafting output in Arcanist (OB70+).' },
  { idx: 37, world: 4, ob: 73, name: 'All Portal Multi', perLvl: '+0.40%', baseMax: 5, baseCost: 8500, img: UI.btnDrones, tags: ['veins', 'ores', 'balanced'], why: 'Global multiplier across all Void Portal types.' },
];
