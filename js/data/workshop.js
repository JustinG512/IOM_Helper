// Workshop Upgrades Data — Exact 37-Entry Mapping (workshop_array[0..36] across Worlds 1, 3 & 4)
import { UI, BOMBS_AND_BUFFS as BB } from './ui-sprites.js';

export const WORKSHOP_UPGRADES = [
  // World 1 Workshop (idx 0..17)
  { idx: 0, world: 1, name: 'Bomb of Plenty Unlock', isUnlock: true, baseCap: 1, img: BB.bop, cat: 'Bombs', desc: 'Unlocks Bomb of Plenty (marks rocks for multiplied ores).' },
  { idx: 1, world: 1, name: 'Basic & Chain Damage', baseCap: 20, img: UI.bombDmg, cat: 'Bombs', desc: 'Increases Basic and Chain Bomb damage.' },
  { idx: 2, world: 1, name: 'Experience Bomb Unlock', isUnlock: true, baseCap: 1, img: UI.btnWorkshop, cat: 'Bombs', desc: 'Unlocks Experience Bomb (marks rocks for bonus EXP).' },
  { idx: 3, world: 1, name: 'Chain Bomb Amount', baseCap: 15, img: UI.bombDmg, cat: 'Bombs', desc: 'Increases number of Chain Bombs fired.' },
  { idx: 4, world: 1, name: 'Infinity Bomb Unlock', isUnlock: true, baseCap: 1, img: UI.bombDmg, cat: 'Bombs', desc: 'Unlocks Infinity Bomb (scaling damage per cast).' },
  { idx: 5, world: 1, name: 'Bomb of Plenty Ore Multi', baseCap: 15, img: BB.bop, cat: 'Ores', desc: 'Increases ore multiplier applied by Bomb of Plenty.' },
  { idx: 6, world: 1, name: 'Cherry Bomb Unlock', isUnlock: true, baseCap: 1, img: UI.bombDmg, cat: 'Bombs', desc: 'Unlocks Cherry Bomb (free charges on next bomb fired).' },
  { idx: 7, world: 1, name: 'Pickaxe Damage (W1)', baseCap: 25, img: UI.pickaxeDmg, cat: 'Combat', desc: 'Permanent World 1 pickaxe damage scaling.' },
  { idx: 8, world: 1, name: 'D20 Bomb Unlock', isUnlock: true, baseCap: 1, img: UI.bombDmg, cat: 'Bombs', desc: 'Unlocks D20 Bomb (chance to refill other bomb charges).' },
  { idx: 9, world: 1, name: 'Exp Bomb Bonus', baseCap: 20, img: UI.btnStats, cat: 'Utility', desc: 'Increases EXP multiplier from Experience Bombs.' },
  { idx: 10, world: 1, name: 'Megabomb Damage', baseCap: 20, img: UI.bombDmg, cat: 'Bombs', desc: 'Increases Megabomb damage multiplier.' },
  { idx: 11, world: 1, name: 'D20 Max Charges', baseCap: 25, img: UI.bombDmg, cat: 'Bombs', desc: 'Increases max bomb charges refilled by D20 Bomb.' },
  { idx: 12, world: 1, name: 'Cherry 3x Charge Chance', baseCap: 20, img: UI.bombDmg, cat: 'Bombs', desc: 'Chance for Cherry Bomb to grant 3x charges.' },
  { idx: 13, world: 1, name: 'Infinity Bomb Scaling', baseCap: 20, img: UI.bombDmg, cat: 'Bombs', desc: 'Increases damage scaling per Infinity Bomb fired.' },
  { idx: 14, world: 1, name: 'Transmuter Bar Multi (W1)', baseCap: 15, img: BB.transmuter, cat: 'Bars', desc: 'Increases bar output from Transmuter Bomb.' },
  { idx: 15, world: 1, name: 'Bomb Damage (W1)', baseCap: 25, img: UI.bombDmg, cat: 'Combat', desc: 'Permanent World 1 bomb damage scaling.' },
  { idx: 16, world: 1, name: 'Megabomb Damage Mark', baseCap: 15, img: UI.bombDmg, cat: 'Bombs', desc: 'Increases Megabomb damage mark scaling.' },
  { idx: 17, world: 1, name: 'Transmuter Applies BoP', isUnlock: true, baseCap: 1, img: BB.transmuter, cat: 'Bars', desc: 'Allows Transmuter Bomb to also apply Bomb of Plenty.' },

  // World 3 Workshop (idx 18..25)
  { idx: 18, world: 3, name: 'Bomb Damage (W3)', baseCap: 25, img: UI.bombDmg, cat: 'Combat', desc: 'Permanent World 3 bomb damage multiplier.' },
  { idx: 19, world: 3, name: 'Veinmorpher Morph Chance', baseCap: 25, img: BB.veinmorpher, cat: 'Veins', desc: 'Increases chance for Veinmorpher Bomb to spawn veins.' },
  { idx: 20, world: 3, name: 'Pickaxe Damage (W3)', baseCap: 25, img: UI.pickaxeDmg, cat: 'Combat', desc: 'Permanent World 3 pickaxe damage multiplier.' },
  { idx: 21, world: 3, name: 'BoP Turns Ores Gold', baseCap: 20, img: BB.bop, cat: 'Ores', desc: 'Chance for Bomb of Plenty to turn ores into Golden Ores.' },
  { idx: 22, world: 3, name: 'Hamburger Bonus', baseCap: 25, img: UI.pickaxeDmg, cat: 'Combat', desc: '+0.12x per level to Hamburger Pickaxe Damage multiplier (3x base).' },
  { idx: 23, world: 3, name: 'Plenty Bomb Multi (W3)', baseCap: 25, img: BB.bop, cat: 'Ores', desc: 'World 3 scaling for Bomb of Plenty ore multiplier.' },
  { idx: 24, world: 3, name: 'Sushi Fishing Ticks', baseCap: 20, img: UI.btnFishing, cat: 'Fishing', desc: 'Increases extra Fishing ticks granted per Sushi.' },
  { idx: 25, world: 3, name: 'Fishing Drone Power Multi', baseCap: 30, img: UI.btnFishing, cat: 'Fishing', desc: 'Multiplies Fishing Drone power across all docks.' },

  // World 4 Workshop (idx 26..36 — High-Impact W4 & OB70 Upgrades)
  { idx: 26, world: 4, priority: true, name: 'Pickaxe & Bomb Damage (W4)', baseCap: 25, img: UI.pickaxeDmg, cat: 'Combat', desc: 'Major W4 damage spike (+5.2x total) for breaking OB66 → OB70.' },
  { idx: 27, world: 4, priority: true, name: 'Starfruit: All Star Multi', baseCap: 25, img: UI.btnStargazing, cat: 'Stars', desc: '+0.5% per level to Starfruit All Star Multiplier (30% base).' },
  { idx: 28, world: 4, priority: true, name: 'Bomb of Plenty Multi (W4)', baseCap: 25, img: BB.bop, cat: 'Ores', desc: 'World 4 scaling for Bomb of Plenty ore multiplier.' },
  { idx: 29, world: 4, priority: true, name: 'Bomb Recharge Rate (W4)', baseCap: 25, img: UI.bombDmg, cat: 'Utility', desc: 'Permanent W4 Bomb Recharge boost across all farming loops.' },
  { idx: 30, world: 4, priority: true, name: 'Lootfrog Loot Multi', baseCap: 20, img: UI.btnPets, cat: 'Economy', desc: 'Multiplies Gems & items dropped by Lootfrogs.' },
  { idx: 31, world: 4, name: 'Wizard Loot Multi', baseCap: 20, img: UI.btnArcanist, cat: 'Arcanist', desc: 'Multiplies Arcanist Wizard loot (OB70+).' },
  { idx: 32, world: 4, priority: true, name: 'Veinseeker Drone Grade Cap', baseCap: 10, img: UI.btnDrones, cat: 'Veins', desc: 'Raises Veinseeker Drone max fuel grade for W4 Vein farming.' },
  { idx: 33, world: 4, priority: true, name: 'Transmuter Bar Multi (W4)', baseCap: 25, img: BB.transmuter, cat: 'Bars', desc: 'World 4 bar crafting multiplier on Transmuter Bomb.' },
  { idx: 34, world: 4, priority: true, name: 'Golden Void Portal Chance', baseCap: 15, img: UI.btnDrones, cat: 'Veins', desc: 'Increases Golden Void Portal rolls when running Void Drone.' },
  { idx: 35, world: 4, name: 'Unlock Spell: Rainbow Road', isUnlock: true, baseCap: 1, img: UI.btnArcanist, cat: 'Arcanist', desc: 'Unlocks the Rainbow Road Arcanist spell (OB70+).' },
  { idx: 36, world: 4, name: 'Spell Level Up Chance', baseCap: 20, img: UI.btnArcanist, cat: 'Arcanist', desc: 'Increases spell level-up chance in Arcanist (OB70+).' },
];
