// Economy, Active Item Bag Timers & Raw ExportStats Inspector Tab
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
      <section class="panel" id="sec-economy">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnStore}" alt="" />
            <div>
              <h2 class="sec-title">Economy, Active Item Timers & Export Inspector</h2>
              <p class="sec-sub">Freebies, Stonks, Lootfrogs, Stickers, true-time active Item Bag timers, and full raw JSON table</p>
            </div>
          </div>
          <input type="text" id="stat-search" class="search-input" placeholder="Filter 210+ exported stats..." value="${state.statQuery.replace(/"/g, '&quot;')}" />
        </div>

        <div id="economy-cards" style="margin-bottom:16px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;">
            <div style="background:var(--bg-inset);border:1px solid var(--border-dim);border-radius:6px;padding:12px 14px;">
              <div style="font-weight:700;color:var(--text-main);margin-bottom:7px;font-size:0.86rem;">Freebies, Stonks & Lootbugs</div>
              <div style="font-size:0.76rem;color:var(--text-muted);display:flex;flex-direction:column;gap:4px;">
                <div>Freebie Pack: <strong style="color:var(--text-main);">${5 + (s.freebie_gems_bonus || 0)} Gems</strong> every <strong>${s.freebie_cooldown_seconds || 600}s</strong> (Cap: ${s.freebie_bank_cap || 2})</div>
                <div>5x Jackpot: <strong>${s.freebie_5x_chance || 0}%</strong> • Instant Refresh: <strong>${s.freebie_refresh_chance || 0}%</strong></div>
                <div>Stonks: <strong>${(s.stonks_chance || 0).toFixed(2)}% (${(s.stonks_multi || 1).toFixed(2)}x)</strong> • Super: <strong>${s.super_stonks_chance || 0}%</strong> • Ultra: <strong>${s.ultra_stonks_chance || 0}%</strong></div>
                <div>Lootbugs: Cap <strong>${s.lootbug_bank_cap || 0}</strong> • Golden <strong>${s.lootbug_golden_chance || 0}%</strong> • Multi <strong>${(s.lootbug_loot_multi || 1).toFixed(2)}x</strong></div>
              </div>
            </div>

            <div style="background:var(--bg-inset);border:1px solid var(--border-dim);border-radius:6px;padding:12px 14px;">
              <div style="font-weight:700;color:var(--text-main);margin-bottom:7px;font-size:0.86rem;">Lootfrogs & Permanent Foods</div>
              <div style="font-size:0.76rem;color:var(--text-muted);display:flex;flex-direction:column;gap:4px;">
                <div>Frogs Caught: <strong style="color:var(--emerald);">${fmt(s.lootfrogs_caught, 0)}</strong> • Golden: <strong style="color:var(--gold);">${fmt(s.golden_lootfrogs_caught, 0)}</strong> (Cap: ${s.lootfrog_capacity || 5})</div>
                <div>Yummy Pizzas: <strong style="color:var(--text-main);">${fmt(s.pizzas_eaten, 0)}</strong> (Cap 200 / 250G) • Steaks: <strong style="color:var(--text-main);">${fmt(s.steak_eaten, 0)} / 500</strong></div>
                <div>Cosmic Candies: <strong style="color:${(s.candy_eaten || 0) < 250 ? 'var(--gold)' : 'var(--emerald)'};">${fmt(s.candy_eaten, 0)} / 250</strong> • Lanterns: <strong style="color:${(s.lootfrog_lanterns_used || 0) < 25 ? 'var(--gold)' : 'var(--emerald)'};">${s.lootfrog_lanterns_used || 0} / 25</strong></div>
              </div>
            </div>

            <div style="background:var(--bg-inset);border:1px solid var(--border-dim);border-radius:6px;padding:12px 14px;">
              <div style="font-weight:700;color:var(--text-main);margin-bottom:7px;font-size:0.86rem;">Stickers (${totalStickers} Total)</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${STICKERS.map(st => `
                  <span class="badge" title="${st.name} Sticker: ${st.effect}" style="padding:3px 7px;font-size:0.71rem;">
                    <img class="pixel" src="${st.img}" alt="" /> ${stickers[st.idx] || 0}
                  </span>
                `).join('')}
              </div>
            </div>

            <div style="background:var(--bg-inset);border:1px solid var(--border-dim);border-radius:6px;padding:12px 14px;">
              <div style="font-weight:700;color:var(--text-main);margin-bottom:7px;font-size:0.86rem;">Active Item Bag Timers (Real-Time @ ${gs.toFixed(2)}x)</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:92px;overflow-y:auto;">
                ${ITEMS.filter(it => ((uptimes[it.idx] || 0) / gs) > 60).map(it => `
                  <span class="badge badge-cyan" style="font-size:0.69rem;padding:2px 6px;" title="${it.name}">
                    <img class="pixel" src="${it.img}" alt="" /> ${fmtDuration((uptimes[it.idx] || 0) / gs)}
                  </span>
                `).join('') || '<span style="font-size:0.75rem;color:var(--text-dim);">No active timed items</span>'}
              </div>
            </div>
          </div>
        </div>

        <div class="stats-table-wrap">
          <table class="stats-table">
            <thead>
              <tr><th>Stat Key</th><th>Formatted Value</th><th>Raw Value</th></tr>
            </thead>
            <tbody id="stats-tbody">${buildRawTableRows(s, state.statQuery)}</tbody>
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
      tbody.innerHTML = buildRawTableRows(s, store.statQuery);
    });
  }
}

function buildRawTableRows(s, query) {
  const keys = Object.keys(s).sort();
  const q = (query || '').toLowerCase();
  return keys.filter(k => !q || k.toLowerCase().includes(q)).map(k => {
    const v = s[k];
    const formatted = Array.isArray(v)
      ? `Array[${v.length}] (Sum: ${fmt(arrSum(v))})`
      : (typeof v === 'number' ? fmt(v) : String(v));
    const rawStr = Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v);
    return `<tr>
      <td class="mono" style="color:#93c5fd;font-weight:600;">${k}</td>
      <td class="mono" style="color:var(--text-main);">${formatted}</td>
      <td class="mono" style="color:var(--text-dim);max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${rawStr.replace(/"/g, '&quot;')}">${rawStr}</td>
    </tr>`;
  }).join('');
}
