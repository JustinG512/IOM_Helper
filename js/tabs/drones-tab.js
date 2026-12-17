// Drone Setups Tab — 1–5 Slot Unlocks, Live Farming Loadouts, Elixir Bank & 11 Drone Suits Table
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
    hasMidasEnh, midasGrd, prismSuit, prismGrd,
    curSpeedTrap, curGoldTrap, eqDrones, buffPills, setups,
  } = model;

  const effectiveFilter = !state.hasSave ? 'all' : state.loadoutFilter;
  const priorityCount = setups.filter(x => x.neededNow).length;
  const visibleSetups = setups.filter(x => effectiveFilter === 'all' || x.neededNow);

  return `
    <section class="box" id="sec-loadouts">
      <div class="box-head">
        <div class="box-title">
          <img class="pixel" src="${UI.fuel}" alt="" />
          <span>Drone Farming Loadouts</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${state.hasSave ? `
            <div class="seg-tabs">
              <button class="seg-btn ${effectiveFilter === 'priority' ? 'active' : ''}" data-lf="priority" type="button">Current Stage (${priorityCount})</button>
              <button class="seg-btn ${effectiveFilter === 'all' ? 'active' : ''}" data-lf="all" type="button">All Setups (${setups.length})</button>
            </div>
          ` : `<span class="tag">Showing all ${setups.length} stage setups</span>`}
          <div class="seg-tabs">
            <button class="seg-btn ${state.playMode === 'online' ? 'active' : ''}" data-pm="online" type="button">Online (1.0x)</button>
            <button class="seg-btn ${state.playMode === 'offline' ? 'active' : ''}" data-pm="offline" type="button">Offline (0.85x / 0.92x)</button>
          </div>
        </div>
      </div>

      <div class="box-body" style="display:flex;flex-direction:column;gap:12px;">
        ${state.hasSave ? `
          <div style="display:flex;flex-direction:column;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;font-size:0.78rem;">
              <div>
                <span style="color:var(--text-muted);">Equipped (${eqDrones.length}/${droneCount}):</span>
                <strong>${eqDrones.length
                  ? eqDrones.map(d => `${d.name} (${canFuel ? `Gr ${s[d.key + '_fuel_grade'] || 0}${s['is_drone_' + d.key + '_equipped_and_fueled'] ? ' fueled' : ' unfueled'}` : `Suit ${s.drones_suit_level_array?.[d.idx] || 1}`})`).join(', ')
                  : (droneCount === 0 ? 'None (OB2 unlock)' : 'None')}</strong>
                <span style="color:var(--text-dim);margin:0 6px;">|</span>
                <span style="color:var(--text-muted);">Floor ${curFloor}:</span>
                ${curSpeedTrap
                  ? `<span style="color:var(--red);font-weight:600;">${curSpeedTrap.ore} (${curSpeedTrap.mod}) — move floor</span>`
                  : (curGoldTrap
                    ? `<span style="color:var(--amber);font-weight:600;">${curGoldTrap.ore} (${curGoldTrap.mod}) — Veins only</span>`
                    : `<span style="color:var(--green);font-weight:600;">Clean floor</span>`)}
              </div>
              <div class="box-meta">
                ${s.obelisk_level >= 23 ? `<span>Midas Enh: <strong>${hasMidasEnh ? `+${(0.5 + 0.5 * midasGrd).toFixed(1)}%` : 'Locked'}</strong></span>` : ''}
                ${s.obelisk_level >= 64 ? `<span>Prism: <strong>Suit ${prismSuit}/15 • Gr ${prismGrd}/25</strong></span>` : ''}
                <span>Real-Time @ <strong>${gameSpeed.toFixed(2)}x</strong></span>
              </div>
            </div>
            <div class="elixir-grid">
              ${buffPills.map(b => `
                <div class="elixir-cell ${b.sec >= 7200 ? 'banked' : 'low'}">
                  <span style="display:inline-flex;align-items:center;gap:5px;color:var(--text-muted);">
                    <img class="pixel" src="${b.icon}" alt="" /> ${b.name}
                  </span>
                  <strong class="mono">${b.sec <= 0 ? '0s' : fmtDuration(b.sec)}</strong>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="loadouts-list" id="loadouts-grid">
          ${visibleSetups.map(ld => `
            <article class="loadout-card ${state.hasSave && ld.neededNow ? 'needed-now' : ''}" id="loadout-${ld.id}">
              <div class="loadout-head">
                <div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <h3 style="font-size:0.9rem;font-weight:700;color:var(--text);">${ld.title}</h3>
                    <span class="tag ${state.hasSave && ld.neededNow ? 'tag-green' : ''}">${ld.badge}</span>
                  </div>
                  <div style="font-size:0.75rem;color:var(--text-muted);margin-top:3px;">${ld.solves}</div>
                </div>
                <span class="tag">${isOffline ? 'Offline' : 'Online'}</span>
              </div>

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
                ${ld.contractGoal ? `
                  <a class="item-pill" href="#contracts" data-jump-contracts="${ld.contractGoal}" style="border-color:#705528;color:var(--amber);text-decoration:none;font-weight:600;">
                    <img class="pixel" src="${UI.btnContracts}" alt="" /><span>Contracts: ${ld.contractLabel} →</span>
                  </a>
                ` : ''}
              </div>
            </article>
          `).join('')}
        </div>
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
  rootEl.querySelectorAll('[data-jump-contracts]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      store.jumpToContracts(link.getAttribute('data-jump-contracts'));
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) {}
      }
    });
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

  // Ensure jumped loadout is visible if coming from Overview
  if (state.pendingLoadoutId && state.hasSave && state.loadoutFilter !== 'all') {
    const solved = solveDroneLoadouts(s, state.playMode);
    const match = solved.setups.find(x => x.id === state.pendingLoadoutId);
    if (match && !match.neededNow) {
      state.loadoutFilter = 'all';
    }
  }

  container.innerHTML = `
    <div class="tab-view">
      <!-- 1. 1–5 Drone Slot Unlock Table & Coal Generator Strip -->
      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.droneCountIcon}" alt="" />
            <span>Drone Slots (${state.hasSave ? `${droneCount} / 5 Unlocked` : 'Slots 1–5'}) & Coal Generator</span>
          </div>
          <div class="box-meta">
            <span>EXP Multi: <strong>${(s.coal_drone_exp_multi || 1).toFixed(2)}x</strong></span>
            <span>Fuel Dur: <strong>${(s.coal_fuel_duration_multi || 1).toFixed(2)}x</strong></span>
            <span>Fuel Save: <strong>${s.coal_fuel_save_chance || 0}%</strong></span>
          </div>
        </div>
        <div class="slot-table">
          ${DRONE_SLOT_UNLOCKS.map(sl => {
            const isOwned = state.hasSave && droneCount >= sl.slot;
            const isNext = state.hasSave && droneCount + 1 === sl.slot;
            return `
              <div class="slot-cell ${isNext ? 'is-next' : (state.hasSave && !isOwned ? 'is-locked' : '')}">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <strong style="font-size:0.78rem;color:var(--text);">Slot ${sl.slot}</strong>
                  ${state.hasSave
                    ? `<span class="chk-mark ${isOwned ? 'is-done' : (isNext ? 'is-todo' : 'is-lock')}">${isOwned ? '✓ Owned' : (isNext ? '✗ Next' : `W${sl.worldReq}`)}</span>`
                    : `<span class="tag">W${sl.worldReq} • OB${sl.obReq}</span>`}
                </div>
                <div style="font-size:0.75rem;font-weight:600;color:var(--amber);">${sl.title.split('—')[1]?.trim() || sl.title}</div>
                <div style="font-size:0.71rem;color:var(--text-muted);line-height:1.33;">${sl.how}</div>
              </div>
            `;
          }).join('')}
        </div>
        <div style="padding:9px 13px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:0.76rem;color:var(--text-muted);">
          <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
            <img class="pixel" src="${UI.generatorAnim}" style="width:22px;height:22px;object-fit:contain;" alt="" />
            <strong style="color:var(--text);">Coal Generator ${state.hasSave ? (canFuel ? '(Active)' : '(Unlocks @ OB18)') : '(OB18)'}:</strong>
            <span>Cycle <strong class="mono" style="color:var(--text);">${(s.coal_generation_seconds || 90).toFixed(1)}s</strong></span>
            <span>• Cap Multi <strong class="mono" style="color:var(--text);">${(s.coal_capacity_multi || 1).toFixed(2)}x</strong> (+${fmt((s.idols_array?.[21] || 0) * 50, 0)} Talos)</span>
            <span>• Benchmarks: Lv 16 (W1) → Lv 20 (W2) → Lv 30 (W3 Drone Infernal Cards)</span>
          </div>
          <a class="wiki-link" href="https://shminer.miraheze.org/wiki/Drones#Generator" target="_blank" rel="noopener">Generator Table ↗</a>
        </div>
      </section>

      <!-- 2. Farming Loadouts -->
      ${buildLoadoutsSectionHtml(state)}

      <!-- 3. All 11 Drone Suits Reference & Save Table -->
      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnDrones}" alt="" />
            <span>Drone Suits & Fuel Grades (11)</span>
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Drone</th>
                <th>Role</th>
                <th>Unlock</th>
                <th>Suit Lv</th>
                <th>Fuel Grade</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              ${DRONES.map(d => {
                const isOwned = (owned[d.idx] || 0) >= 1;
                const suitLvl = lvls[d.idx] || 0;
                const eq = !!s[`is_drone_${d.key}_equipped`];
                const fueled = canFuel && !!s[`is_drone_${d.key}_equipped_and_fueled`];
                const grade = s[`${d.key}_fuel_grade`] || 0;
                const lockedRow = state.hasSave && !isOwned;
                return `
                  <tr class="${lockedRow ? 'row-locked' : ''}">
                    <td style="white-space:nowrap;">
                      <div style="display:flex;align-items:center;gap:8px;">
                        <img class="pixel" src="${d.img}" style="width:24px;height:24px;object-fit:contain;" alt="${d.name}" />
                        <strong style="color:var(--text);">${d.name}</strong>
                        ${eq ? `<span class="tag tag-green">${fueled ? 'Fueled' : 'Equipped'}</span>` : ''}
                      </div>
                    </td>
                    <td style="color:var(--steel);white-space:nowrap;">${d.role}</td>
                    <td class="mono" style="white-space:nowrap;">W${d.worldReq} • OB${d.ob}</td>
                    <td class="mono">${state.hasSave ? `${suitLvl} / 15` : 'Max 15'}</td>
                    <td class="mono">${state.hasSave ? `${grade} / ${d.maxGrade}` : `Max ${d.maxGrade}`}</td>
                    <td style="color:var(--text-muted);font-size:0.74rem;">${d.buff}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  bindLoadoutsEvents(container, store);

  if (state.pendingLoadoutId) {
    const targetId = state.pendingLoadoutId;
    state.pendingLoadoutId = null;
    const targetEl = container.querySelector('#loadout-' + targetId);
    if (targetEl && typeof targetEl.scrollIntoView === 'function') {
      setTimeout(() => {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.classList.remove('pulse-target');
        targetEl.classList.add('pulse-target');
      }, 25);
    }
  }
}
