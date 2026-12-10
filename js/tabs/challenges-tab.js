// Challenges Tab — Obelisk 1–75 Timeline, Divine Challenges 1–25, W4 Quests & Relics
import { UI } from '../data/ui-sprites.js';
import { OB_MILESTONES } from '../data/obelisks.js';
import { DIVINE_CHALLENGES, W4_QUESTS } from '../data/challenges.js';
import { RELICS } from '../data/items-relics.js';
import { fmt, arrSum, getWorldsUnlocked } from '../engine/format.js';

export function renderChallengesTab(container, state, store) {
  const s = state.exportData.stats || {};
  const worlds = getWorldsUnlocked(s);
  const ob = s.obelisk_level || 0;
  const chArr = s.challenge_upgrades_array || [];
  const regDone = chArr.slice(0, 18).reduce((a, b) => a + b, 0);
  const extDone = chArr.slice(18, 27).reduce((a, b) => a + b, 0);
  const divDone = chArr.slice(27, 52).filter(x => x > 0).length;

  let markedNextOb = false;
  const timelineHtml = OB_MILESTONES.map(m => {
    const cleared = state.hasSave && ob >= m.ob;
    const worldBlocked = state.hasSave && !cleared && m.worldReq > worlds;
    let cls = '';
    let tag = `OB ${m.ob}`;
    let color = 'var(--text-muted)';
    if (state.hasSave) {
      if (cleared) {
        cls = 'cleared'; tag = `✓ OB ${m.ob}`; color = 'var(--green)';
      } else if (worldBlocked) {
        cls = 'world-blocked'; tag = `W${m.worldReq} • OB ${m.ob}`; color = 'var(--red)';
      } else if (!markedNextOb) {
        cls = 'next-up'; tag = `Next • OB ${m.ob}`; color = 'var(--amber)'; markedNextOb = true;
      }
    }
    return `
      <div class="ms-card ${cls}" id="ms-ob-${m.ob}">
        <div class="ms-top">
          <span class="ms-ob" style="color:${color};">${tag}</span>
          <img class="pixel" src="${m.img}" alt="" />
        </div>
        <div class="ms-title">${m.title}</div>
        <div class="ms-desc">${m.desc}</div>
      </div>
    `;
  }).join('');

  let markedNextDc = false;
  const listHtml = state.chalFilter === 'divine'
    ? DIVINE_CHALLENGES.map((dc, idx) => {
        const done = state.hasSave && (chArr[27 + idx] || 0) >= 1;
        const gated = state.hasSave && !done && (dc.worldReq > worlds || (dc.obReq && ob < dc.obReq));
        let cls = '';
        let badge = `<span class="tag">W${dc.worldReq}${dc.obReq ? '+OB' + dc.obReq : ''}</span>`;
        if (state.hasSave) {
          if (done) { cls = 'done'; badge = '<span class="chk-mark is-done">✓ Done</span>'; }
          else if (gated) { cls = 'world-gated'; badge = `<span class="chk-mark is-lock">${dc.obReq ? `W4+OB${dc.obReq}` : `W${dc.worldReq}`}</span>`; }
          else if (!markedNextDc) { cls = 'next-dc'; badge = '<span class="chk-mark is-todo">✗ Next</span>'; markedNextDc = true; }
          else { badge = '<span class="chk-mark is-todo">✗ Todo</span>'; }
        }
        return `
          <div class="dc-item ${cls}">
            <img class="pixel" src="${dc.img || UI.divineCoin}" alt="" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${badge}
                <strong style="font-size:0.8rem;color:var(--text);">DC${dc.dc} (#${dc.statNum}): ${dc.reward}</strong>
              </div>
              <div style="font-size:0.73rem;color:var(--text-muted);margin-top:2px;">${dc.task}</div>
            </div>
          </div>
        `;
      }).join('')
    : W4_QUESTS.map(q => {
        const wqProg = s.world_4_quest_progress || 0;
        const done = state.hasSave && wqProg >= q.q;
        const isNext = state.hasSave && worlds >= 4 && q.q === wqProg + 1;
        const mark = !state.hasSave
          ? `<span class="tag">WQ${q.q}</span>`
          : (done
            ? '<span class="chk-mark is-done">✓ Done</span>'
            : (worlds < 4 ? '<span class="chk-mark is-lock">W4</span>' : `<span class="chk-mark is-todo">${isNext ? '✗ Next' : '✗ Todo'}</span>`));
        return `
          <div class="dc-item ${done ? 'done' : (isNext ? 'next-dc' : '')}">
            <img class="pixel" src="${q.img || UI.w4Monument}" alt="" />
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:0.8rem;color:var(--text);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${mark} WQ${q.q}: ${q.task}</div>
              <div style="font-size:0.73rem;color:var(--amber);margin-top:2px;">Reward: ${q.reward}</div>
            </div>
          </div>
        `;
      }).join('');

  const rels = s.relics_array || [];
  const totalR = arrSum(rels);
  const divCount = (rels[15] || 0) + (rels[26] || 0) + (rels[27] || 0) + (rels[28] || 0) + (rels[30] || 0);
  const rate = divCount > 0 ? Math.round(totalR / divCount) : 0;
  const orderedRelics = [...RELICS].reverse();

  container.innerHTML = `
    <div class="tab-view">
      <section class="box" id="sec-obelisk">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnObelisk}" alt="" />
            <span>Obelisk 1–75 Unlock Timeline</span>
          </div>
          <a class="wiki-link" href="https://shminer.miraheze.org/wiki/Obelisk#Unlocks" target="_blank" rel="noopener">Obelisk Table ↗</a>
        </div>
        <div class="box-body">
          <div class="timeline-track" id="timeline-track">${timelineHtml}</div>
        </div>
      </section>

      <section class="two-col" id="sec-challenges">
        <div class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnChallenges}" alt="" />
              <span>Challenges & Quests</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              ${state.hasSave ? `<span class="mono" style="font-size:0.72rem;color:var(--text-muted);">Reg ${regDone}/43 • Ext ${extDone}/16</span>` : ''}
              <div class="seg-tabs" id="chal-tabs">
                <button class="seg-btn ${state.chalFilter === 'divine' ? 'active' : ''}" data-cf="divine" type="button">
                  <img class="pixel" src="${UI.divineCoin}" alt="" /> Divine (${state.hasSave ? `${divDone}/25` : '25'})
                </button>
                <button class="seg-btn ${state.chalFilter === 'w4q' ? 'active' : ''}" data-cf="w4q" type="button">
                  <img class="pixel" src="${UI.w4Monument}" alt="" /> W4 Quests (${state.hasSave ? `${s.world_4_quest_progress || 0}/30` : '30'})
                </button>
              </div>
            </div>
          </div>
          <div class="dc-list" id="dc-list">${listHtml}</div>
        </div>

        <div class="box" id="sec-relics">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnRelics}" alt="" />
              <span>Relic Categories (31)</span>
            </div>
            ${state.hasSave ? `
              <div class="box-meta">
                <span>Chests: <strong>${fmt(totalR, 0)}</strong></span>
                <span>Divines: <strong>${divCount}</strong>${rate > 0 ? ` (1/${rate.toLocaleString()})` : ''}</span>
              </div>
            ` : ''}
          </div>
          <div class="box-body">
            <div class="relic-grid" id="relic-grid">
              ${orderedRelics.map(r => {
                const val = rels[r.idx] || 0;
                return `
                  <div class="relic-box">
                    <img class="pixel" src="${r.img || UI.relicChest}" alt="" />
                    <div style="min-width:0;">
                      <div class="mono" style="font-weight:700;font-size:0.8rem;color:var(--text);">
                        ${state.hasSave ? fmt(val, 0) : r.tier}
                        ${state.hasSave ? `<span style="font-size:0.65rem;color:var(--text-dim);"> ${r.tier}</span>` : ''}
                      </div>
                      <div style="font-size:0.7rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${r.name}">${r.name}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#chal-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ chalFilter: b.getAttribute('data-cf') }));
  });

  if (state.hasSave && typeof setTimeout === 'function') {
    setTimeout(() => {
      const target = container.querySelector('#timeline-track .ms-card.next-up') || container.querySelector('#timeline-track .ms-card.world-blocked');
      const track = container.querySelector('#timeline-track');
      if (target && track) track.scrollLeft = Math.max(0, target.offsetLeft - 200);
    }, 25);
  }
}
