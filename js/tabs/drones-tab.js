// Drones Tab & Shared Loadouts Hub Renderer (All 7 Setups, 1–5 Slot Ladder, Coal Generator & 11 Suits)
import { UI } from '../data/ui-sprites.js';
import { DRONES, DRONE_SLOT_UNLOCKS } from '../data/drones.js';
import { fmt, fmtDuration, getWorldsUnlocked, getDroneSlotCount } from '../engine/format.js';
import { solveDroneLoadouts } from '../engine/drone-solver.js';
import { renderFullLoadoutSlots } from './drone-strip.js';

export function buildLoadoutsSectionHtml(state) {
  const s = state.exportData.stats || {};
  const model = solveDroneLoadouts(s, state.playMode);
  const {
    droneCount, canFuel, gameSpeed, curFloor, isOffline,
    hasMidasEnh, midasGrd, prismSuit, prismGrd, elixCritExp,
    realOre2x, realVein3x, realStar2x, realSS3x, realCoal3x, realBomb10x,
    curSpeedTrap, curGoldTrap, eqDrones, buffPills, nextSlotUnlock, setups,
  } = model;

  const priorityCount = setups.filter(x => x.neededNow).length;
  const visibleSetups = setups.filter(x => state.loadoutFilter === 'all' || x.neededNow);

  return `
    <section class="panel loadout-panel" id="sec-loadouts">
      <div class="sec-head">
        <div class="sec-title-wrap">
          <img class="sec-icon pixel" src="${UI.fuel}" alt="" />
          <div>
            <h2 class="sec-title">Drone Farming Loadouts & Live Multipliers</h2>
            <p class="sec-sub">Adapted to your ${droneCount}/5 unlocked drone ${droneCount === 1 ? 'slot' : 'slots'}${!canFuel ? ' (Pre-OB18 Unfueled Mode)' : ''}, banked buffs, and floor modifiers</p>
          </div>
        </div>
        <div class="meta-badges">
          <span class="badge badge-green">${droneCount} / 5 Active Slots${nextSlotUnlock ? ` (Next: ${nextSlotUnlock.title.split('—')[1].trim()})` : ' (Max 5/5)'}</span>
          ${s.obelisk_level >= 23 ? `<span class="badge ${hasMidasEnh ? 'badge-cyan' : 'badge-gold'}">Midas Star Enh: ${hasMidasEnh ? `Active (+${(0.5 + 0.5 * midasGrd).toFixed(1)}%)` : 'Locked (T2 Notice #20)'}</span>` : ''}
          ${s.obelisk_level >= 64 ? `<span class="badge ${prismGrd >= 20 ? 'badge-green' : 'badge-blocker'}">Prism: Suit ${prismSuit}/15 • Gr ${prismGrd}/25</span>` : ''}
        </div>
      </div>

      <div class="loadout-auditor" id="loadout-auditor">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.71rem;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:0.04em;">
              Export Loadout & Floor Check (Floor ${curFloor})
            </div>
            <div style="font-size:0.84rem;color:var(--text-main);margin-top:3px;line-height:1.4;">
              <strong>Equipped (${eqDrones.length}/${droneCount}):</strong>
              ${eqDrones.length
                ? eqDrones.map(d => `<span style="color:#bae6fd;font-weight:700;">${d.name}</span> (${canFuel ? `Gr ${s[d.key + '_fuel_grade'] || 0}${s['is_drone_' + d.key + '_equipped_and_fueled'] ? ' • Fueled' : ' • Unfueled'}` : `Suit Lv ${s.drones_suit_level_array?.[d.idx] || 1}`})`).join(' + ')
                : (droneCount === 0 ? 'None (Drones unlock at Obelisk 2)' : 'None Equipped')}
              • <strong>Floor ${curFloor}:</strong>
              ${curSpeedTrap
                ? `<span style="color:var(--crimson);">${curSpeedTrap.ore} (${curSpeedTrap.mod}) — move off this floor</span>`
                : (curGoldTrap
                  ? `<span style="color:var(--gold);">${curGoldTrap.ore} (${curGoldTrap.mod}) — fine for Veins, bad for Ores/Bars</span>`
                  : `<span style="color:var(--emerald);">Clean floor (no Speed or Golden-Floor penalties)</span>`)}
            </div>
          </div>
          <span class="badge badge-purple">True-Time Elixir/Lootbug Timers (@ ${gameSpeed.toFixed(2)}x Speed)</span>
        </div>

        <div class="elixir-strip">
          ${buffPills.map(b => {
            const banked = b.sec >= 7200;
            return `
              <span class="elixir-pill ${banked ? 'banked' : 'low'}" title="${banked ? 'Plenty of uptime banked — Elixir not needed solely for this buff.' : 'Low or expired — run Elixir Drone (or buy from Lootbugs) when you need this buff.'}">
                <img class="pixel" src="${b.icon}" alt="" />
                <span>${b.name}: <strong class="mono">${b.sec <= 0 ? '0s' : fmtDuration(b.sec)}</strong></span>
              </span>
            `;
          }).join('')}
        </div>

        <div style="font-size:0.75rem;color:var(--text-muted);line-height:1.4;">
          <strong>Buff Audit:</strong>
          ${!canFuel
            ? 'Drone Fuel unlocks at <strong>Obelisk 18</strong>. Until then, equip your best owned suits (Bomb Bear + Chain Bomber / Frogger) for free permanent suit bonuses.'
            : (realVein3x > 86400 && realOre2x > 86400
              ? `<strong>3x Vein (${fmtDuration(realVein3x)})</strong>, <strong>2x Ore (${fmtDuration(realOre2x)})</strong>, and <strong>2x Star (${fmtDuration(realStar2x)})</strong> are banked for weeks of real time. Drop Elixir during pure Vein or Bar grinds to run another multiplier/leveling drone (<strong>Prism</strong> or <strong>Chain</strong>), and keep Elixir fueled during Star & Gem/Coal grinds to replenish <strong>3x Super Star (${fmtDuration(realSS3x)})</strong>, <strong>3x Coal (${fmtDuration(realCoal3x)})</strong>, and <strong>10x Bomb (${realBomb10x <= 0 ? '0s' : fmtDuration(realBomb10x)})</strong>.`
              : (s.obelisk_level >= 23
                ? `Keep <strong>Elixir Drone fueled</strong> to build uptime on 3x Vein, 2x Ore, 3x Coal, and 3x Super Star buffs (Crit Multi: ${elixCritExp.toFixed(2)}x expected).`
                : 'Upgrade Coal Generator to Lv 16 and cap early Coal Upgrades before burning heavy drone fuel.'))}
        </div>
      </div>

      <div class="loadout-controls">
        <div class="world-tabs" style="margin-bottom:0;">
          <button class="tab-btn ${state.loadoutFilter === 'priority' ? 'active' : ''}" data-lf="priority">Active Save Setups (${priorityCount})</button>
          <button class="tab-btn ${state.loadoutFilter === 'all' ? 'active' : ''}" data-lf="all">All ${setups.length} Stage Setups (${setups.length})</button>
        </div>
        <div class="world-tabs" style="margin-bottom:0;">
          <button class="tab-btn ${state.playMode === 'online' ? 'active' : ''}" data-pm="online">Online Math (1.00x)</button>
          <button class="tab-btn ${state.playMode === 'offline' ? 'active' : ''}" data-pm="offline">Offline Math (0.85x Star/Vein • 0.92x Ore)</button>
        </div>
      </div>

      <div class="loadouts-grid" id="loadouts-grid">
        ${visibleSetups.map(ld => `
          <article class="loadout-card ${ld.neededNow ? 'needed-now' : 'future-stage'}" id="loadout-${ld.id}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
              <div>
                <span class="badge ${ld.neededNow ? 'badge-green' : 'badge-purple'}" style="margin-bottom:5px;">${ld.badge}</span>
                <h3 style="font-size:1rem;font-weight:700;color:var(--text-main);">${ld.title}</h3>
              </div>
              <span class="badge ${isOffline ? 'badge-gold' : 'badge-cyan'}">${isOffline ? 'Offline' : 'Online'}</span>
            </div>
            <div style="font-size:0.76rem;color:#bae6fd;line-height:1.38;">${ld.solves}</div>

            ${renderFullLoadoutSlots(ld.slots)}

            <div class="loadout-math">
              ${ld.math.map(m => `
                <div class="math-cell">
                  <span class="math-lbl">${m.lbl}</span>
                  <span class="math-val">${m.val}</span>
                </div>
              `).join('')}
            </div>

            <div class="loadout-floors">${ld.floors}</div>

            <div class="loadout-items">
              ${ld.items.map(it => `<span class="item-pill"><img class="pixel" src="${it.img}" alt="" /><span>${it.txt}</span></span>`).join('')}
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

export function bindLoadoutsEvents(rootEl, store) {
  rootEl.querySelectorAll('[data-lf]').forEach(btn => {
    btn.addEventListener('click', () => store.updateFilter({ loadoutFilter: btn.getAttribute('data-lf') }));
  });
  rootEl.querySelectorAll('[data-pm]').forEach(btn => {
    btn.addEventListener('click', () => store.updateFilter({ playMode: btn.getAttribute('data-pm') }));
  });
}

export function renderDronesTab(container, state, store) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const droneCount = getDroneSlotCount(s);
  const canFuel = ob >= 18;
  const owned = s.drones_suit_owned_array || [];
  const lvls = s.drones_suit_level_array || [];
  const activeCount = DRONES.filter(d => s[`is_drone_${d.key}_equipped`]).length;

  container.innerHTML = `
    <div class="tab-view">
      <!-- 1–5 Drone Slot Unlock Progression Ladder -->
      <section class="panel">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.droneCountIcon}" alt="" />
            <div>
              <h2 class="sec-title">Mining Drone Slots (${droneCount} / 5 Unlocked) & Coal Generator</h2>
              <p class="sec-sub">How all 5 simultaneous Mining Drone slots unlock across Worlds 1–4, plus Coal Generator stats</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-green">${activeCount} / ${droneCount} Drones Deployed</span>
            <span class="badge badge-cyan">Drone EXP Multi: ${(s.coal_drone_exp_multi || 1).toFixed(2)}x</span>
            <span class="badge badge-gold">Fuel Duration: ${(s.coal_fuel_duration_multi || 1).toFixed(2)}x • Save: ${s.coal_fuel_save_chance || 0}%</span>
          </div>
        </div>

        <div class="slot-ladder">
          ${DRONE_SLOT_UNLOCKS.map(sl => {
            const isOwned = droneCount >= sl.slot;
            const isNext = droneCount + 1 === sl.slot;
            return `
              <div class="slot-step ${isOwned ? 'owned' : (isNext ? 'next-slot' : 'locked-slot')}">
                <img class="pixel" src="${sl.icon}" alt="" />
                <div style="min-width:0;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="chk-mark ${isOwned ? 'is-done' : (isNext ? 'is-todo' : 'is-lock')}">${isOwned ? '✓ Unlocked' : (isNext ? '✗ Next Slot' : `W${sl.worldReq} / OB${sl.obReq}`)}</span>
                    <strong style="font-size:0.8rem;color:var(--text-main);">${sl.title}</strong>
                  </div>
                  <div style="font-size:0.72rem;color:var(--text-muted);margin-top:3px;line-height:1.34;">${sl.how}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div style="background:var(--bg-inset);border:1px solid var(--border-dim);border-radius:6px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:12px;">
            <img class="pixel" src="${UI.generatorAnim}" style="width:40px;height:40px;object-fit:contain;" alt="" />
            <div>
              <div style="font-weight:700;font-size:0.92rem;color:var(--text-main);">Coal Generator ${canFuel ? '(Active)' : '(Unlocks at Obelisk 18)'}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">
                Cycle: <strong style="color:var(--text-main);">${(s.coal_generation_seconds || 90).toFixed(1)}s</strong> •
                Capacity Multi: <strong style="color:var(--text-main);">${(s.coal_capacity_multi || 1).toFixed(2)}x</strong> (+${fmt((s.idols_array?.[21] || 0) * 50, 0)} Talos) •
                Milestones: <strong style="color:var(--gold);">Lv 16 (W1) → Lv 20 (W2) → Lv 30 (W3 Drone Infernal Cards)</strong>
              </div>
            </div>
          </div>
          <a class="wiki-link" href="https://shminer.miraheze.org/wiki/Drones#Generator" target="_blank" rel="noopener">Generator Cost Table ↗</a>
        </div>
      </section>

      <!-- Full Loadouts Hub -->
      ${buildLoadoutsSectionHtml(state)}

      <!-- All 11 Drone Suits -->
      <section class="panel">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnDrones}" alt="" />
            <div>
              <h2 class="sec-title">All 11 Drone Suits & Fuel Grades</h2>
              <p class="sec-sub">Suit upgrade levels (max 15 via Mechanical Evolution + Dionysus Coal Caps) and current fuel grades</p>
            </div>
          </div>
        </div>
        <div class="drones-grid">
          ${DRONES.map(d => {
            const isOwned = (owned[d.idx] || 0) >= 1;
            const suitLvl = lvls[d.idx] || 0;
            const eq = !!s[`is_drone_${d.key}_equipped`];
            const fueled = canFuel && !!s[`is_drone_${d.key}_equipped_and_fueled`];
            const grade = s[`${d.key}_fuel_grade`] || 0;
            const pct = Math.min(100, (grade / d.maxGrade) * 100);
            const blockerText = !isOwned ? (d.worldReq > worlds ? `Gated: W${d.worldReq} + OB${d.ob}` : `Req OB ${d.ob}`) : '';

            return `
              <div class="drone-card ${eq ? 'equipped' : ''} ${!isOwned ? 'locked' : ''}">
                <div class="drone-top">
                  <img class="drone-anim pixel" src="${d.img}" alt="${d.name}" />
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                      <span style="font-weight:700;font-size:0.92rem;color:var(--text-main);">${d.name}</span>
                      ${eq
                        ? `<span class="badge badge-green" style="font-size:0.65rem;padding:2px 7px;">${fueled ? 'FUELED' : 'EQUIPPED'}</span>`
                        : (isOwned
                          ? `<span class="badge" style="font-size:0.65rem;padding:2px 7px;">OWNED</span>`
                          : `<span class="badge badge-red" style="font-size:0.64rem;padding:2px 7px;">${blockerText}</span>`)}
                    </div>
                    <div style="font-size:0.72rem;color:var(--cyan);font-weight:600;margin-top:2px;">${d.role}</div>
                    <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;">
                      Suit Lv <strong>${suitLvl}/15</strong> • Grade <strong class="mono" style="color:var(--text-main);">${grade}</strong> / ${d.maxGrade}
                    </div>
                  </div>
                </div>
                <div class="bar-track" style="height:6px;">
                  <div class="bar-fill ${eq ? 'bar-green' : 'bar-cyan'}" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.38;">${d.buff}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  bindLoadoutsEvents(container, store);
}
