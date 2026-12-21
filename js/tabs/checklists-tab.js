// World 4 Tracker & Interactive Community Checklists (W3 Sheet + W4 Prep Sheet)
import { UI } from '../data/ui-sprites.js';
import { W4_QUESTS } from '../data/challenges.js';
import { DOCKS } from '../data/fishing.js';
import { IDOLS } from '../data/archaeology.js';
import { WORKSHOP_UPGRADES } from '../data/workshop.js';
import { W3_CHECKLIST_SECTIONS, W4_PREP_SECTIONS } from '../data/checklists.js';
import { getWorldsUnlocked, escHtml } from '../engine/format.js';
import { getW4QuestTip, getW4SpeedPenalty } from '../engine/progression-guide.js';

function renderWorld4Tracker(s, hasSave) {
  const ob = s.obelisk_level || 0;
  const worlds = getWorldsUnlocked(s);
  const wq = s.world_4_quest_progress || 0;
  const penalty = getW4SpeedPenalty(wq);

  let w4StatuesBuilt = 0;
  let w4StatuesGilded = 0;
  for (let i = 0; i < 9; i++) {
    const v = s[`statue_${i}_set3`] || 0;
    if (v >= 1) w4StatuesBuilt++;
    if (v >= 2) w4StatuesGilded++;
  }

  const wsArr = s.workshop_array || [];
  const w4WsTotal = WORKSHOP_UPGRADES.filter(u => u.world === 4).length;
  const w4WsStarted = WORKSHOP_UPGRADES.filter(u => u.world === 4 && (wsArr[u.idx] || 0) > 0).length;

  const legTribs = s.fishing_legendary_tribute_levels_array || [];
  const d10T = legTribs[9] || 0;
  const d11T = legTribs[10] || 0;

  const idolsArr = s.idols_array || [];
  const ascIdols = IDOLS.filter(id => id.asc >= 1);
  const ascIdolsUnlocked = ascIdols.filter(id => (idolsArr[id.idx] || 0) > 0).length;

  const upcomingQuests = W4_QUESTS.filter(q => q.q > wq).slice(0, 8);
  const speedColor = penalty <= 30 ? 'var(--green)' : (penalty <= 50 ? 'var(--amber)' : 'var(--red)');

  return `
    ${hasSave && worlds < 4 ? `
      <div class="ref-notice">
        <span>You are currently in <strong>World ${worlds}</strong> (OB ${ob}). World 4 unlocks via the World 4 Monument — use the <strong>W3 Checklist</strong> and <strong>W4 Prep</strong> tabs above to track readiness.</span>
      </div>
    ` : ''}

    <section class="box">
      <div class="stat-cells stat-cells-6">
        <div class="stat-cell">
          <div class="stat-lbl">W4 Speed Debuff</div>
          <div class="stat-val" style="color:${speedColor};">-${penalty}%</div>
          <div class="stat-sub">WQ ${wq} / 30 done</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">W4 Statues</div>
          <div class="stat-val" style="color:${w4StatuesBuilt >= 9 ? 'var(--green)' : 'var(--amber)'};">${w4StatuesBuilt} / 9</div>
          <div class="stat-sub">${w4StatuesGilded} Gilded</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">W4 Workshop</div>
          <div class="stat-val" style="color:${w4WsStarted >= w4WsTotal ? 'var(--green)' : 'var(--amber)'};">${w4WsStarted} / ${w4WsTotal}</div>
          <div class="stat-sub">Upgrades leveled</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">5th Drone Gate</div>
          <div class="stat-val" style="color:${d11T >= 2 ? 'var(--green)' : 'var(--amber)'};">${d11T >= 2 ? 'Unlocked' : `D10 T${d10T} • D11 T${d11T}`}</div>
          <div class="stat-sub">Requires D11 Tribute 2</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">Arch Asc 1–2 Idols</div>
          <div class="stat-val">${ascIdolsUnlocked} / ${ascIdols.length}</div>
          <div class="stat-sub">OB66+ Ascension</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">OB70 Arcanist</div>
          <div class="stat-val" style="color:${ob >= 70 ? 'var(--green)' : 'var(--text)'};">OB ${ob} / 70</div>
          <div class="stat-sub">${ob >= 70 ? 'Unlocked!' : `${70 - ob} Obelisks away`}</div>
        </div>
      </div>
    </section>

    <section class="box">
      <div class="box-head">
        <div>
          <div class="box-title"><img class="pixel" src="${UI.w4Monument}" alt="" /><span>Next World 4 Quests (${wq} / 30 Complete)</span></div>
          <div class="cell-muted" style="margin-top:3px;">Next Tip (WQ${wq + 1}): ${escHtml(getW4QuestTip(wq + 1, s))}</div>
        </div>
        <button class="btn btn-quiet" data-jump-tab="challenges" type="button">View All 30 Quests →</button>
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Quest</th>
              <th>Requirement</th>
              <th>Reward</th>
            </tr>
          </thead>
          <tbody>
            ${upcomingQuests.length ? upcomingQuests.map(q => {
              const isSpeed = q.reward.includes('Speed Debuff');
              return `
                <tr>
                  <td class="cell-nowrap"><span class="tag ${isSpeed ? 'tag-green' : 'tag-amber'}">WQ ${q.q}</span></td>
                  <td>
                    <div class="cell-row">
                      <img class="pixel icon-20" src="${q.img}" alt="" />
                      <strong>${escHtml(q.task)}</strong>
                    </div>
                  </td>
                  <td><span style="${isSpeed ? 'color:var(--green);font-weight:600;' : 'color:var(--text-muted);'}">${escHtml(q.reward)}</span></td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="3" class="cell-muted">All 30 World 4 Quests complete!</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>

    <section class="box">
      <div class="box-head">
        <div class="box-title"><span>World 4 Major Gates & Progression Trackers</span></div>
        <span class="cell-muted">Jump directly to any detailed planner tab</span>
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>System</th>
              <th>Progress</th>
              <th>Next Milestone</th>
              <th>Open</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="cell-nowrap"><div class="cell-row"><img class="pixel icon-20" src="${UI.btnWorkshop}" alt="" /><strong>World 4 Workshop</strong></div></td>
              <td class="mono cell-nowrap">${w4WsStarted} / ${w4WsTotal}</td>
              <td class="cell-muted">Pickaxe/Bomb Dmg, Starfruit All Star Multi, Bomb Recharge, Lootfrog Loot, Golden Void Portal</td>
              <td class="cell-nowrap"><button class="btn btn-quiet" data-jump-tab="workshop" type="button">Workshop →</button></td>
            </tr>
            <tr>
              <td class="cell-nowrap"><div class="cell-row"><img class="pixel icon-20" src="${UI.btnConstruct}" alt="" /><strong>World 4 Statues (Set 3)</strong></div></td>
              <td class="mono cell-nowrap">${w4StatuesBuilt} / 9</td>
              <td class="cell-muted">WQ 6 (1st), WQ 8 (2nd), WQ 14 (4th — Golden Pizza), WQ 19 (6th), WQ 21 (9th)</td>
              <td class="cell-nowrap"><button class="btn btn-quiet" data-jump-tab="construct" type="button">Construct →</button></td>
            </tr>
            <tr>
              <td class="cell-nowrap"><div class="cell-row"><img class="pixel icon-20" src="${DOCKS[10].legImg}" alt="" /><strong>Docks 10–11 Tributes</strong></div></td>
              <td class="mono cell-nowrap">D10 T${d10T}/2 • D11 T${d11T}/2</td>
              <td class="cell-muted">Wiki order: Cheese T1 → Basker T1 → Basker T2 (5th Mining Drone + Hades Idol)</td>
              <td class="cell-nowrap"><button class="btn btn-quiet" data-jump-tab="fishing" type="button">Fishing →</button></td>
            </tr>
            <tr>
              <td class="cell-nowrap"><div class="cell-row"><img class="pixel icon-20" src="${UI.btnArch}" alt="" /><strong>OB66 Arch Asc 1–2 Idols</strong></div></td>
              <td class="mono cell-nowrap">${ascIdolsUnlocked} / ${ascIdols.length}</td>
              <td class="cell-muted">Hestia (Inf Misc Cards), Ares (+50 Fish Drones), Hephaestus (Coal Cost), Hades (Inf Arch Cards)</td>
              <td class="cell-nowrap"><button class="btn btn-quiet" data-jump-tab="arch" type="button">Archaeology →</button></td>
            </tr>
            <tr>
              <td class="cell-nowrap"><div class="cell-row"><img class="pixel icon-20" src="${UI.btnContracts}" alt="" /><strong>W4 Contract Upgrades</strong></div></td>
              <td class="mono cell-nowrap">OB62–OB73</td>
              <td class="cell-muted">Rainbow Vein Multi, Prismatic Floor Multi, All Star Multi, Lootfrog Triple Spawn, OB67+ Portals</td>
              <td class="cell-nowrap"><button class="btn btn-quiet" data-jump-tab="contracts" type="button">Contracts →</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderChecklistSections(sections, s, hasSave, manualChecks, hideCompleted = false) {
  let totalItems = 0;
  let totalDone = 0;
  let autoDoneCount = 0;

  const evaluated = sections.map(sec => {
    let secDone = 0;
    const rows = sec.items.map(item => {
      totalItems++;
      const isAuto = hasSave && typeof item.autoCheck === 'function' && item.autoCheck(s);
      const isManual = !!manualChecks[item.id];
      const done = isAuto || isManual;
      if (done) {
        totalDone++;
        secDone++;
      }
      if (isAuto) autoDoneCount++;
      return { ...item, isAuto, isManual, done };
    });
    const visibleRows = hideCompleted ? rows.filter(r => !r.done) : rows;
    return { ...sec, rows, visibleRows, secDone };
  });

  const pct = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;

  return `
    <section class="box">
      <div class="stat-cells">
        <div class="stat-cell">
          <div class="stat-lbl">Checklist Progress</div>
          <div class="stat-val" style="color:${pct >= 100 ? 'var(--green)' : 'var(--amber)'};">${totalDone} / ${totalItems}</div>
          <div class="stat-sub">${pct}% complete</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">Auto-Detected</div>
          <div class="stat-val" style="color:var(--green);">${autoDoneCount}</div>
          <div class="stat-sub">Verified from save JSON</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">Manual Checks</div>
          <div class="stat-val">${totalDone - autoDoneCount}</div>
          <div class="stat-sub">Saved in browser storage</div>
        </div>
        <div class="stat-cell">
          <div class="stat-lbl">Remaining</div>
          <div class="stat-val" style="color:${totalItems - totalDone === 0 ? 'var(--green)' : 'var(--amber)'};">${totalItems - totalDone}</div>
          <div class="stat-sub">Click any row to toggle</div>
        </div>
      </div>
      <div class="box-body row-between" style="padding:8px 13px;border-top:1px solid var(--border);">
        <label class="inline-check">
          <input type="checkbox" id="chk-hide-completed" ${hideCompleted ? 'checked' : ''} />
          <span>Hide Completed (${totalDone})</span>
        </label>
        <div class="row-wrap">
          <button class="btn btn-quiet" id="btn-export-checks" type="button">Copy Backup</button>
          <button class="btn btn-quiet" id="btn-import-checks" type="button">Restore Backup</button>
          <button class="btn btn-quiet" id="btn-reset-checks" type="button">Reset Manual</button>
          <span id="checks-backup-msg" style="font-size:0.72rem;color:var(--green);"></span>
        </div>
      </div>
    </section>

    ${evaluated.filter(sec => sec.visibleRows.length > 0).map(sec => `
      <section class="box">
        <div class="box-head">
          <div>
            <div class="box-title"><span>${escHtml(sec.title)}</span></div>
            ${sec.note ? `<div class="cell-muted" style="margin-top:2px;">${escHtml(sec.note)}</div>` : ''}
          </div>
          <span class="tag ${sec.secDone >= sec.rows.length ? 'tag-green' : 'tag-amber'}">${sec.secDone} / ${sec.rows.length}</span>
        </div>
        <div class="data-table-wrap">
          <table class="data-table sticky-head">
            <thead>
              <tr>
                <th style="width:86px;">Status</th>
                <th>Milestone</th>
                <th>Notes / Tips</th>
              </tr>
            </thead>
            <tbody>
              ${sec.visibleRows.map(r => `
                <tr class="${r.done ? 'row-locked' : ''}" data-check-row="${r.id}" style="cursor:pointer;">
                  <td class="cell-nowrap">
                    ${r.isAuto
                      ? `<span class="chk-mark is-done" title="Auto-detected from pasted save">✓ Auto</span>`
                      : `<label class="inline-check">
                          <input type="checkbox" data-check-id="${r.id}" ${r.isManual ? 'checked' : ''} />
                          <span class="mono" style="font-size:0.7rem;">${r.isManual ? 'Done' : 'To-Do'}</span>
                        </label>`
                    }
                  </td>
                  <td>
                    <strong style="${r.done ? 'text-decoration:line-through;opacity:0.7;' : ''}">${escHtml(r.label)}</strong>
                  </td>
                  <td class="cell-muted">${r.note ? escHtml(r.note) : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `).join('')}
  `;
}

export function renderChecklistsTab(container, state, store) {
  const s = state.exportData.stats || {};
  const hasSave = state.hasSave;
  const activeSub = state.checklistTab || 'w4';

  let bodyHtml = '';
  if (activeSub === 'w4') {
    bodyHtml = renderWorld4Tracker(s, hasSave);
  } else if (activeSub === 'w3') {
    bodyHtml = renderChecklistSections(W3_CHECKLIST_SECTIONS, s, hasSave, state.manualChecks || {}, !!state.hideCompleted);
  } else {
    bodyHtml = renderChecklistSections(W4_PREP_SECTIONS, s, hasSave, state.manualChecks || {}, !!state.hideCompleted);
  }

  container.innerHTML = `
    <div class="tab-view">
      <section class="box">
        <div class="box-head">
          <div>
            <div class="box-title">
              <img class="pixel" src="${UI.w4Monument}" alt="" />
              <span>World 4 & Community Checklists</span>
            </div>
            <div class="cell-muted" style="margin-top:2px;">Live World 4 progression tracker + Frugal Leopard's W3 Checklist & Hayez's W4 Prep.</div>
          </div>
          <div class="seg-tabs">
            <button class="seg-btn ${activeSub === 'w4' ? 'active' : ''}" data-cl-sub="w4" type="button">World 4 Tracker</button>
            <button class="seg-btn ${activeSub === 'w3' ? 'active' : ''}" data-cl-sub="w3" type="button">W3 Checklist (Sheet)</button>
            <button class="seg-btn ${activeSub === 'w4prep' ? 'active' : ''}" data-cl-sub="w4prep" type="button">W4 Prep (Sheet)</button>
          </div>
        </div>
      </section>
      ${bodyHtml}
    </div>
  `;

  container.querySelectorAll('[data-cl-sub]').forEach(btn => {
    btn.addEventListener('click', () => store.updateFilter({ checklistTab: btn.getAttribute('data-cl-sub') }));
  });

  container.querySelectorAll('[data-jump-tab]').forEach(btn => {
    btn.addEventListener('click', () => store.setTab(btn.getAttribute('data-jump-tab')));
  });

  container.querySelectorAll('[data-check-id]').forEach(cb => {
    cb.addEventListener('change', e => {
      e.stopPropagation();
      store.toggleManualCheck(cb.getAttribute('data-check-id'));
    });
  });

  container.querySelector('#chk-hide-completed')?.addEventListener('change', e => {
    store.updateFilter({ hideCompleted: !!e.target.checked });
  });

  container.querySelector('#btn-export-checks')?.addEventListener('click', async () => {
    const json = JSON.stringify(state.manualChecks || {});
    const msgEl = container.querySelector('#checks-backup-msg');
    try {
      await navigator.clipboard.writeText(json);
      if (msgEl) msgEl.textContent = 'Backup copied!';
      if (typeof window !== 'undefined' && window.__iomToast) window.__iomToast('Checklist backup copied to clipboard.');
    } catch (e) {
      if (typeof window !== 'undefined' && window.prompt) {
        window.prompt('Copy your checklist backup JSON:', json);
      }
    }
  });

  container.querySelector('#btn-import-checks')?.addEventListener('click', () => {
    if (typeof window === 'undefined' || !window.prompt) return;
    const raw = window.prompt('Paste your checklist backup JSON:');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      store.importManualChecks(parsed);
      if (window.__iomToast) window.__iomToast('Checklist backup restored.');
    } catch (err) {
      const msgEl = container.querySelector('#checks-backup-msg');
      if (msgEl) {
        msgEl.textContent = 'Invalid backup JSON.';
        msgEl.style.color = 'var(--red)';
      }
    }
  });

  container.querySelector('#btn-reset-checks')?.addEventListener('click', () => {
    store.resetManualChecks();
    if (typeof window !== 'undefined' && window.__iomToast) window.__iomToast('Manual checklist marks cleared.');
  });

  container.querySelectorAll('[data-check-row]').forEach(row => {
    row.addEventListener('click', e => {
      if (e.target && e.target.tagName === 'INPUT') return;
      const cb = row.querySelector('[data-check-id]');
      if (cb) {
        store.toggleManualCheck(cb.getAttribute('data-check-id'));
      }
    });
  });
}
