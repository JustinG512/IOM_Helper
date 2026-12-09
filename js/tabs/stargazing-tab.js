// Stargazing & Black Hole Tab (23 Constellations & 30 Black Hole Upgrades)
import { UI } from '../data/ui-sprites.js';
import { STARS, BLACK_HOLE } from '../data/stargazing.js';
import { fmt, getWorldsUnlocked } from '../engine/format.js';

export function renderStargazingTab(container, state) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const sLvls = s.stars_star_level_array || [];
  const regUpg = s.stars_regular_upgrades_array || [];
  const teleLvl = regUpg[0] || 0;
  const bh = s.black_hole_level || 0;
  const bhSlice = BLACK_HOLE;

  container.innerHTML = `
    <div class="tab-view">
      <section class="panel" id="sec-stargazing">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnStargazing}" alt="" />
            <div>
              <h2 class="sec-title">Stargazing & Black Hole ${ob < 23 ? '(Unlocks at Obelisk 23)' : ''}</h2>
              <p class="sec-sub">23 Constellations (Telescope 19–23 require W4 Veins) and Black Hole 1–30 upgrades</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-cyan"><img class="pixel" src="${UI.telescope}" alt="" /> Telescope Lv ${teleLvl}/23 ${worlds < 4 ? '(Lv 19–23 W4 Gated)' : ''}</span>
            <span class="badge badge-gold">Supernova: ${s.star_supernova_chance || 0}% (${fmt(s.star_supernova_multi)}x)</span>
            <span class="badge">All Star Multi: ${(s.all_star_multi || 1).toFixed(2)}x</span>
          </div>
        </div>

        <div class="stars-grid" id="stars-grid">
          ${STARS.map(st => {
            const lvl = sLvls[st.idx] || 0;
            const unlocked = lvl > 0;
            const worldBlocked = !unlocked && (st.worldReq > worlds || ob < 23);
            const pct = Math.min(100, (lvl / st.maxCap) * 100);
            return `
              <div class="star-card ${!unlocked ? 'locked' : ''} ${lvl >= st.maxCap ? 'maxed' : ''}">
                <div class="star-top">
                  <img class="pixel" src="${st.img}" alt="${st.name}" />
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                      <span style="font-weight:700;font-size:0.88rem;color:var(--text-main);">${st.name}</span>
                      <span class="mono" style="font-size:0.71rem;font-weight:700;color:${unlocked ? 'var(--cyan)' : (worldBlocked ? 'var(--crimson)' : 'var(--gold)')};">
                        ${unlocked ? `Lv ${lvl}/${st.maxCap}` : (ob < 23 ? 'Req OB23' : (worldBlocked ? `W${st.worldReq} Gate` : `Tele ${st.idx + 1}`))}
                      </span>
                    </div>
                    <div style="font-size:0.68rem;color:${worldBlocked ? '#fda4af' : 'var(--purple)'};">
                      ${worldBlocked ? `Needs ${st.teleVein}` : `Floors: ${st.floors.join(' • ')}`}
                    </div>
                  </div>
                </div>
                <div class="bar-track" style="height:5px;">
                  <div class="bar-fill bar-purple" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.3;">${st.perk}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- All 30 Black Hole Levels -->
      <section class="panel">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.blackHole}" alt="" />
            <div>
              <h2 class="sec-title">Black Hole — Level ${bh} / 30 ${worlds < 3 ? '(Unlocks in World 3)' : ''}</h2>
              <p class="sec-sub">Uses W1–W3 Veins & Stars 1–17 only — push to at least BH14 (and BH15 for +40 Scorpio Cap) before World 4</p>
            </div>
          </div>
          <a class="wiki-link" href="https://shminer.miraheze.org/wiki/Stargazing#Black_Hole" target="_blank" rel="noopener">Wiki Black Hole Costs ↗</a>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:8px;">
          ${bhSlice.map(b => {
            const done = bh >= b.lvl;
            const isNext = worlds >= 3 && b.lvl === bh + 1;
            return `
              <div style="padding:9px 11px;border-radius:5px;background:${isNext ? '#17261e' : 'var(--bg-inset)'};border:1px solid ${done ? '#2a6a44' : (isNext ? 'var(--emerald)' : 'var(--border-dim)')};display:flex;align-items:center;gap:9px;">
                <img class="pixel" src="${b.img || UI.blackHole}" style="width:26px;height:26px;object-fit:contain;" alt="" />
                <div style="font-size:0.73rem;">
                  <div style="display:flex;align-items:center;gap:5px;">
                    <span class="chk-mark ${done ? 'is-done' : (isNext ? 'is-todo' : 'is-lock')}">${done ? '✓' : (isNext ? 'Next' : `Lv ${b.lvl}`)}</span>
                    <strong style="color:var(--text-main);">BH ${b.lvl}</strong>
                  </div>
                  <div style="color:var(--text-muted);line-height:1.25;margin-top:2px;">${b.name}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;
}
