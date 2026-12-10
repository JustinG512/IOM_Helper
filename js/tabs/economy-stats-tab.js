// Stats & JSON Tab — Economy Counters, Item Bag Timers & Raw ExportStats Table
import { UI } from '../data/ui-sprites.js';
import { ITEMS, STICKERS } from '../data/items-relics.js';
import { fmt, fmtDuration, arrSum } from '../engine/format.js';

export function renderEconomyStatsTab(container, state, store) {
  const s = state.exportData.stats || {};
  const stickers = s.stickers_array || [];
  const totalStickers = arrSum(stickers);
  const uptimes = s.item_uptime_array || [];
  const gs = Math.max(0.1, s.game_speed_multi || 1);

  container.innerHTML = `
    <div class="tab-view">
      ${state.hasSave ? `
        <section class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnStore}" alt="" />
              <span>Economy & Active Item Bag</span>
            </div>
          </div>
          <div class="box-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;padding:10px 12px;">
              <div style="font-weight:700;font-size:0.8rem;margin-bottom:6px;">Freebies, Stonks & Lootbugs</div>
              <div style="font-size:0.75rem;color:var(--text-muted);display:flex;flex-direction:column;gap:3px;">
                <div>Freebie: <strong style="color:var(--text);">${5 + (s.freebie_gems_bonus || 0)} Gems</strong> / ${s.freebie_cooldown_seconds || 600}s (Cap ${s.freebie_bank_cap || 2})</div>
                <div>5x Jackpot: <strong>${s.freebie_5x_chance || 0}%</strong> • Refresh: <strong>${s.freebie_refresh_chance || 0}%</strong></div>
                <div>Stonks: <strong>${(s.stonks_chance || 0).toFixed(2)}% (${(s.stonks_multi || 1).toFixed(2)}x)</strong> • Super: <strong>${s.super_stonks_chance || 0}%</strong></div>
                <div>Lootbugs: Cap <strong>${s.lootbug_bank_cap || 0}</strong> • Golden <strong>${s.lootbug_golden_chance || 0}%</strong> • <strong>${(s.lootbug_loot_multi || 1).toFixed(2)}x</strong></div>
              </div>
            </div>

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
