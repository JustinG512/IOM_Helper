// Pets Tab — Concise 16-Pet Table (Levels, Skins, Quests & Level Triggers)
import { UI } from '../data/ui-sprites.js';
import { PETS } from '../data/pets.js';
import { arrSum, getWorldsUnlocked } from '../engine/format.js';

export function renderPetsTab(container, state) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const pLvls = s.pet_array || [];
  const skinA = s.pet_skin_set_a_array || [];
  const skinB = s.pet_skin_set_b_array || [];
  const qLvls = s.pet_quest_array || [];
  const totalLvls = arrSum(pLvls);
  const maxQuestCap = 10 + ((s.fishing_legendary_tribute_levels_array?.[9] || 0) >= 3 ? 1 : 0);

  container.innerHTML = `
    <div class="tab-view">
      <section class="box" id="sec-pets">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnPets}" alt="" />
            <span>Pets, Skins & Quests (16)</span>
          </div>
          <div class="box-meta">
            ${state.hasSave
              ? `<span>Total Pet Levels: <strong>${totalLvls} / 340</strong></span><span>Unlocked: <strong>${pLvls.filter(x => x > 0).length} / 16</strong></span>`
              : `<span>Unlocks @ OB17 • Butterfly @ 310 Lvls • Rhino @ 340 Lvls</span>`}
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Pet</th>
                <th>Unlock</th>
                <th>Level</th>
                <th>Skin / Quest</th>
                <th>Level Trigger & Quest</th>
                <th>Bonus</th>
              </tr>
            </thead>
            <tbody>
              ${PETS.map(p => {
                const lvl = pLvls[p.idx] || 0;
                const hasA = (skinA[p.idx] || 0) >= 1;
                const hasB = (skinB[p.idx] || 0) >= 1;
                const qRank = qLvls[p.idx] || 0;
                const unlocked = lvl > 0;
                const gated = state.hasSave && !unlocked && (p.worldReq > worlds || ob < 17);
                return `
                  <tr class="${state.hasSave && !unlocked ? 'row-locked' : ''}">
                    <td style="white-space:nowrap;">
                      <div style="display:flex;align-items:center;gap:7px;">
                        <img class="pixel" src="${p.imgAnim}" style="width:24px;height:24px;object-fit:contain;" alt="${p.name}" />
                        <img class="pixel" src="${p.imgSkin}" style="width:20px;height:20px;object-fit:contain;opacity:${!state.hasSave || hasA ? 1 : 0.25};" title="Skin: ${p.skinName}" alt="" />
                        <img class="pixel" src="${p.imgQuest}" style="width:20px;height:20px;object-fit:contain;opacity:${!state.hasSave || hasB ? 1 : 0.25};" title="Quest: ${p.questName}" alt="" />
                        <strong style="color:var(--text);">${p.name}</strong>
                      </div>
                    </td>
                    <td class="mono" style="white-space:nowrap;">
                      ${p.req > 0 ? `${p.req} Lvls` : 'OB17'}${p.worldReq > 1 ? ` • W${p.worldReq}` : ''}${p.obReq ? ` • OB${p.obReq}` : ''}
                    </td>
                    <td class="mono" style="white-space:nowrap;">
                      ${!state.hasSave
                        ? `Max ${p.maxCap}`
                        : (unlocked
                          ? `<span class="tag ${lvl >= p.maxCap ? 'tag-green' : 'tag-amber'}">${lvl} / ${p.maxCap}</span>`
                          : `<span class="tag ${gated ? 'tag-red' : ''}">${gated ? `W${p.worldReq} Gate` : 'Locked'}</span>`)}
                    </td>
                    <td class="mono" style="white-space:nowrap;font-size:0.73rem;">
                      ${!state.hasSave
                        ? `${p.skinName}`
                        : `Skin: ${hasA ? '✓' : '—'} • Q: ${hasB ? `${qRank}/${maxQuestCap}` : '—'}`}
                    </td>
                    <td style="font-size:0.73rem;color:var(--text-muted);">
                      <div><strong>Lv:</strong> ${p.how}</div>
                      <div><strong>Q:</strong> ${p.questHow}</div>
                    </td>
                    <td style="font-size:0.73rem;color:var(--text-muted);">${p.bonus}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}
