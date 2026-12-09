// Pets Tab (16 Pets, Skins, Quests & Total Pet Level Gates)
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
      <section class="panel" id="sec-pets">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnPets}" alt="" />
            <div>
              <h2 class="sec-title">Pets, Skins & Quests ${ob < 17 ? '(Unlocks at Obelisk 17)' : ''}</h2>
              <p class="sec-sub">All 16 Pets with level caps, skin ownership, quest ranks, and total pet level gates (310 Butterfly / 340 Rhino)</p>
            </div>
          </div>
          <div class="meta-badges">
            <span class="badge badge-gold">Total Pet Levels: ${totalLvls} / 340</span>
            <span class="badge ${worlds < 4 ? 'badge-blocker' : 'badge-cyan'}">${worlds < 4 ? 'Rhino (340) Gated by W4 (DC13/WQ19 + OB70)' : 'All Worlds Open'}</span>
          </div>
        </div>

        <div class="pets-grid" id="pets-grid">
          ${PETS.map(p => {
            const lvl = pLvls[p.idx] || 0;
            const hasA = (skinA[p.idx] || 0) >= 1;
            const hasB = (skinB[p.idx] || 0) >= 1;
            const qRank = qLvls[p.idx] || 0;
            const unlocked = lvl > 0;
            const worldBlocked = !unlocked && (p.worldReq > worlds || ob < 17);
            const isGrind = unlocked && lvl < 20;
            const pct = Math.min(100, (lvl / p.maxCap) * 100);

            return `
              <div class="pet-card ${lvl >= p.maxCap ? 'maxed' : ''} ${isGrind ? 'active-grind' : ''} ${!unlocked ? 'locked' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                  <span style="font-weight:700;font-size:0.94rem;color:var(--text-main);">${p.name}</span>
                  <span class="badge ${unlocked ? (isGrind ? 'badge-gold' : 'badge-cyan') : 'badge-red'}" style="font-size:0.68rem;">
                    ${unlocked
                      ? `Lv ${lvl} / ${p.maxCap}`
                      : (ob < 17 ? 'Req OB17' : (worldBlocked ? `Gated: W${p.worldReq}${p.obReq ? ' + OB' + p.obReq : ''}` : `Req ${p.req} Lvls`))}
                  </span>
                </div>
                <div class="pet-sprites">
                  <img class="pixel" src="${p.imgAnim}" title="Base: ${p.name}" alt="${p.name}" />
                  <img class="pixel ${hasA ? '' : 'unowned'}" src="${p.imgSkin}" title="Skin: ${p.skinName}" alt="${p.skinName}" />
                  <img class="pixel ${hasB ? '' : 'unowned'}" src="${p.imgQuest}" title="Quest Skin: ${p.questName}" alt="${p.questName}" />
                  <div style="margin-left:auto;text-align:right;font-size:0.72rem;">
                    <div style="color:${hasA ? 'var(--emerald)' : 'var(--text-dim)'};">Skin: ${hasA ? '✓ Owned' : 'Lv 5'}</div>
                    <div style="color:${hasB ? 'var(--purple)' : 'var(--text-dim)'};">Quest: ${hasB ? `Rank ${qRank}/${maxQuestCap}` : 'Lv 10'}</div>
                  </div>
                </div>
                <div class="bar-track" style="height:6px;">
                  <div class="bar-fill ${lvl >= p.maxCap ? 'bar-green' : 'bar-gold'}" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.36;">
                  <strong style="color:#bae6fd;">Trigger:</strong> ${p.how}<br/>
                  <strong style="color:#e9d5ff;">Quest:</strong> ${p.questHow}<br/>
                  <span style="color:var(--text-dim);">${p.bonus}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;
}
