// Skill-Tree Tab (Available Now vs Future Obelisk/World-Gated Nodes)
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

  const tabs = [
    { key: 'actionable', label: `Available Now (${buyableNow})` },
    { key: 'gated', label: `Gated by Future OB / World (${gatedCount})` },
    { key: 'all', label: `All ${SKILLS.length} Skills` },
  ];

  const sorted = [...SKILLS].sort((a, b) => (a.row - b.row) || (a.col - b.col));
  const filtered = sorted.filter(k => {
    const lvl = skArr[k.id] || 0;
    if (state.skillFilter === 'actionable') return lvl < k.cap && ob >= k.ob;
    if (state.skillFilter === 'gated') return lvl < k.cap && ob < k.ob;
    return true;
  });

  container.innerHTML = `
    <div class="tab-view">
      <section class="panel" id="sec-skills">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnSkills}" alt="" />
            <div>
              <h2 class="sec-title">Skill-Tree ${ob < 4 ? '(Unlocks at Obelisk 4)' : ''}</h2>
              <p class="sec-sub">Available unbought nodes vs future Obelisk-gated skills</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-green">${unlockedNodes} / ${SKILLS.length} Purchased</span>
            <span class="badge badge-gold">${buyableNow} Unblocked Now</span>
            <span class="badge badge-red">${gatedCount} OB/W4 Gated</span>
          </div>
        </div>

        <div class="world-tabs" id="skill-tabs">
          ${tabs.map(t => `<button class="tab-btn ${state.skillFilter === t.key ? 'active' : ''}" data-skf="${t.key}">${t.label}</button>`).join('')}
        </div>

        <div class="skills-grid" id="skills-grid">
          ${filtered.length ? filtered.map(k => {
            const lvl = skArr[k.id] || 0;
            const isMax = lvl >= k.cap;
            const canUnlockNow = !isMax && ob >= k.ob;
            return `
              <div class="skill-node ${isMax ? 'maxed' : (canUnlockNow ? 'missing' : 'gated')}">
                <img class="pixel" src="${k.img}" alt="${k.name}" />
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px;">
                    <span style="font-weight:700;font-size:0.82rem;color:var(--text-main);line-height:1.2;">${k.name}</span>
                    <span class="mono" style="font-size:0.7rem;color:${isMax ? 'var(--emerald)' : (canUnlockNow ? 'var(--gold)' : 'var(--crimson)')};flex-shrink:0;">
                      ${isMax ? `✓ ${lvl}/${k.cap}` : `${fmt(k.cost, 0)} SP`}
                    </span>
                  </div>
                  ${!isMax ? `<div style="font-size:0.68rem;color:${canUnlockNow ? 'var(--emerald)' : '#fda4af'};margin-top:2px;">${canUnlockNow ? 'Unblocked — Available Now' : `Gated by World ${k.worldReq} / Obelisk ${k.ob}`}</div>` : ''}
                  <div style="font-size:0.71rem;color:var(--text-muted);margin-top:3px;line-height:1.3;">${k.desc}</div>
                </div>
              </div>
            `;
          }).join('') : '<div style="font-size:0.82rem;color:var(--emerald);padding:12px;">All currently unblocked skills have been purchased.</div>'}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#skill-tabs .tab-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ skillFilter: b.getAttribute('data-skf') }));
  });
}
