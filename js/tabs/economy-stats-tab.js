// Stats, Gem Income/Spending Planner, Save History Diff & Raw JSON Inspector Tab
import { UI } from '../data/ui-sprites.js';
import { ITEMS, STICKERS } from '../data/items-relics.js';
import { fmt, fmtDuration, arrSum } from '../engine/format.js';
import { buildSaveSnapshot, computeProgressDiff, computeGemEconomy } from '../engine/history-gems.js';

export function renderEconomyStatsTab(container, state, store) {
  const s = state.exportData.stats || {};
  const stickers = s.stickers_array || [];
  const totalStickers = arrSum(stickers);
  const uptimes = s.item_uptime_array || [];
  const gs = Math.max(0.1, s.game_speed_multi || 1);

  const gemModel = state.hasSave ? computeGemEconomy(s) : null;
  const hist = state.history || [];
  const curSnap = state.hasSave ? buildSaveSnapshot(state.exportData) : null;
  const prevSnap = hist.length >= 2 ? hist[1] : (hist.length === 1 && state.activePresetKey !== 'user' ? hist[0] : null);
  const diff = (curSnap && prevSnap) ? computeProgressDiff(curSnap, prevSnap) : null;

  container.innerHTML = `
    <div class="tab-view">
      ${state.hasSave && gemModel ? `
        <!-- 1. GEM INCOME & SPENDING PRIORITY PLANNER -->
        <section class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnStore}" alt="" />
              <span>Gem Income & Spending Priority</span>
            </div>
            <div class="box-meta">
              <span>Est. Total: <strong style="color:var(--green);">${fmt(gemModel.totalGemsHr, 0)}/hr</strong></span>
              <span>Daily: <strong>${fmt(gemModel.totalGemsDay, 0)}/day</strong></span>
            </div>
          </div>
          <div class="box-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="stat-cells" style="border:1px solid var(--border);border-radius:2px;">
              <div class="stat-cell">
                <div class="stat-lbl">Freebies (${5 + (s.freebie_gems_bonus || 0)}G / ${s.freebie_cooldown_seconds || 600}s)</div>
                <div class="stat-val">${fmt(gemModel.freebieGemsHr, 0)}/hr</div>
                <div class="stat-sub">5x: ${s.freebie_5x_chance || 0}% • Ref: ${s.freebie_refresh_chance || 0}%</div>
              </div>
              <div class="stat-cell">
                <div class="stat-lbl">Stonks Procs</div>
                <div class="stat-val">${fmt(gemModel.stonksGemsHr, 0)}/hr</div>
                <div class="stat-sub">${(s.stonks_chance || 0).toFixed(2)}% • ${(s.stonks_multi || 1).toFixed(2)}x • Super ${s.super_stonks_chance || 0}%</div>
              </div>
              <div class="stat-cell">
                <div class="stat-lbl">Lootbugs (Active)</div>
                <div class="stat-val">${fmt(gemModel.lootbugGemsHr, 0)}/hr</div>
                <div class="stat-sub">Cap ${s.lootbug_bank_cap || 0} • Gold ${s.lootbug_golden_chance || 0}% • 3x ${s.lootbug_triple_chance || 0}%</div>
              </div>
              <div class="stat-cell">
                <div class="stat-lbl">Frogger / Lootfrogs</div>
                <div class="stat-val">${fmt(gemModel.frogGemsHr, 0)}/hr</div>
                <div class="stat-sub">Caught ${fmt(s.lootfrogs_caught, 0)} • 3x ${s.lootfrog_triple_spawn_chance || 0}%</div>
              </div>
            </div>

            ${gemModel.sinks.length ? `
              <div class="data-table-wrap" style="border:1px solid var(--border);border-radius:2px;">
                <table class="data-table">
                  <thead>
                    <tr><th>Priority</th><th>Recommended Gem Sink</th><th>Est. Cost</th><th>Time @ Rate</th><th>Why</th></tr>
                  </thead>
                  <tbody>
                    ${gemModel.sinks.map(sk => {
                      const hrs = gemModel.totalGemsHr > 0 ? sk.cost / gemModel.totalGemsHr : 0;
                      const timeStr = hrs >= 24 ? `${(hrs / 24).toFixed(1)}d` : `${hrs.toFixed(1)}h`;
                      return `
                        <tr>
                          <td><span class="tag ${sk.priority === 'High' ? 'tag-amber' : ''}">${sk.priority}</span></td>
                          <td class="cell-nowrap"><strong>${sk.name}</strong></td>
                          <td class="mono cell-nowrap">${fmt(sk.cost, 0)} Gems</td>
                          <td class="mono cell-nowrap cell-muted">${hrs > 0 ? timeStr : '—'}</td>
                          <td class="cell-muted">${sk.why}</td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}
          </div>
        </section>

        <!-- 2. SAVE HISTORY & PROGRESS DIFF -->
        <section class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnObelisk}" alt="" />
              <span>Save History & Progress Diff (${hist.length}/10 Snapshots)</span>
            </div>
            ${hist.length > 0 ? `<button class="btn btn-quiet" id="btn-clear-hist" type="button">Clear History</button>` : ''}
          </div>
          <div class="box-body" style="display:flex;flex-direction:column;gap:10px;">
            ${diff ? `
              <div class="stat-cells" style="border:1px solid var(--border);border-radius:2px;">
                <div class="stat-cell">
                  <div class="stat-lbl">Pickaxe Dmg Change</div>
                  <div class="stat-val" style="color:${diff.pickaxePct >= 0 ? 'var(--green)' : 'var(--red)'};">${diff.pickaxePct >= 0 ? '+' : ''}${diff.pickaxePct.toFixed(1)}%</div>
                  <div class="stat-sub">Elapsed: ${diff.elapsedHrs >= 1 ? `${diff.elapsedHrs.toFixed(1)}h` : `${Math.round(diff.elapsedHrs * 60)}m`}</div>
                </div>
                <div class="stat-cell">
                  <div class="stat-lbl">Relic Chests Gained</div>
                  <div class="stat-val">+${fmt(Math.max(0, diff.dRelics), 0)}</div>
                  <div class="stat-sub">${diff.relicsPerHr !== null ? `${fmt(Math.max(0, diff.relicsPerHr), 0)}/hr` : '—'}</div>
                </div>
                <div class="stat-cell">
                  <div class="stat-lbl">Drone / Star / Pet Gains</div>
                  <div class="stat-val">+${diff.dDroneGrades} Gr • +${diff.dStarLvls} ★</div>
                  <div class="stat-sub">Pets: +${diff.dPetLvls} • Wkshp: +${diff.dWkRanks}</div>
                </div>
                <div class="stat-cell">
                  <div class="stat-lbl">Lootfrogs & Milestones</div>
                  <div class="stat-val">+${fmt(Math.max(0, diff.dFrogs), 0)} Frogs</div>
                  <div class="stat-sub">OB +${diff.dOb} • BH +${diff.dBh} • WQ +${diff.dWq}</div>
                </div>
              </div>
            ` : `<div class="cell-muted">Paste a second ExportStats JSON later to automatically track deltas and per-hour rates between saves.</div>`}

            ${hist.length > 0 ? `
              <div class="data-table-wrap" style="border:1px solid var(--border);border-radius:2px;">
                <table class="data-table">
                  <thead>
                    <tr><th>#</th><th>Obelisk / World</th><th>Pickaxe Dmg</th><th>Relic Chests</th><th>Drone Grd</th><th>Stars</th><th>Frogs</th></tr>
                  </thead>
                  <tbody>
                    ${hist.map((h, i) => `
                      <tr>
                        <td class="mono">${i === 0 ? 'Latest' : `-${i}`}</td>
                        <td class="mono">OB${h.ob} • W${h.worlds} • F${h.floor}</td>
                        <td class="mono">${fmt(h.pickaxe)}</td>
                        <td class="mono">${fmt(h.relics, 0)}</td>
                        <td class="mono">${h.droneGrades}</td>
                        <td class="mono">${h.starLvls}</td>
                        <td class="mono">${fmt(h.frogs, 0)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}
          </div>
        </section>

        <!-- 3. PERMANENT FOODS, STICKERS & ITEM BAG -->
        <section class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnStore}" alt="" />
              <span>Permanent Foods, Stickers & Active Item Bag</span>
            </div>
          </div>
          <div class="box-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;padding:10px 12px;">
              <div style="font-weight:700;font-size:0.8rem;margin-bottom:6px;">Lootfrogs & Permanent Foods</div>
              <div style="font-size:0.75rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
                <div>Frogs: <strong style="color:var(--green);">${fmt(s.lootfrogs_caught, 0)}</strong> • Golden: <strong style="color:var(--amber);">${fmt(s.golden_lootfrogs_caught, 0)}</strong> (Cap ${s.lootfrog_capacity || 5})</div>
                <div>Pizzas: <strong style="color:var(--text);">${fmt(s.pizzas_eaten, 0)}</strong> • Steaks: <strong style="color:var(--text);">${fmt(s.steak_eaten, 0)} / 500</strong></div>
                <div>Cosmic Candies: <strong>${fmt(s.candy_eaten, 0)} / 250</strong> • Lanterns: <strong>${s.lootfrog_lanterns_used || 0} / 25</strong></div>
              </div>
            </div>

            <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;padding:10px 12px;">
              <div style="font-weight:700;font-size:0.8rem;margin-bottom:6px;">Stickers (${totalStickers})</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${STICKERS.map(st => `
                  <span class="tag" title="${st.name}: ${st.effect}">
                    <img class="pixel" src="${st.img}" style="width:14px;height:14px;object-fit:contain;" alt="" /> ${stickers[st.idx] || 0}
                  </span>
                `).join('')}
              </div>
            </div>

            <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;padding:10px 12px;">
              <div style="font-weight:700;font-size:0.8rem;margin-bottom:6px;">Active Item Bag (Real-Time @ ${gs.toFixed(2)}x)</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:84px;overflow-y:auto;">
                ${ITEMS.filter(it => ((uptimes[it.idx] || 0) / gs) > 60).map(it => `
                  <span class="tag tag-steel" title="${it.name}">
                    <img class="pixel" src="${it.img}" style="width:14px;height:14px;object-fit:contain;" alt="" /> ${fmtDuration((uptimes[it.idx] || 0) / gs)}
                  </span>
                `).join('') || '<span style="font-size:0.74rem;color:var(--text-dim);">No active timed items</span>'}
              </div>
            </div>
          </div>
        </section>
      ` : ''}

      <section class="box" id="sec-economy">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnStats}" alt="" />
            <span>ExportStats Fields (${Object.keys(s).length})</span>
          </div>
          <input type="text" id="stat-search" class="search-input" placeholder="Filter stat keys..." value="${state.statQuery.replace(/"/g, '&quot;')}" />
        </div>
        <div class="stats-table-wrap">
          <table class="stats-table">
            <thead>
              <tr><th>Stat Key</th><th>Formatted</th><th>Raw Value</th></tr>
            </thead>
            <tbody id="stats-tbody">${buildRawTableRows(s, state.statQuery, state.hasSave)}</tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  container.querySelector('#btn-clear-hist')?.addEventListener('click', () => store.clearHistory());

  const searchInput = container.querySelector('#stat-search');
  const tbody = container.querySelector('#stats-tbody');
  if (searchInput && tbody) {
    searchInput.addEventListener('input', e => {
      store.statQuery = e.target.value;
      tbody.innerHTML = buildRawTableRows(s, store.statQuery, state.hasSave);
    });
  }
}

function buildRawTableRows(s, query, hasSave) {
  const keys = Object.keys(s).sort();
  const q = (query || '').toLowerCase();
  return keys.filter(k => !q || k.toLowerCase().includes(q)).map(k => {
    const v = s[k];
    const formatted = !hasSave
      ? (Array.isArray(v) ? `Array[${v.length}]` : typeof v)
      : (Array.isArray(v) ? `Array[${v.length}] (Sum: ${fmt(arrSum(v))})` : (typeof v === 'number' ? fmt(v) : String(v)));
    const rawStr = !hasSave ? '— (import save to inspect)' : (Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v));
    return `<tr>
      <td class="mono" style="color:var(--steel);font-weight:600;">${k}</td>
      <td class="mono" style="color:var(--text);">${formatted}</td>
      <td class="mono" style="color:var(--text-dim);max-width:440px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${rawStr.replace(/"/g, '&quot;')}">${rawStr}</td>
    </tr>`;
  }).join('');
}
