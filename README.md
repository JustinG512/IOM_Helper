# IOM Helper

A zero-build, native ES Modules save analyzer, World-gate checklist, Obelisk combat calculator, and `0–5` drone loadout planner for **Idle Obelisk Miner** (`OB1–75`, Worlds `1–4`).

## Highlights
- **Clean 0-Import Start**: Opens with no save pre-loaded. Paste your `EXPORTSTATS` JSON (or press `Ctrl+V` anywhere on the page), preview a World 1–4 stage, or browse all Wiki reference tables (`Drone Setups`, `Construct`, `Pets`, `Stargazing`, `Fishing`, `Archaeology`, `Skill Tree`, `Challenges`) directly.
- **Worlds 1–4 & `0–5` Drone Slot Support**:
  - Dynamically builds farming setups for `0`, `1`, `2`, `3`, `4`, or `5` unlocked drone slots, including **Pre-OB18 Unfueled Mode** and owned-suit checks.
  - Covers every progression stage from early World 1 (`OB1–18`) through World 4 & `OB70+` Arcanist.
- **Wiki-Audited Combat & Farming Math**:
  - De-duplicates active `item_uptime_array` buffs (`Hamburger`, `Primal Meat`, `Rock Cake`, `Coffee`, `Plums`, `Pike`, `Apple`) so exported `pickaxe_damage` snapshots are never double-counted against Obelisk armor.
  - Checks current floor modifiers (`-25%/-40%` Game Speed & Golden-Floor cap traps) and real-time banked Elixir/Lootbug buff timers.
- **Zero-Build GitHub Pages Architecture**:
  - Pure HTML, CSS, and browser ES Modules (`index.html`, `css/styles.css`, `js/data/`, `js/engine/`, `js/tabs/`).

## Local Usage & Verification
Serve the repository root with any static HTTP server:

```powershell
npx serve .
```

Run the Node verification suite (0-import mode, `0–5` drone saves across Worlds 1–4, and Wiki formula checks):

```powershell
node tests/verify-all.mjs
```

## Credits
Mechanics, formulas, and sprites sourced from the [Idle Obelisk Miner Wiki](https://shminer.miraheze.org/wiki/Obelisk_Miner_Wiki). *Idle Obelisk Miner* is developed by Checkbox Entertainment.
