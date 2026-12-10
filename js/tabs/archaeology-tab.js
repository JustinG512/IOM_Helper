// Archaeology Tab — Concise 37-Idol Table across Ascension 0, 1 & 2
import { UI } from '../data/ui-sprites.js';
import { IDOLS } from '../data/archaeology.js';

export function renderArchTab(container, state, store) {
  const s = state.exportData.stats || {};
  const ob = s.obelisk_level || 0;
  const idols = s.idols_array || [];
  const dinoRank = s.pet_quest_array?.[11] || 0;

  const tabs = [
    { key: 'all', label: 'All (37)' },
    { key: '0', label: 'Asc 0 (24)' },
    { key: '1', label: 'Asc 1 (6)' },
    { key: '2', label: 'Asc 2 (7)' },
  ];

  const activeIdols = idols.filter(x => x > 0).length;
  const filtered = IDOLS.filter(id => state.idolFilter === 'all' || String(id.asc) === state.idolFilter);

  container.innerHTML = `
    <div class="tab-view">
      <section class="box" id="sec-arch">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnArch}" alt="" />
            <span>Archaeology Idols (37)</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="box-meta">
              ${state.hasSave
                ? `<span>Active: <strong>${activeIdols}/37</strong></span><span>Dino Quest: <strong>${dinoRank}/10</strong></span>`
                : `<span>Unlocks @ OB30 • Ascension 1 & 2 unlock @ OB66 (World 4)</span>`}
            </div>
            <div class="seg-tabs" id="idol-tabs">
              ${tabs.map(t => `<button class="seg-btn ${state.idolFilter === t.key ? 'active' : ''}" data-idolf="${t.key}" type="button">${t.label}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Idol</th>
                <th>Tier / Asc</th>
                <th>Stage Req</th>
                <th>Count / Cap</th>
                <th>Bonus</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(id => {
                const count = idols[id.idx] || 0;
                const dynCap = id.baseCap + id.dinoScale * dinoRank;
                const gated = state.hasSave && (ob < 30 || (id.asc > 0 && ob < 66));
                return `
                  <tr class="${state.hasSave && count === 0 ? 'row-locked' : ''}">
                    <td style="white-space:nowrap;">
                      <div style="display:flex;align-items:center;gap:8px;">
                        <img class="pixel" src="${id.img}" style="width:22px;height:22px;object-fit:contain;" alt="${id.name}" />
                        <strong style="color:var(--text);">${id.name}</strong>
                      </div>
                    </td>
                    <td style="white-space:nowrap;font-size:0.74rem;color:var(--text-muted);">${id.tier} • Asc ${id.asc}</td>
                    <td class="mono" style="white-space:nowrap;font-size:0.73rem;">${id.req}</td>
                    <td class="mono" style="white-space:nowrap;">
                      ${!state.hasSave
                        ? `Base ${id.baseCap}${id.dinoScale ? ` (+${id.dinoScale}/Dino)` : ''}`
                        : (gated
                          ? `<span class="tag tag-red">${ob < 30 ? 'OB30' : 'W4/OB66'}</span>`
                          : `<span class="tag ${count >= dynCap ? 'tag-green' : (count > 0 ? 'tag-amber' : '')}">${count} / ${dynCap}</span>`)}
                    </td>
                    <td style="font-size:0.74rem;color:var(--text-muted);">${id.bonus}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#idol-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ idolFilter: b.getAttribute('data-idolf') }));
  });
}
