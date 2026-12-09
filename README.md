# IOM Planner — Idle Obelisk Miner Save Analyzer & Loadout Planner

A zero-build, native ES Modules progression planner, World-gate blocker analyzer, Obelisk combat simulator, and `0–5` drone loadout solver for **Idle Obelisk Miner** (`OB1–75`, Worlds `1–4`).

## Features
- **Instant `EXPORTSTATS` Paste-to-Reset**: In Idle Obelisk Miner, open **Stats → Export Stats** (or redeem code `EXPORTSTATS`) and press `Ctrl+V` anywhere on the page. All tabs, active Item Bag buff states, and multipliers immediately reset to match your save.
- **Universal `OB1–75` & `0–5` Drone Support**:
  - Dynamically solves drone loadouts for **`0`, `1`, `2`, `3`, `4`, or `5` unlocked drone slots**, including **Pre-OB18 Unfueled Mode** and owned-suit checks.
  - Covers all 6 progression eras (`Early W1`, `W1→W2 Gate`, `W2→W3 Gate`, `Mid W3 & 4th Drone`, `Late W3→W4 Gate`, and `World 4 & OB70 Arcanist`).
- **Wiki-Audited Combat & Farming Math**:
  - De-duplicates active `item_uptime_array` buffs (`Hamburger`, `Primal Meat`, `Rock Cake`, `Coffee`, `Plums`, `Pike`, `Apple`) so exported `pickaxe_damage` snapshots are never double-counted against Obelisk armor.
  - Live floor-modifier checks (`-25%/-40%` Game Speed & Golden-Floor cap traps) and real-time banked Elixir/Lootbug buff auditing.
- **Zero-Build GitHub Pages Architecture**:
  - Pure HTML + CSS + Browser ES Modules (`index.html`, `css/styles.css`, `js/data/`, `js/engine/`, `js/tabs/`). No bundler or `node_modules` required.

## Running Locally & Testing
Serve the root folder with any static HTTP server (for browser ES module imports):

```powershell
npx serve .
```

Run the automated Node verification suite across all 7 stage presets (`OB1` 0-Drone through `OB71` 5-Drone):

```powershell
node tests/verify-all.mjs
```

## Credits
Game mechanics, formulas, and sprites sourced from the [Idle Obelisk Miner Wiki](https://shminer.miraheze.org/wiki/Obelisk_Miner_Wiki). *Idle Obelisk Miner* is developed by Checkbox Entertainment.
