// Construct Tab — World Monuments, 27 Statues (W1/W3/W4) & 21 Zone Veins
import { UI } from '../data/ui-sprites.js';
import { STATUE_DEFS, VEINS } from '../data/construct.js';
import { fmt, getWorldsUnlocked } from '../engine/format.js';
import { buildMonumentReadiness } from '../engine/gate-sequence.js';

export function renderConstructTab(container, state, store) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const readiness = buildMonumentReadiness(s);
  const doneGates = readiness.gates.filter(g => g.done).length;

  const tabs = [
    { key: 'all', label: 'All (27)' },
    { key: '1', label: 'World 1 (9)' },
    { key: '3', label: 'World 3 (9)' },
    { key: '4', label: 'World 4 (9)' },
  ];

  const w1Plat = [0,1,2,3,4,5,6,7,8].filter(i => (s[`statue_${i}_set1`] || 0) === 3).length;
  const w3Plat = [0,1,2,3,4,5,6,7,8].filter(i => (s[`statue_${i}_set2`] || 0) === 3).length;
  const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s[`statue_${i}_set3`] || 0) >= 1).length;
  const filtered = STATUE_DEFS.filter(st => {
    if (state.statueFilter !== 'all' && String(st.world) !== state.statueFilter) return false;
    if (state.hasSave && state.hideCompleted) {
      const cur = s[`statue_${st.idx}_set${st.set}`] || 0;
      if (cur >= 3) return false;
    }
    return true;
  });

  const vRes = s.vein_researched_array ?? -1;
  const v2x = s.vein_2x_spawn_array ?? -1;

  container.innerHTML = `
    <div class="tab-view">
      ${state.hasSave ? `
        <section class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.w4Monument}" alt="" />
              <span>${readiness.title}</span>
            </div>
            <span class="tag tag-amber">${doneGates} / ${readiness.gates.length} Ready</span>
          </div>
          <div class="box-body">
            <div class="gate-grid">
              ${readiness.gates.map(g => `
                <div class="gate-item">
                  <img class="pixel" src="${g.img}" alt="" />
                  <div class="gate-info">
                    <div class="gate-name"><span class="chk-mark ${g.done ? 'is-done' : 'is-todo'}">${g.done ? '✓ Done' : '✗ ' + g.type}</span> ${g.name}</div>
                    <div class="gate-prog">${g.prog}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <section class="box" id="sec-construct">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnConstruct}" alt="" />
            <span>Statues (27)</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            ${state.hasSave ? `
              <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.72rem;color:var(--text-muted);cursor:pointer;">
                <input type="checkbox" id="chk-statues-hide" ${state.hideCompleted ? 'checked' : ''} />
                <span>Hide Maxed</span>
              </label>
              <div class="box-meta">
                <span>W1 Plat: <strong>${w1Plat}/9</strong></span>
                <span>W3 Plat: <strong>${w3Plat}/9</strong></span>
                <span>W4 Built: <strong>${w4Built}/9</strong></span>
              </div>
            ` : `<span class="mono" style="font-size:0.72rem;color:var(--text-dim);">Unlocks @ OB19</span>`}
            <div class="seg-tabs" id="statue-tabs">
              ${tabs.map(t => `<button class="seg-btn ${state.statueFilter === t.key ? 'active' : ''}" data-st="${t.key}" type="button">${t.label}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Statue</th>
                <th>World</th>
                <th>Status</th>
                <th>Base / Gilded / Platinized Bonus</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(st => {
                const val = s[`statue_${st.idx}_set${st.set}`] || 0;
                const gated = state.hasSave && (st.world > worlds || ob < 19);
                const tierLabels = ['Not Built', 'Built', 'Gilded', 'Platinized'];
                const sprite = !state.hasSave ? st.imgPlat : (val >= 3 ? st.imgPlat : (val === 2 ? st.imgGilded : st.imgNormal));
                const tagCls = !state.hasSave ? '' : (gated ? 'tag-red' : (val === 3 ? 'tag-steel' : (val === 2 ? 'tag-amber' : (val === 1 ? 'tag-green' : ''))));
                return `
                  <tr class="${gated ? 'row-locked' : ''}">
                    <td style="white-space:nowrap;">
                      <div style="display:flex;align-items:center;gap:8px;">
                        <img class="pixel" src="${sprite}" style="width:26px;height:26px;object-fit:contain;" alt="${st.name}" />
                        <strong style="color:var(--text);">${st.name}</strong>
                      </div>
                    </td>
                    <td class="mono">W${st.world}</td>
                    <td>
                      <span class="tag ${tagCls}">
                        ${!state.hasSave ? `World ${st.world}` : (ob < 19 ? 'Req OB19' : (st.world > worlds ? `Req W${st.world}` : tierLabels[val]))}
                      </span>
                    </td>
                    <td style="font-size:0.74rem;color:var(--text-muted);">
                      ${state.hasSave
                        ? (val >= 3 ? st.plat : (val === 2 ? st.gild : st.base))
                        : `${st.base} → <strong>Plat:</strong> ${st.plat}`}
                    </td>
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
            <img class="pixel" src="${VEINS[0].img}" alt="" />
            <span>Zone Veins & 2x Spawn Research (21)</span>
          </div>
        </div>
        <div class="box-body">
          <div class="veins-strip" id="veins-strip">
            ${VEINS.map(v => {
              const gated = state.hasSave && (v.world > worlds || ob < 19);
              const hasV = state.hasSave && !gated && (vRes > v.idx || (worlds >= 4 && vRes >= v.idx));
              const has2x = state.hasSave && !gated && (v2x > v.idx || (worlds >= 4 && v2x >= v.idx));
              return `
                <div class="vein-chip ${gated ? 'world-gated' : ''}">
                  <img class="pixel" src="${v.img}" alt="${v.name}" />
                  <div style="min-width:0;">
                    <div style="font-size:0.77rem;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${v.zone} <span class="mono" style="color:var(--text-dim);font-weight:500;">F${v.floors}</span>
                    </div>
                    <div style="font-size:0.69rem;color:${!state.hasSave ? 'var(--text-muted)' : (has2x ? 'var(--green)' : (hasV ? 'var(--amber)' : 'var(--text-dim)'))};">
                      ${!state.hasSave
                        ? `W${v.world} • 2x: ${fmt(v.gem2x, 0)} Gems`
                        : (has2x ? '✓ Researched + 2x' : (hasV ? `✓ Unlocked (2x: ${fmt(v.gem2x, 0)}G)` : (ob < 19 ? 'OB19' : `W${v.world} Gate`)))}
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

  container.querySelector('#chk-statues-hide')?.addEventListener('change', e => {
    store.updateFilter({ hideCompleted: !!e.target.checked });
  });

  container.querySelectorAll('#statue-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ statueFilter: b.getAttribute('data-st') }));
  });
}
