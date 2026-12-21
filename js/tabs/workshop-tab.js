// Workshop Tab — World 1, 3 & 4 Workshop Upgrades (workshop_array[0..36])
import { UI } from '../data/ui-sprites.js';
import { WORKSHOP_UPGRADES } from '../data/workshop.js';
import { arrSum, getWorldsUnlocked } from '../engine/format.js';

export function renderWorkshopTab(container, state, store) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const wkArr = s.workshop_array || [];
  const capAdd = s.bomb_workshop_cap_increase || 0;
  const filter = state.workshopFilter || 'all';
  const worldsToShow = filter === 'all' ? [1, 3, 4] : [Number(filter)];

  const w1Sum = wkArr.slice(0, 18).reduce((a, b) => a + b, 0);
  const w3Sum = wkArr.slice(18, 26).reduce((a, b) => a + b, 0);
  const w4Sum = wkArr.slice(26, 37).reduce((a, b) => a + b, 0);
  const w4Started = wkArr.slice(26, 37).filter(x => x > 0).length;

  container.innerHTML = `
    <div class="tab-view">
      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnWorkshop}" alt="" />
            <span>Workshop Upgrades (${WORKSHOP_UPGRADES.length})</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            ${state.hasSave ? `
              <div class="box-meta">
                <span>Total Ranks: <strong>${arrSum(wkArr)}</strong></span>
                <span>W1: <strong>${w1Sum}</strong></span>
                <span>W3: <strong>${w3Sum}</strong></span>
                <span>W4: <strong>${w4Sum}</strong> (${w4Started}/11 active)</span>
                <span>Bomb Cap: <strong>+${capAdd}</strong></span>
              </div>
            ` : `<span>World 1 (18) • World 3 (8) • World 4 (11)</span>`}
            <div class="seg-tabs" id="workshop-tabs">
              ${[
                { key: 'all', label: 'All' },
                { key: '1', label: 'W1 (18)' },
                { key: '3', label: 'W3 (8)' },
                { key: '4', label: 'W4 (11)' },
              ].map(t => `<button class="seg-btn ${filter === t.key ? 'active' : ''}" data-wkf="${t.key}" type="button">${t.label}</button>`).join('')}
            </div>
          </div>
        </div>

        ${state.hasSave && worlds >= 4 && w4Started === 0 ? `
          <div class="box-body" style="padding-bottom:0;">
            <div class="ref-notice" style="border-color:#705528;">
              <span><strong>World 4 Workshop Unlocked:</strong> You have <strong>0/11</strong> World 4 Workshop upgrades bought. Prioritize <strong>Pickaxe & Bomb Damage (W4)</strong>, <strong>Bomb Recharge Rate</strong>, <strong>Starfruit: All Star Multi</strong>, and <strong>Lootfrog Loot Multi</strong> as soon as W4 bars come online.</span>
            </div>
          </div>
        ` : ''}

        <div class="data-table-wrap">
          <table class="data-table sticky-head">
            <thead>
              <tr>
                <th>Upgrade</th>
                <th>Category</th>
                <th>Level</th>
                <th>Status</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              ${worldsToShow.map(w => {
                const group = WORKSHOP_UPGRADES.filter(u => u.world === w);
                return `
                  <tr class="group-row">
                    <td colspan="5" class="group-cell">World ${w} Workshop</td>
                  </tr>
                  ${group.map(u => {
                    const lvl = wkArr[u.idx] || 0;
                    const locked = state.hasSave && u.world > worlds;
                    const estCap = u.isUnlock ? 1 : (u.baseCap + capAdd);
                    const isMax = state.hasSave && lvl >= estCap;
                    const isW4Todo = state.hasSave && !locked && u.world === 4 && lvl === 0 && u.priority;
                    return `
                      <tr class="${locked ? 'row-locked' : ''}">
                        <td class="cell-nowrap">
                          <div class="cell-row">
                            <img class="pixel icon-20" src="${u.img}" alt="" />
                            <strong>${u.name}</strong>
                            ${isW4Todo ? `<span class="tag tag-amber">W4 Priority</span>` : ''}
                          </div>
                        </td>
                        <td class="mono cell-nowrap cell-muted">${u.cat}</td>
                        <td class="mono cell-nowrap">
                          ${!state.hasSave
                            ? (u.isUnlock ? 'Unlock (1)' : `Base ${u.baseCap}`)
                            : (locked ? `<span class="tag tag-red">W${u.world} Gate</span>` : `${lvl}`)}
                        </td>
                        <td class="mono cell-nowrap">
                          ${!state.hasSave
                            ? `W${u.world}`
                            : (locked
                              ? 'Locked'
                              : (isMax
                                ? `<span class="tag tag-green">✓ Capped</span>`
                                : (lvl > 0
                                  ? `<span class="tag tag-steel">Lv ${lvl}</span>`
                                  : `<span class="tag tag-amber">Unbought</span>`)))}
                        </td>
                        <td class="cell-muted">${u.desc}</td>
                      </tr>
                    `;
                  }).join('')}
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#workshop-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ workshopFilter: b.getAttribute('data-wkf') }));
  });
}
