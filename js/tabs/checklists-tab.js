// World 4 Tracker & Interactive Community Checklists (W3 Sheet + W4 Prep Sheet)
import { UI } from '../data/ui-sprites.js';
import { W4_QUESTS } from '../data/challenges.js';
import { DOCKS } from '../data/fishing.js';
import { IDOLS } from '../data/archaeology.js';
import { WORKSHOP_UPGRADES } from '../data/workshop.js';
import { W3_CHECKLIST_SECTIONS, W4_PREP_SECTIONS } from '../data/checklists.js';
import { getWorldsUnlocked, escHtml } from '../engine/format.js';
import { getW4QuestTip, getW4SpeedPenalty } from '../engine/progression-guide.js';

function renderWorld4Tracker(s, hasSave, store) {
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

  const w4Banner = hasSave && worlds < 4
    ? `<div class="ref-notice" style="margin-bottom:12px;">
        <span>You are currently in <strong>World ${worlds}</strong> (OB ${ob}). World 4 unlocks via the World 4 Monument — use the <strong>W3 Checklist</strong> and <strong>W4 Prep</strong> tabs above to track your readiness.</span>
      </div>`
    : '';

  return `
    ${w4Banner}
    <div class="stat-strip">
      <div class="stat-cell">
        <div class="stat-label">W4 Speed Debuff</div>
        <div class="stat-val ${penalty <= 30 ? 'good' : penalty <= 50 ? 'accent' : 'warn'}">-${penalty}%</div>
        <div class="stat-sub">WQ ${wq} / 30 done</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">W4 Statues</div>
        <div class="stat-val ${w4StatuesBuilt >= 9 ? 'good' : 'accent'}">${w4StatuesBuilt} / 9</div>
        <div class="stat-sub">${w4StatuesGilded} Gilded</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">W4 Workshop</div>
        <div class="stat-val ${w4WsStarted >= w4WsTotal ? 'good' : 'accent'}">${w4WsStarted} / ${w4WsTotal}</div>
        <div class="stat-sub">Upgrades leveled</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">5th Drone Gate</div>
        <div class="stat-val ${d11T >= 2 ? 'good' : 'warn'}">${d11T >= 2 ? 'Unlocked' : `D10 T${d10T} • D11 T${d11T}`}</div>
        <div class="stat-sub">Requires D11 Tribute 2</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Arch Asc 1–2 Idols</div>
        <div class="stat-val">${ascIdolsUnlocked} / ${ascIdols.length}</div>
        <div class="stat-sub">OB66+ Ascension</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">OB70 Arcanist</div>
        <div class="stat-val ${ob >= 70 ? 'good' : ''}">OB ${ob} / 70</div>
        <div class="stat-sub">${ob >= 70 ? 'Unlocked!' : `${70 - ob} Obelisks away`}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div>
          <div class="card-title"><img class="pixel" src="${UI.w4Monument}" alt="" />Next World 4 Quests (${wq} / 30 Complete)</div>
          <div class="card-sub">Next Tip (WQ${wq + 1}): ${escHtml(getW4QuestTip(wq + 1, s))}</div>
        </div>
        <button class="btn btn-quiet" data-jump-tab="challenges" type="button">View All 30 Quests →</button>
      </div>
      <div class="table-wrap">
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
                  <td><span class="tag ${isSpeed ? 'tag-green' : 'tag-amber'}">WQ ${q.q}</span></td>
                  <td>
                    <div class="item-cell">
                      <img class="pixel" src="${q.img}" alt="" />
                      <span class="item-name">${escHtml(q.task)}</span>
                    </div>
                  </td>
                  <td><span class="${isSpeed ? 'good' : ''}">${escHtml(q.reward)}</span></td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="3" class="muted">All 30 World 4 Quests complete!</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div>
          <div class="card-title">World 4 Major Gates & Progression Trackers</div>
          <div class="card-sub">Click any row to jump directly to its detailed planner tab.</div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>System</th>
              <th>Progress</th>
              <th>Next Milestone</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><div class="item-cell"><img class="pixel" src="${UI.btnWorkshop}" alt="" /><span class="item-name">World 4 Workshop</span></div></td>
              <td><span class="mono">${w4WsStarted} / ${w4WsTotal}</span></td>
              <td class="muted">Pickaxe/Bomb Dmg, Starfruit All Star Multi, Bomb Recharge, Lootfrog Loot, Golden Void Portal</td>
              <td><button class="btn btn-quiet" data-jump-tab="workshop" type="button">Workshop →</button></td>
            </tr>
            <tr>
              <td><div class="item-cell"><img class="pixel" src="${UI.btnConstruct}" alt="" /><span class="item-name">World 4 Statues (Set 3)</span></div></td>
              <td><span class="mono">${w4StatuesBuilt} / 9</span></td>
              <td class="muted">WQ 6 (1st), WQ 8 (2nd), WQ 14 (4th — Golden Pizza), WQ 19 (6th), WQ 21 (9th)</td>
              <td><button class="btn btn-quiet" data-jump-tab="construct" type="button">Construct →</button></td>
            </tr>
            <tr>
              <td><div class="item-cell"><img class="pixel" src="${DOCKS[10].legImg}" alt="" /><span class="item-name">Docks 10–11 Tributes</span></div></td>
              <td><span class="mono">D10 T${d10T}/2 • D11 T${d11T}/2</span></td>
              <td class="muted">D10 T1 (All Star 1.2x), D10 T2 (Golden Lantern), D11 T1 (Drone Caps +5), D11 T2 (5th Mining Drone!)</td>
              <td><button class="btn btn-quiet" data-jump-tab="fishing" type="button">Fishing →</button></td>
            </tr>
            <tr>
              <td><div class="item-cell"><img class="pixel" src="${UI.btnArch}" alt="" /><span class="item-name">OB66 Arch Asc 1–2 Idols</span></div></td>
              <td><span class="mono">${ascIdolsUnlocked} / ${ascIdols.length}</span></td>
              <td class="muted">Hestia (Inf Misc Cards), Ares (+50 Fish Drones), Hephaestus (Coal Cost), Hades (Inf Arch Cards)</td>
              <td><button class="btn btn-quiet" data-jump-tab="arch" type="button">Archaeology →</button></td>
            </tr>
            <tr>
              <td><div class="item-cell"><img class="pixel" src="${UI.btnContracts}" alt="" /><span class="item-name">W4 Contract Upgrades</span></div></td>
              <td><span class="mono">OB62–OB73</span></td>
              <td class="muted">Rainbow Vein Multi, Prismatic Floor Multi, All Star Multi, Lootfrog Triple Spawn, OB67+ Portals</td>
              <td><button class="btn btn-quiet" data-jump-tab="contracts" type="button">Contracts →</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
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
    <div class="stat-strip">
      <div class="stat-cell">
        <div class="stat-label">Checklist Progress</div>
        <div class="stat-val ${pct >= 100 ? 'good' : 'accent'}">${totalDone} / ${totalItems}</div>
        <div class="stat-sub">${pct}% complete</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Auto-Detected</div>
        <div class="stat-val good">${autoDoneCount}</div>
        <div class="stat-sub">Verified from save JSON</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Manual Checks</div>
        <div class="stat-val">${totalDone - autoDoneCount}</div>
        <div class="stat-sub">Saved in browser storage</div>
      </div>
      <div class="stat-cell">
        <div class="stat-label">Remaining</div>
        <div class="stat-val ${totalItems - totalDone === 0 ? 'good' : 'warn'}">${totalItems - totalDone}</div>
        <div class="stat-sub">Click any row to toggle</div>
      </div>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
      <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.76rem;color:var(--text-muted);cursor:pointer;">
        <input type="checkbox" id="chk-hide-completed" ${hideCompleted ? 'checked' : ''} />
        <span>Hide Completed (${totalDone})</span>
      </label>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-quiet" id="btn-export-checks" type="button" style="font-size:0.72rem;">Copy Backup</button>
        <button class="btn btn-quiet" id="btn-import-checks" type="button" style="font-size:0.72rem;">Restore Backup</button>
        <button class="btn btn-quiet" id="btn-reset-checks" type="button" style="font-size:0.72rem;">Reset Manual</button>
        <span id="checks-backup-msg" style="font-size:0.72rem;color:var(--green);"></span>
      </div>
    </div>

    ${evaluated.filter(sec => sec.visibleRows.length > 0).map(sec => `
      <div class="card">
        <div class="card-head">
          <div>
            <div class="card-title">${escHtml(sec.title)}</div>
            ${sec.note ? `<div class="card-sub">${escHtml(sec.note)}</div>` : ''}
          </div>
          <span class="tag ${sec.secDone >= sec.rows.length ? 'tag-green' : 'tag-amber'}">${sec.secDone} / ${sec.rows.length}</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:76px;">Status</th>
                <th>Milestone</th>
                <th>Notes / Tips</th>
              </tr>
            </thead>
            <tbody>
              ${sec.visibleRows.map(r => `
                <tr class="${r.done ? 'row-done' : ''}" data-check-row="${r.id}" style="cursor:pointer;">
                  <td>
                    ${r.isAuto
                      ? `<span class="tag tag-green" title="Auto-detected from pasted save">✓ Auto</span>`
                      : `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                          <input type="checkbox" data-check-id="${r.id}" ${r.isManual ? 'checked' : ''} />
                          <span class="mono" style="font-size:11px;">${r.isManual ? 'Done' : 'To-Do'}</span>
                        </label>`
                    }
                  </td>
                  <td>
                    <span class="item-name" style="${r.done ? 'text-decoration:line-through;opacity:0.65;' : ''}">${escHtml(r.label)}</span>
                  </td>
                  <td class="muted">${r.note ? escHtml(r.note) : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `).join('')}
  `;
}

export function renderChecklistsTab(container, state, store) {
  const s = state.exportData.stats || {};
  const hasSave = state.hasSave;
  const activeSub = state.checklistTab || 'w4';

  let bodyHtml = '';
  if (activeSub === 'w4') {
    bodyHtml = renderWorld4Tracker(s, hasSave, store);
  } else if (activeSub === 'w3') {
    bodyHtml = renderChecklistSections(W3_CHECKLIST_SECTIONS, s, hasSave, state.manualChecks || {}, !!state.hideCompleted);
  } else {
    bodyHtml = renderChecklistSections(W4_PREP_SECTIONS, s, hasSave, state.manualChecks || {}, !!state.hideCompleted);
  }

  container.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">World 4 & Community Checklists</h1>
        <div class="page-sub">Live World 4 progression tracker + Frugal Leopard's W3 Checklist & Hayez's W4 Prep from your Google Sheet.</div>
      </div>
      <div class="seg">
        <button class="seg-btn ${activeSub === 'w4' ? 'active' : ''}" data-cl-sub="w4" type="button">World 4 Tracker</button>
        <button class="seg-btn ${activeSub === 'w3' ? 'active' : ''}" data-cl-sub="w3" type="button">W3 Checklist (Sheet)</button>
        <button class="seg-btn ${activeSub === 'w4prep' ? 'active' : ''}" data-cl-sub="w4prep" type="button">W4 Prep (Sheet)</button>
      </div>
    </div>
    ${bodyHtml}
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
      if (msgEl) msgEl.textContent = 'Backup copied to clipboard!';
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
