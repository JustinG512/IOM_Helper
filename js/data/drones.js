// Drone Suits, Fuel Formulas & 1–5 Slot Unlock Progression

export const DRONES = [
  {
    "idx": 0,
    "key": "bear",
    "name": "Bomb Bear",
    "ob": 2,
    "worldReq": 1,
    "maxGrade": 40,
    "role": "Lootbugs & Basic Bombs",
    "buff": "Auto-fires Basic Bombs (+225% Bomb Dmg @ Lv15); Fueled: +30% +3%/grade Lootbug Spawn Rate",
    "img": "https://static.wikitide.net/shminerwiki/2/2c/Bomb_Bear_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/c/cb/Bomb_Bear_Drone.png"
  },
  {
    "idx": 1,
    "key": "chain",
    "name": "Chain Bomber",
    "ob": 4,
    "worldReq": 1,
    "maxGrade": 257,
    "role": "Floor Clearing & Golden Floors",
    "buff": "Auto-fires Chain Bombs (+60% 2x Chain @ Lv15); Fueled: +50% +10%/grade Golden Floor Multi",
    "img": "https://static.wikitide.net/shminerwiki/f/f8/Chain_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/5/51/Chain_Drone.png"
  },
  {
    "idx": 2,
    "key": "midas",
    "name": "Midas",
    "ob": 6,
    "worldReq": 1,
    "maxGrade": 150,
    "role": "Gold & All Star Multi",
    "buff": "Ore kill gold; T2 Notice Enhancement gives +0.5% +0.5%/grade All Star Multi when fueled",
    "img": "https://static.wikitide.net/shminerwiki/5/57/Midas_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/2/2e/Midas_Drone.png"
  },
  {
    "idx": 3,
    "key": "frogger",
    "name": "Frogger",
    "ob": 8,
    "worldReq": 1,
    "maxGrade": 54,
    "role": "Free Bombs & Lootfrogs",
    "buff": "Autofires 5+grade free bombs every 7.5s (@ Lv15); BH1 rolls 0.003%/grade Frog chance per trigger",
    "img": "https://static.wikitide.net/shminerwiki/a/a8/Frogger_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/7/79/Frogger_Drone.png"
  },
  {
    "idx": 4,
    "key": "elixir",
    "name": "Elixir",
    "ob": 23,
    "worldReq": 2,
    "maxGrade": 45,
    "role": "2x Speed, 3x Coal & 3x Super Stars",
    "buff": "Random buff every 135s (@ Lv15); Fueled: +60% +6%/grade duration (3x crit w/ Eelworm T2)",
    "img": "https://static.wikitide.net/shminerwiki/c/c5/Elixir_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/4/49/Elixir_Drone.png"
  },
  {
    "idx": 5,
    "key": "starburst",
    "name": "Starburst",
    "ob": 23,
    "worldReq": 2,
    "maxGrade": 60,
    "role": "Stargazing & Auto-Catch",
    "buff": "+21% Triple Star (@ Lv15); Fueled: +100% Auto-Catch (online) & +15% +3%/grade Star Spawn Rate",
    "img": "https://static.wikitide.net/shminerwiki/3/38/Starburst_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/8/87/Starburst_Drone.png"
  },
  {
    "idx": 6,
    "key": "veinseeker",
    "name": "Veinseeker",
    "ob": 19,
    "worldReq": 1,
    "maxGrade": 166,
    "role": "Vein Spawn & Golden Veins",
    "buff": "+40% Vein Spawn Rate (@ Lv15); Fueled: +50% +10%/grade Golden Vein Multi",
    "img": "https://static.wikitide.net/shminerwiki/d/df/Veinseeker_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/e/e3/Veinseeker_Drone.png"
  },
  {
    "idx": 7,
    "key": "void",
    "name": "Void",
    "ob": 23,
    "worldReq": 2,
    "maxGrade": 157,
    "role": "Cross-Floor Ore & Vein Portals",
    "buff": "40% Ore Portal Chance (@ Lv15; 0% if unequipped); Fueled: (3+grade)x Base Portal Multi",
    "img": "https://static.wikitide.net/shminerwiki/3/34/Void_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/6/62/Void_Drone.png"
  },
  {
    "idx": 8,
    "key": "angler",
    "name": "Angler",
    "ob": 37,
    "worldReq": 2,
    "maxGrade": 42,
    "role": "Fishing Ticks & Legendary Odds",
    "buff": "+2 Fishing Ticks every 540s (@ Lv15); Fueled: +2% +2%/grade Leg Fish Odds & 1% for +(6+6*grade) ticks",
    "img": "https://static.wikitide.net/shminerwiki/4/4d/Angler_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/2/29/Angler_Drone.png"
  },
  {
    "idx": 9,
    "key": "prism",
    "name": "Prism",
    "ob": 64,
    "worldReq": 3,
    "maxGrade": 50,
    "role": "Galactic & Prismatic Floors",
    "buff": "+3.75% Galactic Floor (@ Lv15); Fueled: +0.35% +0.35%/grade Prismatic Chance & +5% +5%/grade Multi",
    "img": "https://static.wikitide.net/shminerwiki/9/9a/Prism_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/1/17/Prism_Drone.png"
  },
  {
    "idx": 10,
    "key": "minotaur",
    "name": "Minotaur",
    "ob": 70,
    "worldReq": 4,
    "maxGrade": 45,
    "role": "Damage, Portals & Bombs",
    "buff": "+450% Pickaxe & Bomb Dmg (@ Lv15); Fueled: +0.25% +0.25%/grade All Portal Multi & Bomb Recharge",
    "img": "https://static.wikitide.net/shminerwiki/d/d7/Minotaur_Drone_Animated.png",
    "icon": "https://static.wikitide.net/shminerwiki/0/00/Minotaur_Drone.png"
  }
];

export const DRONE_SLOT_UNLOCKS = [
  {
    "slot": 1,
    "obReq": 2,
    "worldReq": 1,
    "title": "1st Drone — Drones Menu (OB2)",
    "how": "Defeat Obelisk 2 and purchase \"Unlock Drone\" in the Drone Upgrades tab with Gold Coins.",
    "icon": "https://static.wikitide.net/shminerwiki/3/34/Number_Of_Drones.png"
  },
  {
    "slot": 2,
    "obReq": 2,
    "worldReq": 1,
    "title": "2nd Drone — Store Gem Unlock (250 Gems)",
    "how": "Purchase the Extra Mining Drone unlock in Store → Gem Unlocks for 250 Gems.",
    "icon": "https://static.wikitide.net/shminerwiki/a/aa/Gem.png"
  },
  {
    "slot": 3,
    "obReq": 26,
    "worldReq": 2,
    "title": "3rd Drone — \"Three's A Crowd\" Skill (OB26 • 40 SP)",
    "how": "Reach Obelisk 26 (World 2) and unlock \"Three's A Crowd\" on the Skill-Tree for 40 Skill Points.",
    "icon": "https://static.wikitide.net/shminerwiki/e/e4/Three%27s_A_Crowd.png"
  },
  {
    "slot": 4,
    "obReq": 37,
    "worldReq": 3,
    "title": "4th Drone — Cthulhu Tribute 2 (World 3 • Dock 6)",
    "how": "Unlock World 3 Tier 2 Fishing Docks, catch Cthulhu on Abyss Dock 6, and complete Cthulhu Tribute 2 (750k Gems + W3 mats).",
    "icon": "https://static.wikitide.net/shminerwiki/9/9e/Cthulhu.png"
  },
  {
    "slot": 5,
    "obReq": 64,
    "worldReq": 4,
    "title": "5th Drone — Blackened Basker Tribute 2 (World 4 • Dock 11)",
    "how": "Unlock World 4, progress to Arabian Veins (Floors 115–120), craft Turbanite Bars, and complete Blackened Basker Tribute 2 on Galaxy Dock 11.",
    "icon": "https://static.wikitide.net/shminerwiki/e/e9/Blackened_Basker.png"
  }
];
