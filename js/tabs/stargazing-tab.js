// Stargazing Tab — 23 Constellations Table & 30 Black Hole Upgrades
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

  container.innerHTML = `
    <div class="tab-view">
      <section class="box" id="sec-stargazing">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnStargazing}" alt="" />
            <span>Constellations (23)</span>
          </div>
          <div class="box-meta">
            ${state.hasSave ? `
              <span>Telescope: <strong>${teleLvl}/23</strong></span>
              <span>All Star: <strong>${(s.all_star_multi || 1).toFixed(2)}x</strong></span>
              <span>Supernova: <strong>${s.star_supernova_chance || 0}% (${fmt(s.star_supernova_multi)}x)</strong></span>
            ` : `<span>Unlocks @ OB23 • Constellations 19–23 require World 4 Veins</span>`}
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Constellation</th>
                <th>World / Vein</th>
                <th>Floors</th>
                <th>Level</th>
                <th>Bonus</th>
              </tr>
            </thead>
            <tbody>
              ${STARS.map(st => {
                const lvl = sLvls[st.idx] || 0;
                const unlocked = lvl > 0;
                const gated = state.hasSave && !unlocked && (st.worldReq > worlds || ob < 23);
                return `
                  <tr class="${state.hasSave && !unlocked ? 'row-locked' : ''}">
                    <td class="mono">${st.idx + 1}</td>
                    <td style="white-space:nowrap;">
                      <div style="display:flex;align-items:center;gap:8px;">
                        <img class="pixel" src="${st.img}" style="width:22px;height:22px;object-fit:contain;" alt="${st.name}" />
                        <strong style="color:var(--text);">${st.name}</strong>
                      </div>
                    </td>
                    <td style="white-space:nowrap;font-size:0.74rem;color:var(--text-muted);">W${st.worldReq} • ${st.teleVein}</td>
                    <td class="mono" style="font-size:0.73rem;">${st.floors.join(', ')}</td>
                    <td class="mono" style="white-space:nowrap;">
                      ${!state.hasSave
                        ? `Max ${st.maxCap}`
                        : (unlocked
                          ? `<span class="tag ${lvl >= st.maxCap ? 'tag-steel' : 'tag-green'}">${lvl} / ${st.maxCap}</span>`
                          : `<span class="tag ${gated ? 'tag-red' : ''}">${ob < 23 ? 'OB23' : (gated ? `W${st.worldReq} Gate` : 'Locked')}</span>`)}
                    </td>
                    <td style="font-size:0.74rem;color:var(--text-muted);">${st.perk}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.blackHole}" alt="" />
            <span>Black Hole Upgrades (${state.hasSave ? `Lv ${bh} / 30` : '1–30'})</span>
          </div>
          <a class="wiki-link" href="https://shminer.miraheze.org/wiki/Stargazing#Black_Hole" target="_blank" rel="noopener">Wiki Costs ↗</a>
        </div>
        <div class="box-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:7px;">
            ${BLACK_HOLE.map(b => {
              const done = state.hasSave && bh >= b.lvl;
              const isNext = state.hasSave && worlds >= 3 && b.lvl === bh + 1;
              return `
                <div style="padding:7px 9px;border-radius:2px;background:${isNext ? '#1c241d' : 'var(--bg-inset)'};border:1px solid ${done ? '#2e6137' : (isNext ? 'var(--green)' : 'var(--border)')};display:flex;align-items:center;gap:8px;">
                  <img class="pixel" src="${b.img || UI.blackHole}" style="width:22px;height:22px;object-fit:contain;" alt="" />
                  <div style="font-size:0.73rem;">
                    <div style="display:flex;align-items:center;gap:5px;">
                      ${state.hasSave ? `<span class="chk-mark ${done ? 'is-done' : (isNext ? 'is-todo' : 'is-lock')}">${done ? '✓' : (isNext ? 'Next' : `Lv ${b.lvl}`)}</span>` : `<span class="tag">Lv ${b.lvl}</span>`}
                      <strong style="color:var(--text);">BH ${b.lvl}</strong>
                    </div>
                    <div style="color:var(--text-muted);margin-top:2px;">${b.name}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}
