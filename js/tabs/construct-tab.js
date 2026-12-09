// Construct Tab (Monument Readiness Checklist, 27 Statues across W1/W3/W4 & 21 Zone Veins)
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
    { key: 'all', label: 'All 27 Statues', icon: UI.statueIcon },
    { key: '1', label: 'World 1 (9)', icon: STATUE_DEFS[0].imgPlat },
    { key: '3', label: `World 3 (9)${worlds < 3 ? ' (W3 Gate)' : ''}`, icon: STATUE_DEFS[9].imgPlat },
    { key: '4', label: `World 4 (9)${worlds < 4 ? ' (W4 Gate)' : ''}`, icon: UI.w4Monument },
  ];

  const w1Plat = [0,1,2,3,4,5,6,7,8].filter(i => (s[`statue_${i}_set1`] || 0) === 3).length;
  const w3Plat = [0,1,2,3,4,5,6,7,8].filter(i => (s[`statue_${i}_set2`] || 0) === 3).length;
  const w4Built = [0,1,2,3,4,5,6,7,8].filter(i => (s[`statue_${i}_set3`] || 0) >= 1).length;
  const filtered = STATUE_DEFS.filter(st => state.statueFilter === 'all' || String(st.world) === state.statueFilter);

  const vRes = s.vein_researched_array ?? -1;
  const v2x = s.vein_2x_spawn_array ?? -1;

  container.innerHTML = `
    <div class="tab-view">
      <!-- Monument Readiness -->
      <section class="panel">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.w4Monument}" alt="" />
            <div>
              <h2 class="sec-title">${readiness.title}</h2>
              <p class="sec-sub">${readiness.subtitle}</p>
            </div>
          </div>
          <div class="badge badge-gold" style="font-size:0.82rem;padding:5px 11px;">${doneGates} / ${readiness.gates.length} Ready</div>
        </div>
        <div class="gate-grid">
          ${readiness.gates.map(g => `
            <div class="gate-item ${g.done ? 'done' : (g.type === 'HARD REQ' ? 'hard-req' : 'todo')}">
              <img class="pixel" src="${g.img}" alt="" />
              <div class="gate-info">
                <div class="gate-name"><span class="chk-mark ${g.done ? 'is-done' : 'is-todo'}">${g.done ? '✓ Done' : '✗ ' + g.type}</span> ${g.name}</div>
                <div class="gate-prog">${g.prog}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Statues & Veins -->
      <section class="panel" id="sec-construct">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnConstruct}" alt="" />
            <div>
              <h2 class="sec-title">Construct: Statues & Vein Research ${ob < 19 ? '(Unlocks at Obelisk 19)' : ''}</h2>
              <p class="sec-sub">27 Statues (W1, W3, W4) and 21 Zone Veins with 2x spawn research status</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-green">W1 Plat: ${w1Plat}/9</span>
            <span class="badge ${worlds < 3 ? 'badge-blocker' : 'badge-green'}">W3 Plat: ${w3Plat}/9</span>
            <span class="badge ${worlds < 4 ? 'badge-blocker' : 'badge-gold'}">W4 Statues: ${w4Built}/9 ${worlds < 4 ? '(Gated by W4)' : ''}</span>
          </div>
        </div>

        <div class="world-tabs" id="statue-tabs">
          ${tabs.map(t => `
            <button class="tab-btn ${state.statueFilter === t.key ? 'active' : ''}" data-st="${t.key}">
              <img class="pixel" src="${t.icon}" alt="" />${t.label}
            </button>
          `).join('')}
        </div>

        <div class="statues-3x3" id="statues-grid">
          ${filtered.map(st => {
            const val = s[`statue_${st.idx}_set${st.set}`] || 0;
            const gated = st.world > worlds || ob < 19;
            const tierLabels = ['Not Built', 'Built', 'Gilded', 'Platinized'];
            const sprite = val >= 3 ? st.imgPlat : (val === 2 ? st.imgGilded : st.imgNormal);
            const perk = val >= 3 ? st.plat : (val === 2 ? st.gild : st.base);
            const badgeCls = gated ? 'badge-red' : (val === 3 ? 'badge-cyan' : (val === 2 ? 'badge-gold' : (val === 1 ? 'badge-green' : '')));
            return `
              <div class="statue-card tier-${val} ${gated ? 'world-gated' : ''}">
                <img class="statue-sprite pixel" src="${sprite}" alt="${st.name}" />
                <div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="statue-name">${st.name}</span>
                    <span class="badge ${badgeCls}" style="font-size:0.64rem;padding:2px 7px;">
                      ${ob < 19 ? 'Requires OB19' : (st.world > worlds ? `Requires World ${st.world}` : `W${st.world} • ${tierLabels[val]}`)}
                    </span>
                  </div>
                  <div class="statue-perk">${perk}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <h3 style="margin-top:18px;font-size:0.95rem;font-weight:700;color:var(--text-main);">Zone Veins & 2x Spawn Research (Worlds 1–4)</h3>
        <div class="veins-strip" id="veins-strip">
          ${VEINS.map(v => {
            const gated = v.world > worlds || ob < 19;
            const hasV = !gated && (vRes > v.idx || (worlds >= 4 && vRes >= v.idx));
            const has2x = !gated && (v2x > v.idx || (worlds >= 4 && v2x >= v.idx));
            return `
              <div class="vein-chip ${hasV ? 'unlocked' : 'world-gated'}">
                <img class="pixel" src="${v.img}" alt="${v.name}" />
                <div style="min-width:0;">
                  <div style="font-size:0.78rem;font-weight:700;color:var(--text-main);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${v.zone} <span style="color:var(--text-dim);font-weight:500;">F${v.floors}</span></div>
                  <div style="font-size:0.68rem;color:${has2x ? 'var(--emerald)' : (hasV ? 'var(--gold)' : 'var(--crimson)')};">
                    ${has2x ? '✓ Researched + 2x' : (hasV ? `✓ Unlocked (2x: ${fmt(v.gem2x, 0)} Gems)` : (ob < 19 ? 'Gated by OB19' : `Gated by World ${v.world}`))}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#statue-tabs .tab-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ statueFilter: b.getAttribute('data-st') }));
  });
}
