// Fishing Tab — Docks 1–11, Fish Cards & Tributes
import { UI } from '../data/ui-sprites.js';
import { DOCKS } from '../data/fishing.js';
import { fmt, getWorldsUnlocked } from '../engine/format.js';

export function renderFishingTab(container, state, store) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const fCards = s.fishing_regular_card_array || [];
  const legCards = s.fishing_legendary_card_levels_array || [];
  const tribs = s.fishing_legendary_tribute_levels_array || [];
  const totalDronePwr = (s.fishing_drone_capacity || 0) * (s.fishing_drone_power || 0) * (s.fishing_drone_multiplier || 1);

  const cardNames = ['None', 'Std', 'Gild', 'Poly', 'Inf'];
  const tribLabels = ['Uncaught', 'Caught', 'Tribute 1', 'Tribute 2'];

  container.innerHTML = `
    <div class="tab-view">
      <section class="box" id="sec-fishing">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnFishing}" alt="" />
            <span>Fishing Docks & Tributes (1–11)</span>
          </div>
          <div class="box-meta" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${state.hasSave ? `
              <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.72rem;color:var(--text-muted);cursor:pointer;">
                <input type="checkbox" id="chk-fishing-hide" ${state.hideCompleted ? 'checked' : ''} />
                <span>Hide T2 Done</span>
              </label>
              <span>Rod Power: <strong>${fmt(s.fishing_rod_power)}</strong></span>
              <span>Fish Drones: <strong>${s.fishing_drone_capacity || 0} (${fmt(totalDronePwr)} Pwr)</strong></span>
              <span>T2 Tributes: <strong>${tribs.filter(x => x >= 3).length}/11</strong></span>
            ` : `<span>Unlocks @ OB37 (World 2) • Docks 6–11 unlock in World 3 • Docks 10–11 Tributes require World 4</span>`}
          </div>
        </div>
        <div class="box-body">
          <div class="docks-grid" id="docks-grid">
            ${DOCKS.filter(d => !(state.hasSave && state.hideCompleted && (tribs[d.idx] || 0) >= 3)).map(d => {
              const lCard = legCards[d.idx] || 0;
              const tLvl = tribs[d.idx] || 0;
              const tribGated = state.hasSave && (d.tribWorld > worlds || ob < 37);
              const tribIcon = tLvl >= 3 ? UI.tribute2 : (tLvl === 2 ? UI.tribute1 : UI.tribute0);
              const maxDockPwr = ((s.fishing_rod_power || 0) + totalDronePwr) * (d.tier === 2 ? (s.fishing_tier2_dock_multi || 1) : 1);
              const lastFishPct = Math.min(999, Math.floor((maxDockPwr / d.fish[3].pwr) * 100));

              return `
                <div class="dock-card">
                  <div class="dock-banner" style="background-image:url('${d.dockImg}');">
                    <div>
                      <span class="tag ${tribGated ? 'tag-red' : ''}" style="margin-bottom:3px;">
                        Dock ${d.idx + 1} • ${!state.hasSave ? `Trib W${d.tribWorld}` : (ob < 37 ? 'Req OB37' : (d.tribWorld > worlds ? `Trib W${d.tribWorld} Gate` : `W${d.tribWorld}`))}
                      </span>
                      <div style="font-size:0.94rem;font-weight:700;color:#fff;">${d.name} — ${d.leg}</div>
                    </div>
                    <img class="dock-leg-img pixel ${state.hasSave && tLvl === 0 && lCard === 0 ? 'uncaught' : ''}" src="${d.legImg}" title="${d.leg}" alt="${d.leg}" />
                  </div>
                  <div class="dock-body">
                    ${state.hasSave ? `
                      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;gap:4px;">
                        <span style="display:flex;align-items:center;gap:5px;font-weight:600;color:${tLvl >= 3 ? 'var(--green)' : (tLvl > 0 ? 'var(--amber)' : 'var(--text-muted)')};">
                          ${tLvl > 0 ? `<img class="pixel" src="${tribIcon}" style="width:15px;height:15px;" alt="" />` : ''} ${tribLabels[tLvl]}
                        </span>
                        <span class="mono" style="font-size:0.7rem;color:var(--text-muted);">Leg Card: ${cardNames[lCard]} • 4th: ${lastFishPct}%</span>
                      </div>
                    ` : ''}
                    <div class="fish-row">
                      ${d.fish.map((f, fi) => {
                        const cTier = fCards[d.idx * 4 + fi] || 0;
                        return `
                          <div class="fish-slot ${state.hasSave ? `card-${cTier}` : ''}" title="${f.name} (Power Req: ${fmt(f.pwr)})">
                            <img class="pixel" src="${f.img}" alt="${f.name}" />
                            <div style="font-size:0.66rem;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;">${f.name.split(' ').pop()}</div>
                            <div class="fish-tier-tag">${state.hasSave ? cardNames[cTier] : fmt(f.pwr)}</div>
                          </div>
                        `;
                      }).join('')}
                    </div>
                    <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.35;margin-top:auto;">
                      <div style="color:${state.hasSave && tLvl >= 2 ? 'var(--green)' : 'var(--text-muted)'};"><strong>T1:</strong> ${d.t1}</div>
                      <div style="color:${state.hasSave && tLvl >= 3 ? 'var(--green)' : 'var(--text-muted)'};"><strong>T2:</strong> ${d.t2}</div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelector('#chk-fishing-hide')?.addEventListener('change', e => {
    store.updateFilter({ hideCompleted: !!e.target.checked });
  });
}
