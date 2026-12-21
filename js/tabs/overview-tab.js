// Overview Tab — 0-Import Landing Screen & Grounded World 1–4 Progression Workspace
import { UI } from '../data/ui-sprites.js';
import { SAMPLE_SAVES } from '../data/sample-saves.js';
import { OBELISKS } from '../data/obelisks.js';
import { VEINS, STATUE_DEFS } from '../data/construct.js';
import { DRONES } from '../data/drones.js';
import { ITEMS } from '../data/items-relics.js';
import { SKILLS } from '../data/skills.js';
import { STARS } from '../data/stargazing.js';
import { fmt, arrSum, getDroneSlotCount, formatExportTimestamp } from '../engine/format.js';
import { simulateNextObelisk } from '../engine/combat-sim.js';
import { buildGateSequence, buildMonumentReadiness } from '../engine/gate-sequence.js';
import { buildRoadmapCards } from '../engine/roadmap.js';
import { detectProgressionStage, computeObeliskPierceBreakdown } from '../engine/progression-guide.js';
import { renderMiniDroneStrip } from './drone-strip.js';
import { TAB_REGISTRY } from './registry.js';

function chkBadge(itemState) {
  if (itemState === 'done') return '<span class="chk-mark is-done">✓ Done</span>';
  if (itemState === 'todo') return '<span class="chk-mark is-todo">✗ Todo</span>';
  return '<span class="chk-mark is-lock">Gated</span>';
}

function renderZeroImportOverview(container, store) {
  const refMenus = TAB_REGISTRY.filter(t => t.refCard).map(t => ({
    id: t.id,
    name: t.label,
    sub: t.sub,
    icon: t.icon,
  }));

  container.innerHTML = `
    <div class="empty-import-wrap">
      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnObelisk}" alt="" />
            <span>Import ExportStats Save</span>
          </div>
          <span class="mono" style="font-size:0.72rem;color:var(--text-dim);">Worlds 1–4 • OB 1–75 • 0–5 Drones</span>
        </div>
        <div class="box-body" style="display:flex;flex-direction:column;gap:10px;">
          <p style="font-size:0.8rem;color:var(--text-muted);">
            In Idle Obelisk Miner, open <strong>Stats → Export Stats</strong> (or enter code <code class="mono">EXPORTSTATS</code>), then paste below or press <strong>Ctrl+V</strong> anywhere on this page.
          </p>
          <textarea id="zero-import-textarea" class="import-textarea" style="height:105px;" spellcheck="false" placeholder='Paste {"stats":{"obelisk_level":...},"time":...,"version":"v2.2.62"} here...'></textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <span id="zero-import-status" class="import-msg" style="color:var(--text-muted);">Saved locally in your browser only when you paste your own export.</span>
            <div style="display:flex;gap:6px;">
              <button class="btn" id="zero-btn-clip" type="button">Paste Clipboard</button>
              <button class="btn btn-primary" id="zero-btn-load" type="button">Load Save</button>
            </div>
          </div>
          <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:0.74rem;color:var(--text-muted);margin-right:2px;">Or preview a sample stage:</span>
            ${SAMPLE_SAVES.map(pr => `
              <button class="btn btn-quiet" type="button" data-zero-preset="${pr.key}" title="${pr.label}">
                ${pr.shortLabel}
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnStats}" alt="" />
            <span>Browse Reference Tables (No Save Required)</span>
          </div>
        </div>
        <div class="menu-progress-grid">
          ${refMenus.map(m => `
            <a class="menu-prog-cell" href="#${m.id}" data-goto-tab="${m.id}">
              <div class="menu-prog-top">
                <span class="menu-prog-name"><img class="pixel" src="${m.icon}" alt="" /> ${m.name}</span>
                <span class="mono" style="font-size:0.7rem;color:var(--text-dim);">→</span>
              </div>
              <div class="menu-prog-sub">${m.sub}</div>
            </a>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  const txtEl = container.querySelector('#zero-import-textarea');
  const msgEl = container.querySelector('#zero-import-status');

  function applyRaw(raw) {
    try {
      store.parseAndApplyRawJson(raw);
    } catch (err) {
      msgEl.textContent = 'Invalid ExportStats JSON: ' + err.message;
      msgEl.style.color = 'var(--red)';
    }
  }

  txtEl.addEventListener('paste', e => {
    const clip = e.clipboardData || window.clipboardData;
    const pasted = clip ? clip.getData('text') : '';
    if (pasted && pasted.trim()) {
      e.preventDefault();
      txtEl.value = pasted.trim();
      applyRaw(pasted);
    }
  });

  container.querySelector('#zero-btn-load').addEventListener('click', () => {
    if (!txtEl.value.trim()) {
      txtEl.focus();
      msgEl.textContent = 'Paste your ExportStats JSON into the box first.';
      msgEl.style.color = 'var(--amber)';
      return;
    }
    applyRaw(txtEl.value);
  });

  container.querySelector('#zero-btn-clip').addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        txtEl.value = text.trim();
        applyRaw(text);
      }
    } catch (err) {
      txtEl.focus();
      msgEl.textContent = 'Press Ctrl+V inside the box.';
      msgEl.style.color = 'var(--amber)';
    }
  });

  container.querySelectorAll('[data-zero-preset]').forEach(btn => {
    btn.addEventListener('click', () => store.loadPreset(btn.getAttribute('data-zero-preset')));
  });

  container.querySelectorAll('[data-goto-tab]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      store.setTab(link.getAttribute('data-goto-tab'));
    });
  });
}

export function renderOverviewTab(container, state, store) {
  if (!state.hasSave) {
    renderZeroImportOverview(container, store);
    return;
  }

  const s = state.exportData.stats || {};
  const sim = simulateNextObelisk(s, state.activeBuffs);
  const { ob, nextOb, worlds, obGate, boss } = sim;
  const droneCount = getDroneSlotCount(s);
  const stageGuide = detectProgressionStage(s);
  const piercePlan = computeObeliskPierceBreakdown(s, sim, state.activeBuffs);

  const designIdx = (Math.max(1, nextOb) - 1) % 15;
  const obSprite = OBELISKS[designIdx]?.img || UI.btnObelisk;
  const curFloor = s.current_floor || 1;
  const curZone = VEINS.find(v => {
    const [a, b] = v.floors.split('–').map(Number);
    return curFloor >= a && curFloor <= b;
  }) || VEINS[0];

  const equippedDrones = DRONES.filter(d => s[`is_drone_${d.key}_equipped`]).slice(0, 5);
  const expTime = formatExportTimestamp(state.exportData.time);
  const totalPetLvls = arrSum(s.pet_array);
  const totalRelics = arrSum(s.relics_array);
  const divRelics = (s.relics_array?.[15] || 0) + (s.relics_array?.[26] || 0) + (s.relics_array?.[27] || 0) + (s.relics_array?.[28] || 0) + (s.relics_array?.[30] || 0);

  const hamRem = sim.expHamActive ? ` • ${sim.hamRemDays}d on save` : '';
  const primRem = sim.expPrimalActive ? ` • ${sim.primalRemDays}d on save` : '';
  const cakeRem = sim.expCakeActive ? ` • ${sim.cakeRemDays}d on save` : '';

  const gateSeq = buildGateSequence(s);
  const readiness = buildMonumentReadiness(s);
  const doneGates = readiness.gates.filter(g => g.done).length;

  const recs = buildRoadmapCards(s, state.playMode);
  const actionableCount = recs.filter(r => !r.blocked).length;
  const blockedCount = recs.filter(r => r.blocked).length;
  const shownRecs = recs.filter(r => {
    if (state.oracleFilter === 'actionable') return !r.blocked;
    if (state.oracleFilter === 'blocked') return r.blocked;
    return true;
  });

  const systemsModel = buildSystemsSummary(s, worlds, droneCount);

  const combatTagCls = sim.realisticNow ? 'tag-green' : (sim.canPierce ? 'tag-amber' : 'tag-red');
  const combatTagText = sim.realisticNow
    ? `KILLABLE (${sim.attemptsNeeded} ${sim.attemptsNeeded === 1 ? 'try' : 'tries'})`
    : (sim.canPierce
      ? `${fmt(sim.attemptsNeeded, 1)} FIGHTS${obGate.gated ? ` (W${obGate.reqWorld} GATE)` : ''}`
      : `ARMOR WALL (${sim.armorRatioPct.toFixed(1)}%)`);

  container.innerHTML = `
    <div class="tab-view">
      <!-- 1. COMPACT ACCOUNT & OBELISK COMBAT ROW -->
      <section class="overview-top">
        <div class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.btnObelisk}" alt="" />
              <span>Account Snapshot</span>
            </div>
            <div class="box-meta">
              <span>${state.exportData.version || 'Export'} • ${expTime}</span>
            </div>
          </div>
          <div class="account-stage-row">
            <div class="ob-thumb">
              <img class="pixel" src="${obSprite}" alt="Obelisk ${nextOb}" />
            </div>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.92rem;color:var(--text);">
                World ${worlds} • Obelisk ${ob} Cleared
              </div>
              <div style="font-size:0.76rem;color:var(--text-muted);margin-top:2px;">
                Floor ${curFloor} (${curZone.zone}) • ${worlds < 4 ? `Next Monument: World ${worlds + 1}` : `World 4 Quests: ${s.world_4_quest_progress || 0}/30`}
              </div>
            </div>
            ${equippedDrones.length ? `
              <div class="eq-drone-inline" title="Equipped Drones">
                ${equippedDrones.map(d => `<img class="pixel" src="${d.img}" title="${d.name} (Gr ${s[d.key + '_fuel_grade'] || 0})" alt="${d.name}" />`).join('')}
              </div>
            ` : ''}
          </div>
          <div class="stat-cells">
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.pickaxeDmg}" alt="" /> Pickaxe Dmg</div>
              <div class="stat-val">${fmt(s.pickaxe_damage)}</div>
              <div class="stat-sub">Pickaxe Lv ${s.regular_upgrades_array?.[0] || 0}/171</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.bombDmg}" alt="" /> Bomb Dmg</div>
              <div class="stat-val">${fmt(s.bomb_damage)}</div>
              <div class="stat-sub">Cap ${fmt(s.bomb_capacity, 0)}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.droneCountIcon}" alt="" /> Drone Slots</div>
              <div class="stat-val">${droneCount} / 5</div>
              <div class="stat-sub">${ob < 18 ? 'Fuel @ OB18' : `${equippedDrones.length} equipped`}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.gameSpeed}" alt="" /> Game Speed</div>
              <div class="stat-val">${(s.game_speed_multi || 1).toFixed(2)}x</div>
              <div class="stat-sub">${worlds === 3 ? 'W4 starts -80%' : `World ${worlds}`}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.btnPets}" alt="" /> Pet Levels</div>
              <div class="stat-val">${totalPetLvls}</div>
              <div class="stat-sub">${ob < 17 ? 'Unlocks @ OB17' : `${(s.pet_array || []).filter(x => x > 0).length}/16 unlocked`}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.blackHole}" alt="" /> Black Hole</div>
              <div class="stat-val">${worlds < 3 && (s.black_hole_level || 0) === 0 ? 'W3' : `Lv ${s.black_hole_level || 0}`}</div>
              <div class="stat-sub">${worlds < 3 ? 'World 3 unlock' : 'Max Lv 30'}</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.divineChest}" alt="" /> Divines</div>
              <div class="stat-val">${divRelics}</div>
              <div class="stat-sub">${fmt(totalRelics, 0)} chests</div>
            </div>
            <div class="stat-cell">
              <div class="stat-lbl"><img class="pixel" src="${UI.w4Monument}" alt="" /> Gate Ready</div>
              <div class="stat-val">${doneGates}/${readiness.gates.length}</div>
              <div class="stat-sub">${worlds < 4 ? `W${worlds + 1} Monument` : 'W4 Benchmarks'}</div>
            </div>
          </div>
        </div>

        <div class="box">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.obArmor}" alt="" />
              <span>Obelisk ${nextOb} Combat</span>
            </div>
            <span class="tag ${combatTagCls}">${combatTagText}</span>
          </div>
          <div class="combat-body">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:0.77rem;">
              <span style="color:var(--text-muted);">Base Pickaxe Dmg vs OB${nextOb} Reduced Armor</span>
              <strong class="mono" style="color:${sim.canPierce ? 'var(--green)' : 'var(--red)'};">${fmt(sim.buffedBaseDmg)} / ${fmt(boss.effArmor)}</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${sim.realisticNow ? 'bar-green' : (sim.canPierce ? 'bar-gold' : 'bar-red')}" style="width:${sim.armorRatioPct}%;"></div>
            </div>
            <div class="combat-numbers">
              <div><span style="color:var(--text-muted);">OB${nextOb} HP:</span> <strong class="mono">${fmt(boss.baseHp)}</strong></div>
              <div><span style="color:var(--text-muted);">Dmg/${sim.fightSec}s:</span> <strong class="mono">${sim.canPierce ? fmt(sim.dmgPerAttempt) : '0'}</strong></div>
              <div><span style="color:var(--text-muted);">Tries:</span> <strong class="mono">${sim.canPierce ? fmt(sim.attemptsNeeded, 1) : 'Blocked'}</strong></div>
            </div>
            <div style="font-size:0.74rem;color:var(--text-muted);line-height:1.36;">
              ${obGate.gated
                ? `Gated by <strong>World ${obGate.reqWorld}</strong>: ${!sim.canPierce
                  ? `current damage reaches ${sim.armorRatioPct.toFixed(1)}% of OB${nextOb} armor. Build World ${obGate.reqWorld} Monument for W${obGate.reqWorld} damage upgrades first.`
                  : `${fmt(sim.attemptsNeeded, 1)} fights in World ${worlds}; build World ${obGate.reqWorld} Monument first.`}`
                : (!sim.canPierce
                  ? `Need <strong>${(boss.effArmor / Math.max(1, sim.buffedBaseDmg)).toFixed(2)}x</strong> more Pickaxe Damage to pierce OB${nextOb} armor.`
                  : `Pierces OB${nextOb} armor (~${fmt(sim.attemptsNeeded, 0)} ${sim.attemptsNeeded === 1 ? 'try' : 'tries'}).`)}
            </div>
            <div class="buff-toggles" id="buff-toggles">
              ${sim.hasTier2Items || sim.expHamActive ? `
                <button class="buff-chip ${state.activeBuffs.hamburger ? 'active' : ''}" data-buff="hamburger" type="button">
                  <img class="pixel" src="${ITEMS.find(i => i.idx === 14).img}" alt="" /> Hamburger (${sim.hamBaseFactor.toFixed(2)}x${hamRem})
                </button>
              ` : ''}
              <button class="buff-chip ${state.activeBuffs.primal ? 'active' : ''}" data-buff="primal" type="button">
                <img class="pixel" src="${ITEMS.find(i => i.idx === 3).img}" alt="" /> ${(s.black_hole_level || 0) >= 13 ? 'Golden ' : ''}Primal (${sim.primalBaseFactor.toFixed(1)}x${primRem})
              </button>
              <button class="buff-chip ${state.activeBuffs.cake ? 'active' : ''}" data-buff="cake" type="button">
                <img class="pixel" src="${ITEMS.find(i => i.idx === 2).img}" alt="" /> Rock Cake (1.3x${cakeRem})
              </button>
              <button class="buff-chip ${state.activeBuffs.foods ? 'active' : ''}" data-buff="foods" type="button">
                <img class="pixel" src="${ITEMS.find(i => i.idx === 1).img}" alt="" /> Foods${sim.expFoodsActive ? ' • active' : ''}
              </button>
            </div>
            ${piercePlan && piercePlan.levers.length ? `
              <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);font-size:0.73rem;">
                <div style="color:var(--text-muted);margin-bottom:4px;">
                  <strong>How to beat OB${nextOb}:</strong> ${piercePlan.gapLabel}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">
                  ${piercePlan.levers.map(lv => lv.tab
                    ? `<button class="btn btn-quiet" style="font-size:0.7rem;padding:2px 7px;" data-goto-tab="${lv.tab}" type="button" title="${lv.gain}">${lv.name} →</button>`
                    : `<span class="tag tag-amber" style="font-size:0.7rem;">${lv.name} (${lv.gain})</span>`
                  ).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </section>

      <!-- 1B. WIKI PROGRESSION STAGE ADVISOR (COLLAPSIBLE) -->
      <details class="box guide-details" open>
        <summary class="box-head" style="cursor:pointer;list-style:none;">
          <div class="box-title">
            <img class="pixel" src="${worlds >= 4 ? UI.w4Monument : UI.btnChallenges}" alt="" />
            <span>Progression Guide: ${stageGuide.title}</span>
          </div>
          <div class="box-meta" style="display:flex;align-items:center;gap:8px;">
            <span class="tag tag-amber">${stageGuide.badge}</span>
            <a class="btn btn-quiet" href="${stageGuide.wikiUrl}" target="_blank" rel="noopener" style="font-size:0.72rem;padding:2px 8px;text-decoration:none;">Wiki Guide ↗</a>
          </div>
        </summary>
        <div class="box-body" style="display:flex;flex-direction:column;gap:8px;font-size:0.77rem;">
          <div style="color:var(--text-muted);line-height:1.38;">${stageGuide.summary}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;padding:7px 10px;">
              <div style="font-weight:700;color:var(--green);font-size:0.71rem;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">Focus Right Now</div>
              <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:3px;color:var(--text);">
                ${stageGuide.focusNow.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>
            <div style="background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;padding:7px 10px;">
              <div style="font-weight:700;color:var(--amber);font-size:0.71rem;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">Watch Out / Don't Waste Time</div>
              <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:3px;color:var(--text-muted);">
                ${stageGuide.avoidOrWatch.map(t => `<li>${t}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </details>

      <!-- 2. TWO-COLUMN PROGRESSION WORKSPACE: GATE CHECKLIST + TO-DO LIST -->
      <section class="overview-workspace">
        <!-- Left: Unified World Gate Checklist (Preserves green ✓ Done & red ✗ Todo) -->
        <div class="box" id="sec-blockers">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.w4Monument}" alt="" />
              <span>${gateSeq.title}</span>
            </div>
            <span class="tag tag-amber">${doneGates}/${readiness.gates.length}</span>
          </div>
          <div class="box-body-flush">
            ${gateSeq.phases.slice(0, 3).map(ph => `
              <div class="checklist-group">
                <div class="checklist-group-title">${ph.heading}</div>
                <ul class="checklist-items">
                  ${ph.items.map(it => `<li>${chkBadge(it.state)} <span>${it.html}</span></li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Right: Dense Actionable To-Do Rows with N Animated Drones -->
        <div class="box" id="sec-oracle">
          <div class="box-head">
            <div class="box-title">
              <img class="pixel" src="${UI.happybotAnim}" alt="" />
              <span>To-Do List</span>
            </div>
            <div class="seg-tabs" id="oracle-tabs">
              <button class="seg-btn ${state.oracleFilter === 'actionable' ? 'active' : ''}" data-of="actionable" type="button">
                To-Do (${actionableCount})
              </button>
              <button class="seg-btn ${state.oracleFilter === 'blocked' ? 'active' : ''}" data-of="blocked" type="button">
                Gated (${blockedCount})
              </button>
              <button class="seg-btn ${state.oracleFilter === 'all' ? 'active' : ''}" data-of="all" type="button">
                All (${recs.length})
              </button>
            </div>
          </div>
          <div class="todo-list" id="oracle-grid">
            ${shownRecs.map(r => `
              <div class="todo-row ${r.blocked ? 'is-gated' : ''}">
                <div class="todo-icon"><img class="pixel" src="${r.img}" alt="" /></div>
                <div class="todo-main">
                  <div class="todo-title-line">
                    <span class="todo-title">${r.title}</span>
                    ${r.blocked ? `<span class="tag tag-red">${r.blockerLabel || 'Gated'}</span>` : ''}
                    <a class="todo-wiki" href="${r.url}" target="_blank" rel="noopener">Wiki ↗</a>
                  </div>
                  ${r.prereqs ? `
                    <div class="todo-reqs">
                      ${r.prereqs.map(p => `<span class="req-tag ${p.met ? 'met' : 'unmet'}">${p.met ? '✓' : '✗'} ${p.label}</span>`).join('')}
                    </div>
                  ` : ''}
                  ${r.blocked && r.blockerWhy ? `<div class="todo-gate-note">${r.blockerWhy}</div>` : ''}
                  <div class="todo-how">${r.how}</div>
                </div>
                ${!r.blocked ? `<div class="todo-drones-cell">${renderMiniDroneStrip(r.drones, r.loadoutId, r.droneFloor)}</div>` : '<div></div>'}
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 3. COMPACT 12-MENU PROGRESS GRID -->
      <section class="box" id="sec-radar">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnStats}" alt="" />
            <span>Menu Progress</span>
          </div>
          <div class="box-meta">
            <span>Overall Index: <strong>${systemsModel.avgPct}%</strong></span>
          </div>
        </div>
        <div class="menu-progress-grid" id="systems-grid">
          ${systemsModel.systems.map(sys => {
            const pct = Math.min(100, (sys.cur / sys.max) * 100);
            const barCls = pct >= 95 ? 'bar-green' : (pct >= 60 ? 'bar-cyan' : 'bar-gold');
            return `
              <a class="menu-prog-cell" href="#${sys.tab}" data-goto-tab="${sys.tab}">
                <div class="menu-prog-top">
                  <span class="menu-prog-name"><img class="pixel" src="${sys.icon}" alt="" /> ${sys.name}</span>
                  <span class="menu-prog-pct">${pct.toFixed(0)}%</span>
                </div>
                <div class="bar-track" style="height:5px;">
                  <div class="bar-fill ${barCls}" style="width:${pct}%;"></div>
                </div>
                <div class="menu-prog-sub">${sys.sub}</div>
              </a>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('#buff-toggles .buff-chip').forEach(btn => {
    btn.addEventListener('click', () => store.toggleBuff(btn.getAttribute('data-buff')));
  });

  container.querySelectorAll('#oracle-tabs .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => store.updateFilter({ oracleFilter: btn.getAttribute('data-of') }));
  });

  container.querySelectorAll('[data-jump-loadout]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      store.jumpToLoadout(link.getAttribute('data-jump-loadout'));
    });
  });

  container.querySelectorAll('[data-goto-tab]').forEach(card => {
    card.addEventListener('click', e => {
      e.preventDefault();
      store.setTab(card.getAttribute('data-goto-tab'));
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) {}
      }
    });
  });
}

function buildSystemsSummary(s, worlds, droneCount) {
  const statuePts = STATUE_DEFS.reduce((acc, st) => acc + (s[`statue_${st.idx}_set${st.set}`] || 0), 0);
  const veinPts = Math.min(42, Math.max(0, (s.vein_researched_array || 0) + (s.vein_2x_spawn_array || 0)));
  const petPts = arrSum(s.pet_array) + arrSum(s.pet_skin_set_a_array) + arrSum(s.pet_skin_set_b_array) + arrSum(s.pet_quest_array);
  const skillPts = arrSum(s.skill_tree_nodes_array);
  const maxSkillPts = SKILLS.reduce((a, x) => a + x.cap, 0);
  const starPts = arrSum(s.stars_star_level_array) + arrSum(s.stars_regular_upgrades_array) + arrSum(s.stars_super_star_upgrades_array) + (s.black_hole_level || 0);
  const maxStarPts = STARS.reduce((a, x) => a + x.maxCap, 0) + 363 + 258 + 30;
  const fishPts = arrSum(s.fishing_upgrades_array) + arrSum(s.fishing_enhance_array) + arrSum(s.fishing_notices_array) + arrSum(s.fishing_regular_card_array) + arrSum(s.fishing_legendary_card_levels_array) + arrSum(s.fishing_legendary_tribute_levels_array);
  const maxFishPts = 495 + 500 + 659 + 44 * 4 + 11 * 4 + 11 * 3;
  const droneGrades = DRONES.reduce((a, d) => a + (s[d.key + '_fuel_grade'] || 0), 0);
  const maxDroneGrades = DRONES.reduce((a, d) => a + d.maxGrade, 0);
  const idolDiscovered = (s.idols_array || []).filter(x => x > 0).length;
  const chalPts = arrSum(s.challenge_upgrades_array);
  const wkPts = arrSum(s.workshop_array);
  const gemPts = arrSum(s.gem_upgrades_array);

  const systems = [
    { name: 'Obelisks', tab: 'challenges', icon: UI.btnObelisk, cur: s.obelisk_level || 0, max: 75, sub: `OB ${s.obelisk_level || 0}/75` },
    { name: 'Worlds & Quests', tab: worlds >= 4 ? 'checklists' : 'construct', icon: UI.w4Monument, cur: worlds * 10 + (s.world_4_quest_progress || 0), max: 70, sub: `World ${worlds}/4 • WQ ${s.world_4_quest_progress || 0}/30` },
    { name: 'Statues', tab: 'construct', icon: UI.statueIcon, cur: statuePts, max: 72, sub: `${statuePts}/72 Tiers` },
    { name: 'Contracts', tab: 'contracts', icon: UI.btnContracts, cur: (s.contracts_array || []).filter(x => x > 0).length, max: 34, sub: `${(s.contracts_array || []).filter(x => x > 0).length}/34 Active • Cap +${s.contract_cap_increase || 0}` },
    { name: 'Veins & 2x', tab: 'construct', icon: VEINS[15].img, cur: veinPts, max: 42, sub: `${veinPts}/42 Researched` },
    { name: 'Drones & Grades', tab: 'drones', icon: UI.btnDrones, cur: droneGrades, max: maxDroneGrades, sub: `${droneCount}/5 Slots • ${droneGrades}/${maxDroneGrades} Grd` },
    { name: 'Skill Tree', tab: 'skills', icon: UI.btnSkills, cur: skillPts, max: maxSkillPts, sub: `${skillPts}/${maxSkillPts} Ranks` },
    { name: 'Pets & Quests', tab: 'pets', icon: UI.btnPets, cur: petPts, max: 583, sub: `${arrSum(s.pet_array)} Total Lvls` },
    { name: 'Stargazing & BH', tab: 'stargazing', icon: UI.btnStargazing, cur: starPts, max: maxStarPts, sub: `${(s.stars_star_level_array || []).filter(x => x > 0).length}/23 Stars • BH ${s.black_hole_level || 0}` },
    { name: 'Fishing & Tribs', tab: 'fishing', icon: UI.btnFishing, cur: fishPts, max: maxFishPts, sub: `${(s.fishing_legendary_tribute_levels_array || []).filter(x => x >= 3).length}/11 T2 Tribs` },
    { name: 'Archaeology', tab: 'arch', icon: UI.btnArch, cur: idolDiscovered, max: 37, sub: `${idolDiscovered}/37 Idols` },
    { name: 'Challenges', tab: 'challenges', icon: UI.btnChallenges, cur: chalPts, max: 84, sub: `DC ${(s.challenge_upgrades_array || []).slice(27).filter(x => x > 0).length}/25` },
    { name: 'Workshop & Store', tab: 'workshop', icon: UI.btnWorkshop, cur: gemPts + wkPts, max: 106 + 1120, sub: `Wk ${wkPts} • Gem ${gemPts}/106` },
  ];

  const avgPct = ((systems.reduce((a, x) => a + Math.min(1, x.cur / x.max), 0) / systems.length) * 100).toFixed(1);
  return { systems, avgPct };
}
