// Interactive Community Checklists — Frugal Leopard's World 3 Checklist & Hayez's World 4 Prep
// Sourced from Google Sheet: IOM World 3 Checklist (Perp / Bleak / Frugal Leopard / Hayez)
// Each item supports optional autoCheck(stats) from EXPORTSTATS + manual localStorage toggle fallback.

const countStatuesAtLeast = (s, setKey, minTier) => {
  let c = 0;
  for (let i = 0; i < 9; i++) {
    if ((s[`statue_${i}_${setKey}`] || 0) >= minTier) c++;
  }
  return c;
};

const totalStatuesAtLeast = (s, minTier) =>
  countStatuesAtLeast(s, 'set1', minTier) + countStatuesAtLeast(s, 'set2', minTier);

const legCard = (s, idx) => (s.fishing_legendary_card_levels_array?.[idx] || 0);
const legTrib = (s, idx) => (s.fishing_legendary_tribute_levels_array?.[idx] || 0);
const skillLv = (s, id) => (s.skill_tree_nodes_array?.[id] || 0);
const chalLv = (s, idx) => (s.challenge_upgrades_array?.[idx] || 0);
const enhLv = (s, idx) => (s.fishing_enhance_array?.[idx] || 0);

// ── FRUGAL LEOPARD'S WORLD 3 CHECKLIST ───────────────────────────────────────
export const W3_CHECKLIST_SECTIONS = [
  {
    id: 'w3_early',
    title: 'Early World 3 — T1 Legendaries, Statues & Tier 2 Docks',
    note: 'Many items happen out of order — this is normal. Auto-checked items read directly from your pasted save.',
    items: [
      { id: 'w3_d1_leg', label: 'Get Rainbow Trout (D1 Legendary)', autoCheck: s => legCard(s, 0) >= 1 },
      { id: 'w3_d2_leg', label: 'Get Dunes Eelworm (D2 Legendary)', autoCheck: s => legCard(s, 1) >= 1 },
      { id: 'w3_d1_t1', label: 'D1 Tribute 1', autoCheck: s => legTrib(s, 0) >= 1 },
      { id: 'w3_d1_gild', label: 'Gild Rainbow Trout card', autoCheck: s => legCard(s, 0) >= 2 },
      { id: 'w3_d2_t1', label: 'D2 Tribute 1', autoCheck: s => legTrib(s, 1) >= 1 },
      { id: 'w3_d2_gild', label: 'Gild Eelworm card', autoCheck: s => legCard(s, 1) >= 2 },
      { id: 'w3_d1_t2', label: 'D1 Tribute 2', autoCheck: s => legTrib(s, 0) >= 2 },
      { id: 'w3_gild_statues', label: 'Gild all W1/W2 statues (18 Gilded)', autoCheck: s => totalStatuesAtLeast(s, 2) >= 18 },
      { id: 'w3_plat_2_4', label: 'Platinum 2–4 statues', autoCheck: s => totalStatuesAtLeast(s, 3) >= 2 },
      { id: 'w3_d2_t2', label: 'D2 Tribute 2', autoCheck: s => legTrib(s, 1) >= 2 },
      { id: 'w3_dc1', label: 'Divine Challenge 1', note: 'Stay on Floor 1, spend 50–60k gems skipping contracts.', autoCheck: s => chalLv(s, 26) >= 1 },
      { id: 'w3_d4_leg', label: 'Get Megalodon (D4 Legendary)', autoCheck: s => legCard(s, 3) >= 1 },
      { id: 'w3_d4_gild', label: 'Gild Megalodon card', autoCheck: s => legCard(s, 3) >= 2 },
      { id: 'w3_t2_docks', label: 'Farm fishing upgrades until Tier 2 Docks', autoCheck: s => (s.fishing_upgrades_array?.[12] || 0) >= 1 || legCard(s, 6) >= 1 },
      { id: 'w3_bh1', label: 'Black Hole 1', autoCheck: s => (s.black_hole_level || 0) >= 1 },
      { id: 'w3_bh2', label: 'Black Hole 2', autoCheck: s => (s.black_hole_level || 0) >= 2 },
      { id: 'w3_d3_leg', label: '[Optional] Get Glacial Shellstealer (D3 Legendary)', autoCheck: s => legCard(s, 2) >= 1 },
      { id: 'w3_d5_leg', label: '[Optional] Get Radioactive Slug (D5 Legendary)', autoCheck: s => legCard(s, 4) >= 1 },
      { id: 'w3_enh_1_4m', label: 'Invest 1.4m–2m gems in Fishing Enhancements', note: 'Manual check (gems spent not exported).' },
      { id: 'w3_d8_upg', label: 'Finish Dock 8 fishing upgrades', autoCheck: s => (s.fishing_upgrades_array?.[15] || 0) >= 15 },
      { id: 'w3_d6_leg', label: 'Get Cthulhu (D6 Legendary)', note: 'Should be 6/87k or better; can add rod/drone mult for 7/87k.', autoCheck: s => legCard(s, 5) >= 1 },
      { id: 'w3_gen24', label: 'Fuel Generator Level 24', note: 'Manual check (generator level not exported).' },
    ],
  },
  {
    id: 'w3_mid',
    title: 'Mid World 3 — 4th Drone (D6T2), OB64 & Tier 2 Legendaries',
    items: [
      { id: 'w3_t2_notices', label: 'Keep doing T2 Notices to reach bottom upgrades', autoCheck: s => (s.fishing_notices_array?.[19] || 0) >= 1 },
      { id: 'w3_void_coal', label: 'Buy Void Mult from Coal upgrades (aim for 8+ levels)', note: 'Manual check.' },
      { id: 'w3_d5_t1', label: 'D5 Tribute 1 (if you have Slug)', autoCheck: s => legTrib(s, 4) >= 1 },
      { id: 'w3_plat_5', label: '5 Platinum statues', autoCheck: s => totalStatuesAtLeast(s, 3) >= 5 },
      { id: 'w3_call_void', label: 'Buy 3/3 Call of the Void skill', autoCheck: s => skillLv(s, 57) >= 3 },
      { id: 'w3_poly_void', label: 'Polychrome card for Void Portal', note: 'Manual check.' },
      { id: 'w3_ss_gold_ore', label: 'Super Star upgrades 15/15 Golden Ores', autoCheck: s => (s.stars_super_star_upgrades_array?.[9] || 0) >= 15 },
      { id: 'w3_d6_t1', label: 'D6 Tribute 1', autoCheck: s => legTrib(s, 5) >= 1 },
      { id: 'w3_d6_t2', label: 'D6 Tribute 2 — Unlocks 4th Drone Slot', autoCheck: s => legTrib(s, 5) >= 2 || (s.drone_count || 0) >= 4 },
      { id: 'w3_poly_d1', label: 'Polychrome D1 — Rainbow Trout', autoCheck: s => legCard(s, 0) >= 3 },
      { id: 'w3_poly_d2', label: 'Polychrome D2 — Dune\'s Eelworm', autoCheck: s => legCard(s, 1) >= 3 },
      { id: 'w3_poly_d4', label: 'Polychrome D4 — Megalodon', autoCheck: s => legCard(s, 3) >= 3 },
      { id: 'w3_plat_7', label: '7 Platinum statues', autoCheck: s => totalStatuesAtLeast(s, 3) >= 7 },
      { id: 'w3_ob64', label: 'Obelisk 64', note: 'Needs ~120k+ relics and Platinum Craftsmanship.', autoCheck: s => (s.obelisk_level || 0) >= 64 },
      { id: 'w3_gen28', label: 'Fuel Generator Level 28', note: 'Manual check.' },
      { id: 'w3_enh_t2', label: 'Invest more in Fishing Enhances (T2 tick reduction, 2x ticks)', autoCheck: s => enhLv(s, 1) >= 20 && enhLv(s, 6) >= 15 },
      { id: 'w3_rod_59', label: 'Push T2 Docks (Rod 59–60; D7 & D8 to 9/87k)', autoCheck: s => (s.fishing_upgrades_array?.[0] || 0) >= 59 },
      { id: 'w3_d7_leg', label: 'Get Glimmering Geoduck (D7 Legendary)', autoCheck: s => legCard(s, 6) >= 1 },
      { id: 'w3_d8_leg', label: 'Get Laviathan (D8 Legendary)', autoCheck: s => legCard(s, 7) >= 1 },
      { id: 'w3_frog_frenzy_1', label: 'Buy 1/3 Frog Frenzy skill', autoCheck: s => skillLv(s, 59) >= 1 },
      { id: 'w3_ob_mincer', label: 'Buy Idle Obelisk Mincer skill', autoCheck: s => skillLv(s, 60) >= 1 },
      { id: 'w3_buried_1', label: 'Buy 1/3 I Buried It Here skill', autoCheck: s => skillLv(s, 62) >= 1 },
      { id: 'w3_d4_t1', label: 'D4 Tribute 1', autoCheck: s => legTrib(s, 3) >= 1 },
      { id: 'w3_gen30', label: 'Fuel Generator Level 30', note: 'Unlocks Infernal Drones after Talos 560. Manual check.' },
    ],
  },
  {
    id: 'w3_late',
    title: 'Late World 3 — Bar Income, BH 6–13, Butterfly & OB66',
    items: [
      { id: 'w3_buried_3', label: '3/3 I Buried It Here skill', autoCheck: s => skillLv(s, 62) >= 3 },
      { id: 'w3_t2_lasagna', label: 'T2 Notice — Lasagna upgrade (7–12+)', autoCheck: s => (s.fishing_notices_array?.[12] || 0) >= 7 },
      { id: 'w3_bh5', label: 'Black Hole 3–5', autoCheck: s => (s.black_hole_level || 0) >= 5 },
      { id: 'w3_d8_gild', label: 'Gild Laviathan (once you have 1.3m gems for D7T2)', autoCheck: s => legCard(s, 7) >= 2 },
      { id: 'w3_d5_t2', label: 'D5 Tribute 2 (Golden Plenty Bomb)', autoCheck: s => legTrib(s, 4) >= 2 },
      { id: 'w3_plat_9', label: '9+ Platinum statues (or all 18)', autoCheck: s => totalStatuesAtLeast(s, 3) >= 9 },
      { id: 'w3_d7_t1', label: 'D7 Tribute 1 (Star income)', autoCheck: s => legTrib(s, 6) >= 1 },
      { id: 'w3_d7_t2', label: 'D7 Tribute 2 (Golden Gem Bomb)', autoCheck: s => legTrib(s, 6) >= 2 },
      { id: 'w3_d3_t1', label: 'D3 Tribute 1 (Gleaming Veins, Totem cap)', autoCheck: s => legTrib(s, 2) >= 1 },
      { id: 'w3_d3_gild', label: 'Gild Glacial Shellstealer', autoCheck: s => legCard(s, 2) >= 2 },
      { id: 'w3_d8_t1', label: 'D8 Tribute 1 (Unlocks Infernal Ores & Bars)', autoCheck: s => legTrib(s, 7) >= 1 },
      { id: 'w3_d8_t2', label: 'D8 Tribute 2 (Unlocks Infernal Fish)', autoCheck: s => legTrib(s, 7) >= 2 },
      { id: 'w3_d4_t2', label: 'D4 Tribute 2 (Star income)', autoCheck: s => legTrib(s, 3) >= 2 },
      { id: 'w3_d5_gild', label: '[Optional] Gild Radioactive Slug', autoCheck: s => legCard(s, 4) >= 2 },
      { id: 'w3_d9_t1', label: '[Optional] Storm Serpent (D9) + Tribute 1', autoCheck: s => legTrib(s, 8) >= 1 },
      { id: 'w3_bh12', label: 'Black Hole 6–12', autoCheck: s => (s.black_hole_level || 0) >= 12 },
      { id: 'w3_why_stars_3', label: '3/3 Why Are There Stars In My Mining Game', autoCheck: s => skillLv(s, 61) >= 3 },
      { id: 'w3_frog_frenzy_3', label: '3/3 Frog Frenzy skill', autoCheck: s => skillLv(s, 59) >= 3 },
      { id: 'w3_butterfly_unlock', label: 'Unlock Butterfly Pet (D9T1 or BH12)', autoCheck: s => (s.pet_array?.[14] || 0) >= 1 },
      { id: 'w3_butterfly_skin', label: 'Buy Butterfly Skin — Unlocks Infernal Pets', autoCheck: s => (s.pet_skin_set_a_array?.[14] || 0) >= 1 },
      { id: 'w3_bh13', label: 'Black Hole 13 — Golden Primal Meat', autoCheck: s => (s.black_hole_level || 0) >= 13 },
      { id: 'w3_ob66', label: 'Obelisk 66', autoCheck: s => (s.obelisk_level || 0) >= 66 },
      { id: 'w3_arch_asc', label: 'Ascend Archaeology (after Dino Quest 9–10 & relics maxed)', autoCheck: s => (s.idols_array || []).slice(24).some(v => v > 0) },
    ],
  },
  {
    id: 'w3_side',
    title: 'Side Quests — Do at Recommended Breakpoints',
    items: [
      { id: 'w3_sq_arch', label: 'Aphrodite 400–425: Switch Arch build to Max Luck, Max Str, rest Agility for Dino quest', autoCheck: s => (s.idols_array?.[20] || 0) >= 400 && (s.pet_quest_array?.[13] || 0) >= 9 },
      { id: 'w3_sq_inf_stars', label: '300m/hr offline stars (all items except candy): Buy Astral Forge (Infernal Stars)', autoCheck: s => skillLv(s, 54) >= 1 },
      { id: 'w3_sq_inf_veins', label: '1t/hr offline veins (all items): Buy Flaming Veins (Infernal Veins)', autoCheck: s => skillLv(s, 53) >= 1 },
    ],
  },
];

// ── HAYEZ'S WORLD 4 PREP CHECKLIST ───────────────────────────────────────────
export const W4_PREP_SECTIONS = [
  {
    id: 'w4p_enh',
    title: 'Fishing Enhancements',
    note: 'Things to finish before or right as you tackle World 4 (Hayez\'s checklist — not in strict order).',
    items: [
      { id: 'w4p_enh_multi', label: 'Fish Multiplier: 80+', autoCheck: s => enhLv(s, 0) >= 80 },
      { id: 'w4p_enh_poly', label: 'Poly Card Multi: 10+', autoCheck: s => enhLv(s, 9) >= 10 },
      { id: 'w4p_enh_rest', label: 'Everything else: Maxed', note: 'Check Fishing Enhancements in-game for remaining caps.' },
    ],
  },
  {
    id: 'w4p_trib',
    title: 'Fishing Tributes',
    items: [
      { id: 'w4p_trib_pre_d9t2', label: 'Everything before D9 Tribute 2 (D1–D8 T1/T2 + D9 T1)', autoCheck: s => [0, 1, 2, 3, 4, 5, 6, 7].every(i => legTrib(s, i) >= 2) && legTrib(s, 8) >= 1 },
      { id: 'w4p_trib_d9t2', label: 'D9 Tribute 2 (Storm Serpent — Golden Eye of Newt)', autoCheck: s => legTrib(s, 8) >= 2 },
    ],
  },
  {
    id: 'w4p_inf_fish',
    title: 'Infernal Fish (Manual Tracking)',
    note: 'Infernal card tier is not exported in JSON — click to track your progress.',
    items: [
      { id: 'w4p_if_d1', label: 'Rainbow Trout (D1)' },
      { id: 'w4p_if_d2', label: 'Dune\'s Eelworm (D2)' },
      { id: 'w4p_if_d3', label: 'Glacial Shellstealer (D3)' },
      { id: 'w4p_if_d4', label: 'Megalodon (D4)' },
      { id: 'w4p_if_d5', label: 'Nuclear / Radioactive Slug (D5)' },
      { id: 'w4p_if_d6', label: 'Cthulhu (D6)' },
      { id: 'w4p_if_d7', label: 'Glimmering Geoduck (D7)' },
      { id: 'w4p_if_d8', label: 'Laviathan (D8)' },
      { id: 'w4p_if_reg', label: 'All regular fish up to Dock 6' },
    ],
  },
  {
    id: 'w4p_chal_bh',
    title: 'Divine Challenges & Black Hole',
    items: [
      { id: 'w4p_dc9', label: 'Divine Challenge 9 (Divine Relic Caps +2)', autoCheck: s => chalLv(s, 34) >= 1 },
      { id: 'w4p_dc10', label: 'Divine Challenge 10 (Unlock Golden Starfruit)', autoCheck: s => chalLv(s, 35) >= 1 },
      { id: 'w4p_bh14', label: 'Black Hole 14', autoCheck: s => (s.black_hole_level || 0) >= 14 },
      { id: 'w4p_bh16', label: 'Black Hole 16', autoCheck: s => (s.black_hole_level || 0) >= 16 },
      { id: 'w4p_inf_veins', label: 'All Infernal Veins (W1–W3)' },
      { id: 'w4p_inf_stars', label: 'All Infernal Stars (W1–W3)' },
      { id: 'w4p_inf_ores', label: 'All Infernal Ores & Bars (W1–W3)' },
    ],
  },
  {
    id: 'w4p_inf_pets',
    title: 'Infernal Pets (Farming Tips)',
    note: 'Requires Butterfly Skin unlocked. Totem, Dino, and Duck all drop from veins — farm them together.',
    items: [
      { id: 'w4p_ip_dwarf', label: 'Dwarf', note: 'Prestige on Floor 43 after buying all pickaxe upgrades. Can work on Rabbit same time.' },
      { id: 'w4p_ip_rabbit', label: 'Rabbit', note: 'Prestige on Floor 42 after completing 2,500 contracts.' },
      { id: 'w4p_ip_happybot', label: 'Happybot', note: 'Auto XP bomb, spam Prestige button manually (faster than auto-prestige).' },
      { id: 'w4p_ip_axolotl', label: 'Axolotl', note: 'Obtained passively while farming Infernal Bars.' },
      { id: 'w4p_ip_nibbles', label: 'Mr. Nibbles', note: '100% on all fish in as many docks as possible. Use Sushi if impatient.' },
      { id: 'w4p_ip_crab', label: 'Crab', note: 'Fire max stack of Basic Bombs whenever near full. Bear Drone helps AFK.' },
      { id: 'w4p_ip_nagini', label: 'Nagini', note: 'Random chance from Golden Ore. Keep Lasagna active + Auto Bomb of Plenty.' },
      { id: 'w4p_ip_starfish', label: 'Starfish', note: 'Random chance from Super Stars. Keep Ice Cream active, stay on star floors.' },
      { id: 'w4p_ip_whale', label: 'Whale', note: 'Spend gems.' },
      { id: 'w4p_ip_lep', label: 'Leprechaun', note: 'Random chance from Rainbow Floors. Keep Lollipop active.' },
      { id: 'w4p_ip_penguin', label: 'Penguin', note: 'Random chance from Golden Floors. Avoid floors with lower Golden Floor chance.' },
      { id: 'w4p_ip_butterfly', label: 'Butterfly', note: 'Random chance from catching Frogs. Unlikely to finish pre-W4.' },
      { id: 'w4p_ip_totem', label: 'Totem', note: 'Golden Veins — farm together with Dino & Duck.' },
      { id: 'w4p_ip_dino', label: 'Dino', note: 'World 3 Veins — farm together with Totem & Duck.' },
      { id: 'w4p_ip_duck', label: 'Duck', note: 'Any Veins. If Totem & Dino are done, farm on Floor 1 with Spoon.' },
    ],
  },
  {
    id: 'w4p_inf_drones',
    title: 'Infernal Drones (10–20 Days RNG Avg per Drone)',
    note: 'Random chance while drone is equipped and fueled. Swap finished drones out to work on remaining ones.',
    items: [
      { id: 'w4p_id_bear', label: 'Bear', note: 'Pickaxe + Bomb Damage' },
      { id: 'w4p_id_chain', label: 'Chain', note: 'Golden Floor Multiplier' },
      { id: 'w4p_id_midas', label: 'Midas', note: 'Coal Capacity for more Coal Upgrades' },
      { id: 'w4p_id_frogger', label: 'Frogger', note: 'Lootfrog Loot' },
      { id: 'w4p_id_veinseeker', label: 'Veinseeker', note: 'Vein Income' },
      { id: 'w4p_id_starburst', label: 'Starburst', note: 'Supergiant Multi — recommended to get W4 Star Card ASAP.' },
      { id: 'w4p_id_elixir', label: 'Elixir', note: 'More Gem Income — should always be equipped.' },
      { id: 'w4p_id_void', label: 'Void', note: 'Void Portal Multiplier' },
      { id: 'w4p_id_angler', label: 'Angler', note: 'Tier 2 Dock Power' },
      { id: 'w4p_id_prism', label: 'Prism', note: 'Prismatic Floor Chance (don\'t bother pre-W4).' },
    ],
  },
];
