// Archaeology & Idols Tab (37 Idols across Ascension 0, 1 & 2)
import { UI } from '../data/ui-sprites.js';
import { IDOLS } from '../data/archaeology.js';

export function renderArchTab(container, state, store) {
  const s = state.exportData.stats || {};
  const ob = s.obelisk_level || 0;
  const idols = s.idols_array || [];
  const dinoRank = s.pet_quest_array?.[11] || 0;

  const tabs = [
    { key: 'all', label: 'All 37 Idols' },
    { key: '0', label: `Ascension 0 (24${ob < 30 ? ' • Req OB30' : ' — Open'})` },
    { key: '1', label: `Ascension 1 (6${ob < 66 ? ' • Req W4/OB66' : ''})` },
    { key: '2', label: `Ascension 2 (7${ob < 66 ? ' • Req W4/OB66' : ''})` },
  ];

  const activeIdols = idols.filter(x => x > 0).length;
  const filtered = IDOLS.filter(id => state.idolFilter === 'all' || String(id.asc) === state.idolFilter);

  container.innerHTML = `
    <div class="tab-view">
      <section class="panel" id="sec-arch">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnArch}" alt="" />
            <div>
              <h2 class="sec-title">Archaeology & Idols ${ob < 30 ? '(Unlocks at Obelisk 30)' : ''}</h2>
              <p class="sec-sub">24 Pre-Ascension Idols vs 13 Ascension 1–2 Idols (unlocked at Obelisk 66)</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-green">${activeIdols} / 37 Idols Active</span>
            ${ob < 66 ? '<span class="badge badge-blocker">13 Asc 1–2 Idols Gated by World 4 → OB66</span>' : '<span class="badge badge-cyan">OB66 Ascension Unlocked</span>'}
            <span class="badge badge-cyan">Dino Quest: ${dinoRank}/10</span>
          </div>
        </div>

        <div class="world-tabs" id="idol-tabs">
          ${tabs.map(t => `<button class="tab-btn ${state.idolFilter === t.key ? 'active' : ''}" data-idolf="${t.key}">${t.label}</button>`).join('')}
        </div>

        <div class="idols-grid" id="idols-grid">
          ${filtered.map(id => {
            const count = idols[id.idx] || 0;
            const dynCap = id.baseCap + id.dinoScale * dinoRank;
            const pct = Math.min(100, (count / dynCap) * 100);
            const gated = ob < 30 || (id.asc > 0 && ob < 66);
            return `
              <div class="idol-card tier-${id.tier} ${count === 0 ? 'locked' : ''}">
                <div class="idol-top">
                  <img class="pixel" src="${id.img}" alt="${id.name}" />
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-weight:700;font-size:0.88rem;color:var(--text-main);">${id.name}</span>
                      <span class="mono" style="font-size:0.72rem;font-weight:700;color:${gated ? 'var(--crimson)' : (count >= dynCap ? 'var(--emerald)' : 'var(--gold)')};">
                        ${ob < 30 ? 'Req OB30' : (gated ? 'W4/OB66' : `${count}/${dynCap}`)}
                      </span>
                    </div>
                    <div style="font-size:0.67rem;color:var(--text-dim);">${id.tier} • Asc ${id.asc} • ${id.req}</div>
                  </div>
                </div>
                <div class="bar-track" style="height:5px;">
                  <div class="bar-fill ${count >= dynCap ? 'bar-green' : 'bar-gold'}" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.3;">${id.bonus}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#idol-tabs .tab-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ idolFilter: b.getAttribute('data-idolf') }));
  });
}
