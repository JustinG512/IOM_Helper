// Challenges, Obelisk 1–75 Timeline, World 4 Quests & Relics Tab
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
    const cleared = ob >= m.ob;
    const worldBlocked = !cleared && m.worldReq > worlds;
    let cls = 'future';
    let tag = `OB ${m.ob}`;
    let color = 'var(--text-muted)';
    if (cleared) {
      cls = 'cleared'; tag = `✓ OB ${m.ob}`; color = 'var(--emerald)';
    } else if (worldBlocked) {
      cls = 'world-blocked'; tag = `W${m.worldReq} Gate • OB ${m.ob}`; color = 'var(--crimson)';
    } else if (!markedNextOb) {
      cls = 'next-up'; tag = `Next • OB ${m.ob}`; color = 'var(--gold)'; markedNextOb = true;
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
    ? `
      <div style="display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
        <span class="badge badge-green">Regular: ${regDone}/43</span>
        <span class="badge badge-green">Extreme: ${extDone}/16</span>
        <span class="badge badge-cyan">Divine: ${divDone}/25 ${worlds < 4 ? '(DC1–10 W3 • DC11+ W4 Gated)' : ''}</span>
      </div>
      ${DIVINE_CHALLENGES.map((dc, idx) => {
        const done = (chArr[27 + idx] || 0) >= 1;
        const gated = !done && (dc.worldReq > worlds || (dc.obReq && ob < dc.obReq));
        let cls = '';
        let badge = '';
        if (done) { cls = 'done'; badge = '<span class="chk-mark is-done">✓ Done</span>'; }
        else if (gated) { cls = 'world-gated'; badge = `<span class="chk-mark is-lock">${dc.obReq ? `W4+OB${dc.obReq}` : `W${dc.worldReq} Gate`}</span>`; }
        else if (!markedNextDc) { cls = 'next-dc'; badge = '<span class="chk-mark is-todo">✗ Next</span>'; markedNextDc = true; }
        else { badge = '<span class="chk-mark is-todo">✗ Todo</span>'; }
        return `
          <div class="dc-item ${cls}">
            <img class="pixel" src="${dc.img || UI.divineCoin}" alt="" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${badge}
                <span style="font-weight:700;font-size:0.81rem;color:var(--text-main);">DC${dc.dc} (#${dc.statNum}): ${dc.reward}</span>
              </div>
              <div style="font-size:0.73rem;color:var(--text-muted);margin-top:2px;">${dc.task}</div>
            </div>
          </div>
        `;
      }).join('')}
    `
    : `
      ${worlds < 4 ? `
        <div class="blocker-alert" style="margin-bottom:6px;">
          <div><strong>World 4 Quests require the World 4 Monument.</strong> Once World 4 is unlocked, completing WQ1–15 reduces World 4's -80% Game Speed penalty down to -30%.</div>
        </div>
      ` : ''}
      ${W4_QUESTS.map(q => {
        const wqProg = s.world_4_quest_progress || 0;
        const done = wqProg >= q.q;
        const isNext = worlds >= 4 && q.q === wqProg + 1;
        const mark = done
          ? '<span class="chk-mark is-done">✓ Done</span>'
          : (worlds < 4 ? '<span class="chk-mark is-lock">W4 Gate</span>' : `<span class="chk-mark is-todo">${isNext ? '✗ Next' : '✗ Todo'}</span>`);
        return `
          <div class="dc-item ${done ? 'done' : (isNext ? 'next-dc' : (worlds < 4 ? 'world-gated' : ''))}">
            <img class="pixel" src="${q.img || UI.w4Monument}" alt="" />
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:0.82rem;color:var(--text-main);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${mark} WQ${q.q}: ${q.task}</div>
              <div style="font-size:0.74rem;color:var(--gold);margin-top:2px;">Reward: ${q.reward}</div>
            </div>
          </div>
        `;
      }).join('')}
    `;

  const rels = s.relics_array || [];
  const totalR = arrSum(rels);
  const divCount = (rels[15] || 0) + (rels[26] || 0) + (rels[27] || 0) + (rels[28] || 0) + (rels[30] || 0);
  const rate = divCount > 0 ? Math.round(totalR / divCount) : 0;
  const orderedRelics = [...RELICS].reverse();

  container.innerHTML = `
    <div class="tab-view">
      <!-- Obelisk 1–75 Timeline -->
      <section class="panel" id="sec-obelisk">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnObelisk}" alt="" />
            <div>
              <h2 class="sec-title">Obelisk 1–75 Unlock Timeline</h2>
              <p class="sec-sub">Major menu, drone, skill, and World milestones by Obelisk level</p>
            </div>
          </div>
          <a class="wiki-link" href="https://shminer.miraheze.org/wiki/Obelisk#Unlocks" target="_blank" rel="noopener">Wiki Obelisk Table ↗</a>
        </div>
        <div class="timeline-track" id="timeline-track">${timelineHtml}</div>
      </section>

      <!-- Challenges & Relics -->
      <section class="two-col" id="sec-challenges">
        <div class="panel">
          <div class="sec-head">
            <div class="sec-title-wrap">
              <img class="sec-icon pixel" src="${UI.btnChallenges}" alt="" />
              <div>
                <h2 class="sec-title">Challenges & World Quests ${ob < 10 ? '(Unlocks at OB10)' : ''}</h2>
                <p class="sec-sub">Divine Challenges 1–25 (DC1–10 W3 • DC11+ W4) & World 4 Quests 1–30</p>
              </div>
            </div>
            <div class="world-tabs" id="chal-tabs" style="margin-bottom:0;">
              <button class="tab-btn ${state.chalFilter === 'divine' ? 'active' : ''}" data-cf="divine"><img class="pixel" src="${UI.divineCoin}" alt="" />Divine (${divDone}/25)</button>
              <button class="tab-btn ${state.chalFilter === 'w4q' ? 'active' : ''}" data-cf="w4q"><img class="pixel" src="${UI.w4Monument}" alt="" />W4 Quests (${s.world_4_quest_progress || 0}/30)${worlds < 4 ? ' (Gated)' : ''}</button>
            </div>
          </div>
          <div class="dc-list" id="dc-list">${listHtml}</div>
        </div>

        <div class="panel" id="sec-relics">
          <div class="sec-head">
            <div class="sec-title-wrap">
              <img class="sec-icon pixel" src="${UI.btnRelics}" alt="" />
              <div>
                <h2 class="sec-title">Relics & Divine Chest Odds</h2>
                <p class="sec-sub">31 Relic categories, uncapped Pickaxe/Bomb scaling, and Divine ratio</p>
              </div>
            </div>
            <div class="meta-badges">
              <span class="badge badge-cyan">Total: ${fmt(totalR, 0)}</span>
              <span class="badge ${rate > 0 && rate <= 15000 ? 'badge-green' : 'badge-gold'}">Divines: ${divCount} (${rate > 0 ? '1/' + rate.toLocaleString() : '0'})</span>
            </div>
          </div>
          <div class="relic-grid" id="relic-grid">
            ${orderedRelics.map(r => {
              const val = rels[r.idx] || 0;
              return `
                <div class="relic-box tier-${r.tier}">
                  <img class="pixel" src="${r.img || UI.relicChest}" alt="" />
                  <div style="min-width:0;">
                    <div class="mono" style="font-weight:700;font-size:0.84rem;color:var(--text-main);">${fmt(val, 0)} <span style="font-size:0.66rem;color:var(--text-dim);">${r.tier}</span></div>
                    <div style="font-size:0.7rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${r.name}">${r.name}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#chal-tabs .tab-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({ chalFilter: b.getAttribute('data-cf') }));
  });

  if (typeof setTimeout === 'function') {
    setTimeout(() => {
      const target = container.querySelector('#timeline-track .ms-card.next-up') || container.querySelector('#timeline-track .ms-card.world-blocked');
      const track = container.querySelector('#timeline-track');
      if (target && track) track.scrollLeft = Math.max(0, target.offsetLeft - 240);
    }, 30);
  }
}
