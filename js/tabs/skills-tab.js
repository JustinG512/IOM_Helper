// Skill Tree Tab — Concise 66-Node Table (Available Now, Gated, All)
import { UI } from '../data/ui-sprites.js';
import { SKILLS } from '../data/skills.js';
import { fmt } from '../engine/format.js';

export function renderSkillsTab(container, state, store) {
  const s = state.exportData.stats || {};
  const skArr = s.skill_tree_nodes_array || [];
  const ob = s.obelisk_level || 0;

  const buyableNow = SKILLS.filter(k => (skArr[k.id] || 0) < k.cap && ob >= k.ob).length;
  const gatedCount = SKILLS.filter(k => (skArr[k.id] || 0) < k.cap && ob < k.ob).length;
  const unlockedNodes = SKILLS.filter(k => (skArr[k.id] || 0) > 0).length;

  const effectiveFilter = !state.hasSave ? 'all' : state.skillFilter;

  const tabs = state.hasSave
    ? [
        { key: 'actionable', label: `Available (${buyableNow})` },
        { key: 'gated', label: `Gated (${gatedCount})` },
        { key: 'all', label: `All (${SKILLS.length})` },
      ]
    : [{ key: 'all', label: `All (${SKILLS.length})` }];

  const sorted = [...SKILLS].sort((a, b) => (a.row - b.row) || (a.col - b.col));
  const filtered = sorted.filter(k => {
    const lvl = skArr[k.id] || 0;
    if (effectiveFilter === 'actionable') return lvl < k.cap && ob >= k.ob;
    if (effectiveFilter === 'gated') return lvl < k.cap && ob < k.ob;
    return true;
  });

  container.innerHTML = `
    <div class="tab-view">
      <section class="box" id="sec-skills">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnSkills}" alt="" />
            <span>Skill Tree (${SKILLS.length})</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="box-meta">
              ${state.hasSave
                ? `<span>Purchased: <strong>${unlockedNodes}/${SKILLS.length}</strong></span><span>Available: <strong>${buyableNow}</strong></span>`
                : `<span>Unlocks @ OB4</span>`}
            </div>
            <div class="seg-tabs" id="skill-tabs">
              ${tabs.map(t => `<button class="seg-btn ${effectiveFilter === t.key ? 'active' : ''}" data-skf="${t.key}" type="button">${t.label}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="data-table-wrap">
          ${filtered.length ? `
            <table class="data-table">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Row</th>
                  <th>Unlock</th>
                  <th>Base Cost</th>
                  <th>Status</th>
                  <th>Effect</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(k => {
                  const lvl = skArr[k.id] || 0;
                  const isMax = state.hasSave && lvl >= k.cap;
                  const canUnlockNow = state.hasSave && !isMax && ob >= k.ob;
                  return `
                    <tr class="${state.hasSave && !isMax && !canUnlockNow ? 'row-locked' : ''}">
                      <td style="white-space:nowrap;">
                        <div style="display:flex;align-items:center;gap:8px;">
                          <img class="pixel" src="${k.img}" style="width:22px;height:22px;object-fit:contain;" alt="${k.name}" />
                          <strong style="color:var(--text);">${k.name}</strong>
                        </div>
                      </td>
                      <td class="mono">R${k.row}</td>
                      <td class="mono" style="white-space:nowrap;">W${k.worldReq} • OB${k.ob}</td>
                      <td class="mono" style="white-space:nowrap;">${fmt(k.cost, 0)} SP</td>
                      <td class="mono" style="white-space:nowrap;">
                        ${!state.hasSave
                          ? `Cap ${k.cap}`
                          : (isMax
                            ? `<span class="tag tag-green">✓ ${lvl}/${k.cap}</span>`
                            : (canUnlockNow
                              ? `<span class="tag tag-amber">${lvl}/${k.cap} (Buy)</span>`
                              : `<span class="tag tag-red">OB${k.ob} Gate</span>`))}
                      </td>
                      <td style="font-size:0.74rem;color:var(--text-muted);">${k.desc}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          ` : '<div class="box-body" style="color:var(--green);font-size:0.82rem;">All currently unlocked skills are purchased.</div>'}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#skill-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ skillFilter: b.getAttribute('data-skf') }));
  });
}
