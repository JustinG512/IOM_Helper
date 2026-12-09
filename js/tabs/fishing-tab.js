// Fishing Docks, Cards & Tributes Tab (Docks 1–11)
import { UI } from '../data/ui-sprites.js';
import { DOCKS } from '../data/fishing.js';
import { fmt, getWorldsUnlocked } from '../engine/format.js';

export function renderFishingTab(container, state) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const fCards = s.fishing_regular_card_array || [];
  const legCards = s.fishing_legendary_card_levels_array || [];
  const tribs = s.fishing_legendary_tribute_levels_array || [];
  const totalDronePwr = (s.fishing_drone_capacity || 0) * (s.fishing_drone_power || 0) * (s.fishing_drone_multiplier || 1);

  const cardNames = ['None', 'Std', 'Gild', 'Poly', 'Inf'];
  const tribLabels = ['Uncaught', 'Caught (T0)', 'Tribute 1', 'Tribute 2 ★'];

  container.innerHTML = `
    <div class="tab-view">
      <section class="panel" id="sec-fishing">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnFishing}" alt="" />
            <div>
              <h2 class="sec-title">Fishing Docks, Cards & Tributes ${ob < 37 ? '(Unlocks at Obelisk 37)' : ''}</h2>
              <p class="sec-sub">Docks 1–11 catch odds, regular/legendary card tiers, and Tribute 1–2 World requirements</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-cyan">Rod Power: ${fmt(s.fishing_rod_power)}</span>
            <span class="badge badge-purple">${s.fishing_drone_capacity || 0} Drones (${fmt(totalDronePwr)} Pwr)</span>
            ${worlds >= 3 ? '<span class="badge badge-green">Docks 1–11 Catchable in W3</span>' : '<span class="badge badge-gold">Docks 6–11 Unlock in W3</span>'}
            ${worlds === 3 ? '<span class="badge badge-blocker">Docks 10 & 11 Tributes Gated by W4</span>' : ''}
          </div>
        </div>

        <div class="docks-grid" id="docks-grid">
          ${DOCKS.map(d => {
            const lCard = legCards[d.idx] || 0;
            const tLvl = tribs[d.idx] || 0;
            const tribGated = d.tribWorld > worlds || ob < 37;
            const tribIcon = tLvl >= 3 ? UI.tribute2 : (tLvl === 2 ? UI.tribute1 : UI.tribute0);
            const maxDockPwr = ((s.fishing_rod_power || 0) + totalDronePwr) * (d.tier === 2 ? (s.fishing_tier2_dock_multi || 1) : 1);
            const lastFishPct = Math.min(999, Math.floor((maxDockPwr / d.fish[3].pwr) * 100));

            return `
              <div class="dock-card ${tribGated ? 'trib-gated' : ''}">
                <div class="dock-banner" style="background-image:url('${d.dockImg}');">
                  <div>
                    <span class="badge ${tribGated ? 'badge-blocker' : ''}" style="font-size:0.64rem;padding:2px 7px;margin-bottom:3px;">
                      Dock ${d.idx + 1} • ${ob < 37 ? 'Req OB37' : (d.tribWorld > worlds ? `Tribs Gated by W${d.tribWorld}` : `Open in W${d.tribWorld}`)}
                    </span>
                    <div style="font-size:1.04rem;font-weight:700;color:#fff;">${d.name} — ${d.leg}</div>
                  </div>
                  <img class="dock-leg-img pixel ${tLvl === 0 && lCard === 0 ? 'uncaught' : ''}" src="${d.legImg}" title="${d.leg}" alt="${d.leg}" />
                </div>
                <div class="dock-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;gap:4px;">
                    <span style="display:flex;align-items:center;gap:5px;font-weight:700;color:${tLvl >= 3 ? 'var(--emerald)' : (tLvl > 0 ? 'var(--gold)' : '#93c5fd')};">
                      ${tLvl > 0 ? `<img class="pixel" src="${tribIcon}" style="width:16px;height:16px;" alt="" />` : ''} ${tribLabels[tLvl]}
                    </span>
                    <span class="badge" style="font-size:0.67rem;">Card: ${cardNames[lCard]} • 4th: ${lastFishPct}%</span>
                  </div>
                  <div class="fish-row">
                    ${d.fish.map((f, fi) => {
                      const cTier = fCards[d.idx * 4 + fi] || 0;
                      return `
                        <div class="fish-slot card-${cTier}" title="${f.name} (Power: ${fmt(f.pwr)}) — Card: ${cardNames[cTier]}">
                          <img class="pixel" src="${f.img}" alt="${f.name}" />
                          <div style="font-size:0.66rem;font-weight:600;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;">${f.name.split(' ').pop()}</div>
                          <div class="fish-tier-tag" style="color:${cTier === 4 ? '#ff8a65' : (cTier === 3 ? '#e9d5ff' : (cTier === 2 ? '#fde68a' : '#94a3b8'))};">${cardNames[cTier]}</div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                  <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.35;margin-top:auto;">
                    <div style="color:${tLvl >= 2 ? 'var(--emerald)' : (tribGated ? '#fca5a5' : 'var(--text-muted)')};"><strong>T1:</strong> ${d.t1}</div>
                    <div style="color:${tLvl >= 3 ? 'var(--emerald)' : (tribGated ? '#fca5a5' : '#fde68a')};"><strong>T2:</strong> ${d.t2}</div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;
}
