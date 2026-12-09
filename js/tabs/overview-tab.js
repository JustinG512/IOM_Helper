// Overview Tab (Hero Arena, Boss Sim, Gate Sequence, Do Now Cards, Loadouts & 12-System Summary)
import { UI } from '../data/ui-sprites.js';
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
import { renderMiniDroneStrip } from './drone-strip.js';
import { buildLoadoutsSectionHtml, bindLoadoutsEvents } from './drones-tab.js';

function chkBadge(state) {
  if (state === 'done') return '<span class="chk-mark is-done">✓ Done</span>';
  if (state === 'todo') return '<span class="chk-mark is-todo">✗ Todo</span>';
  return '<span class="chk-mark is-lock">Gated</span>';
}

export function renderOverviewTab(container, state, store) {
  const s = state.exportData.stats || {};
  const sim = simulateNextObelisk(s, state.activeBuffs);
  const { ob, nextOb, worlds, obGate, boss } = sim;
  const droneCount = getDroneSlotCount(s);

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

  let phaseHeadline = '';
  if (worlds === 1 && ob < 19) phaseHeadline = 'Unlock Early Drones, Bombs & Fuel → Reach OB19 Construct';
  else if (worlds === 1) phaseHeadline = 'Finish 9 W1 Statues & 39+ Challenges → Unlock World 2';
  else if (worlds === 2) phaseHeadline = 'Platinize W1 Statues, 3rd Drone & Early Fishing → Unlock World 3';
  else if (worlds === 3 && ob < 64) phaseHeadline = 'Clear W3 Speed Penalty, Get 4th Drone (Cthulhu T2) → Push OB64';
  else if (worlds === 3) phaseHeadline = 'Finish Pre-W4 Prep → Unlock World 4 Monument → Beat OB66';
  else if (ob < 70) phaseHeadline = 'Clear World 4 Quests (-80% Speed) & 5th Drone → Unlock OB70 Arcanist';
  else phaseHeadline = 'World 4 Arcanist, Spells & Ascension 2 Mastery';

  const hamRem = sim.expHamActive ? ` • ${sim.hamRemDays}d on save` : '';
  const primRem = sim.expPrimalActive ? ` • ${sim.primalRemDays}d on save` : '';
  const cakeRem = sim.expCakeActive ? ` • ${sim.cakeRemDays}d on save` : '';

  const gateSeq = buildGateSequence(s);
  const recs = buildRoadmapCards(s, state.playMode);
  const actionableCount = recs.filter(r => !r.blocked).length;
  const blockedCount = recs.filter(r => r.blocked).length;
  const blockedTabLabel = worlds < 4
    ? `Gated by World ${worlds + 1}+ (${blockedCount})`
    : `Gated by OB70+ (${blockedCount})`;
  const shownRecs = recs.filter(r => {
    if (state.oracleFilter === 'actionable') return !r.blocked;
    if (state.oracleFilter === 'blocked') return r.blocked;
    return true;
  });

  const readiness = buildMonumentReadiness(s);
  const doneGates = readiness.gates.filter(g => g.done).length;
  const systemsModel = buildSystemsSummary(s, worlds, droneCount);

  container.innerHTML = `
    <div class="tab-view">
      <!-- 1. HERO ARENA & OBELISK COMBAT SIMULATOR -->
      <section class="hero-grid" id="sec-overview">
        <div class="panel hero-main" id="hero-main">
          <div class="obelisk-stage">
            <img class="obelisk-sprite pixel" src="${obSprite}" alt="Obelisk ${nextOb}" />
            ${equippedDrones.map((d, i) => `<img class="orbit-drone d${i} pixel" src="${d.img}" title="Equipped: ${d.name} (Grade ${s[d.key + '_fuel_grade'] || 0})" />`).join('')}
            <div class="stage-badge mono">${obGate.maxCleared ? 'OB 75 MAXED' : (obGate.gated ? `OB ${nextOb} (W${obGate.reqWorld} GATED)` : `TARGET: OB ${nextOb}`)}</div>
          </div>
          <div class="hero-info">
            <div class="meta-badges">
              <span class="badge badge-purple"><img class="pixel" src="${UI.btnObelisk}" alt="" /> Obelisk ${ob} Cleared</span>
              <span class="badge badge-cyan"><img class="pixel" src="${curZone.img}" alt="" /> World ${worlds}/4 • Floor ${curFloor} (${curZone.zone})</span>
              <span class="badge badge-green"><img class="pixel" src="${UI.droneCountIcon}" alt="" /> ${droneCount}/5 Drones${ob < 18 ? ' (Fuel @ OB18)' : ''}</span>
              ${worlds < 4 ? `<span class="badge badge-blocker"><img class="pixel" src="${UI['w' + (worlds + 1) + 'Monument'] || UI.w4Monument}" alt="" /> Gate: World ${worlds + 1} Monument</span>` : `<span class="badge badge-green">All 4 Worlds Open</span>`}
              <span class="badge"><span class="mono">${state.exportData.version || 'v2.2'}</span> • ${expTime}</span>
            </div>
            <h1 class="hero-headline">
              World ${worlds} (OB${ob}) <span>→ ${phaseHeadline}</span>
            </h1>
            <div class="kpi-strip">
              <div class="kpi-box">
                <span class="kpi-label"><img class="pixel" src="${UI.pickaxeDmg}" alt="" /> Pickaxe Dmg</span>
                <span class="kpi-val">${fmt(s.pickaxe_damage)}</span>
                <span class="kpi-sub">Pickaxe Lv ${s.regular_upgrades_array?.[0] || 0}/171</span>
              </div>
              <div class="kpi-box">
                <span class="kpi-label"><img class="pixel" src="${UI.bombDmg}" alt="" /> Bomb Dmg</span>
                <span class="kpi-val">${fmt(s.bomb_damage)}</span>
                <span class="kpi-sub">Cap: ${fmt(s.bomb_capacity, 0)}</span>
              </div>
              <div class="kpi-box">
                <span class="kpi-label"><img class="pixel" src="${UI.gameSpeed}" alt="" /> Game Speed</span>
                <span class="kpi-val">${(s.game_speed_multi || 1).toFixed(2)}x</span>
                <span class="kpi-sub">${worlds === 3 ? 'W4 adds -80% Debuff' : (worlds === 4 ? `WQ ${s.world_4_quest_progress || 0}/30` : `World ${worlds} Active`)}</span>
              </div>
              <div class="kpi-box">
                <span class="kpi-label"><img class="pixel" src="${UI.btnPets}" alt="" /> Pet Levels</span>
                <span class="kpi-val">${totalPetLvls}</span>
                <span class="kpi-sub">${ob < 17 ? 'Unlocks @ OB17' : (worlds < 4 ? 'Rhino gated by W4/OB70' : `${Math.max(0, 340 - totalPetLvls)} to Rhino`)}</span>
              </div>
              <div class="kpi-box">
                <span class="kpi-label"><img class="pixel" src="${UI.divineChest}" alt="" /> Divine Relics</span>
                <span class="kpi-val">${divRelics}</span>
                <span class="kpi-sub">${fmt(totalRelics, 0)} chests (${divRelics > 0 ? `1/${Math.round(totalRelics / divRelics).toLocaleString()}` : '0 divines'})</span>
              </div>
              <div class="kpi-box">
                <span class="kpi-label"><img class="pixel" src="${UI.blackHole}" alt="" /> Black Hole</span>
                <span class="kpi-val">${worlds < 3 && (s.black_hole_level || 0) === 0 ? 'W3' : `Lv ${s.black_hole_level || 0}`}</span>
                <span class="kpi-sub">${worlds < 3 ? 'Unlocks in World 3' : ((s.black_hole_level || 0) < 14 ? 'Target Lv 14 in W3' : 'W4 Benchmark Met')}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="panel boss-panel" id="boss-panel">
          <div class="boss-header">
            <div>
              <div class="boss-title">
                <img class="pixel" src="${UI.obArmor}" alt="" />
                <span>Obelisk ${nextOb} Combat Check</span>
              </div>
              <p style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">
                ${obGate.gated ? `Post-World ${worlds} target (OB61+ scales 9.5x Armor & 30x HP per level)` : `Armor pierce and fight-count check for Obelisk ${nextOb}`}
              </p>
            </div>
            <span class="badge ${sim.realisticNow ? 'badge-green' : (sim.canPierce ? 'badge-blocker' : 'badge-red')}">
              ${sim.realisticNow
                ? `KILLABLE (${sim.attemptsNeeded} ${sim.attemptsNeeded === 1 ? 'try' : 'tries'})`
                : (sim.canPierce
                  ? `${fmt(sim.attemptsNeeded, 1)} FIGHTS${obGate.gated ? ` (W${obGate.reqWorld} GATE)` : ''}`
                  : `ARMOR WALL (${sim.armorRatioPct.toFixed(1)}%)`)}
            </span>
          </div>

          <div class="armor-meter">
            <div class="meter-row">
              <span style="color:var(--text-muted);display:flex;align-items:center;gap:6px;">
                <img class="pixel" src="${UI.pickaxeDmg}" style="width:15px;height:15px;" alt="" /> Base Pickaxe Dmg vs OB${nextOb} Reduced Armor
              </span>
              <span class="mono" style="font-weight:700;color:${sim.canPierce ? 'var(--emerald)' : 'var(--crimson)'};">
                ${fmt(sim.buffedBaseDmg)} / ${fmt(boss.effArmor)}
              </span>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${sim.realisticNow ? 'bar-green' : (sim.canPierce ? 'bar-gold' : 'bar-red')}" style="width:${sim.armorRatioPct}%;"></div>
            </div>
            <div class="meter-row" style="font-size:0.74rem;color:var(--text-muted);">
              <span><img class="pixel" src="${UI.obHealth}" style="width:13px;height:13px;vertical-align:-2px;" alt="" /> OB${nextOb} HP: <strong class="mono" style="color:var(--text-main);">${fmt(boss.baseHp)}</strong></span>
              <span>Dmg / ${sim.fightSec}s Try: <strong class="mono" style="color:var(--cyan);">${sim.canPierce ? fmt(sim.dmgPerAttempt) : '0 (Armor Blocked)'}</strong></span>
              <span>Tries: <strong class="mono" style="color:${!sim.canPierce || sim.attemptsNeeded > 300 ? 'var(--crimson)' : 'var(--emerald)'};">${sim.canPierce ? fmt(sim.attemptsNeeded, 1) : 'Cannot Pierce'}</strong></span>
            </div>
            ${obGate.gated ? `
              <div style="font-size:0.74rem;color:#fed7aa;background:#261a14;border:1px solid #783e1e;padding:8px 10px;border-radius:5px;line-height:1.4;">
                <strong>World ${obGate.reqWorld} Gate:</strong> ${!sim.canPierce
                  ? `Your exported <strong class="mono">${fmt(s.pickaxe_damage)}</strong> Pickaxe Damage${sim.expHamActive || sim.expPrimalActive || sim.expCakeActive ? ' already includes your stacked buffs and' : ''} reaches only <strong>${sim.armorRatioPct.toFixed(1)}%</strong> of OB${nextOb}'s <strong class="mono">${fmt(boss.effArmor)}</strong> armor (0 damage dealt, plus <strong class="mono">${fmt(boss.baseHp)}</strong> HP behind it).`
                  : `OB${nextOb}'s <strong class="mono">${fmt(boss.baseHp)}</strong> HP still requires <strong class="mono">${fmt(sim.attemptsNeeded, 1)}</strong> fights in World ${worlds}.`}
                Finish World ${worlds} prep below, build the <strong>World ${obGate.reqWorld} Monument</strong>, and buy early W${obGate.reqWorld} Damage Upgrades first.
              </div>
            ` : (!sim.canPierce ? `
              <div style="font-size:0.74rem;color:#fde68a;background:#262013;border:1px solid #71531a;padding:8px 10px;border-radius:5px;">
                Need <strong>${(boss.effArmor / Math.max(1, sim.buffedBaseDmg)).toFixed(2)}x</strong> more Pickaxe Damage to pierce OB${nextOb} armor.
              </div>
            ` : `
              <div style="font-size:0.74rem;color:#bbf7d0;background:#14261c;border:1px solid #286440;padding:8px 10px;border-radius:5px;">
                Pierces OB${nextOb} armor — ~${fmt(sim.attemptsNeeded, 0)} ${sim.attemptsNeeded === 1 ? 'attempt' : 'attempts'} needed.
              </div>
            `)}
          </div>

          <div>
            <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:5px;">
              Item Buff Toggles <span style="color:var(--text-dim);">(${sim.expHamActive || sim.expPrimalActive || sim.expCakeActive || sim.expFoodsActive ? 'buffs active on your save are pre-checked & not double-counted' : 'click to simulate popping combat items'})</span>:
            </div>
            <div class="buff-toggles" id="buff-toggles">
              ${sim.hasTier2Items || sim.expHamActive ? `
                <button class="buff-chip ${state.activeBuffs.hamburger ? 'active' : ''}" data-buff="hamburger">
                  <img class="pixel" src="${ITEMS.find(i => i.idx === 14).img}" alt="" /> Hamburger (${sim.hamBaseFactor.toFixed(2)}x${hamRem})
                </button>
              ` : ''}
              <button class="buff-chip ${state.activeBuffs.primal ? 'active' : ''}" data-buff="primal">
                <img class="pixel" src="${ITEMS.find(i => i.idx === 3).img}" alt="" /> ${(s.black_hole_level || 0) >= 13 ? 'Golden ' : ''}Primal (${sim.primalBaseFactor.toFixed(1)}x${primRem})
              </button>
              <button class="buff-chip ${state.activeBuffs.cake ? 'active' : ''}" data-buff="cake">
                <img class="pixel" src="${ITEMS.find(i => i.idx === 2).img}" alt="" /> Rock Cake (1.3x${cakeRem})
              </button>
              <button class="buff-chip ${state.activeBuffs.foods ? 'active' : ''}" data-buff="foods">
                <img class="pixel" src="${ITEMS.find(i => i.idx === 1).img}" alt="" /> Coffee / Plums / Pike${sim.expFoodsActive ? ' • active' : ''}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. WORLD PROGRESSION & GATE SEQUENCE -->
      <section class="panel blocker-chain-panel" id="sec-blockers">
        <div class="sec-head" style="margin-bottom:4px;">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.padlock || UI.w4Monument}" alt="" />
            <div>
              <h2 class="sec-title" id="blocker-chain-title">${gateSeq.title}</h2>
              <p class="sec-sub" id="blocker-chain-sub">${gateSeq.subtitle}</p>
            </div>
          </div>
          <div class="meta-badges">
            ${gateSeq.badges.map(b => `<span class="badge ${b.cls}">${b.text}</span>`).join('')}
          </div>
        </div>
        <div class="chain-steps" id="chain-steps">
          ${gateSeq.phases.map(ph => `
            <div class="chain-step ${ph.style}">
              <div class="chain-num" style="color:${ph.color};">${ph.eyebrow}</div>
              <div style="font-weight:700;font-size:0.86rem;color:var(--text-main);">${ph.heading}</div>
              <ul class="chain-list">
                ${ph.items.map(it => `<li>${chkBadge(it.state)} <span>${it.html}</span></li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- 3. ACTIONABLE NEXT STEPS & WORLD BLOCKERS -->
      <section class="panel" id="sec-oracle">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.happybotAnim}" alt="" />
            <div>
              <h2 class="sec-title">Next Steps & World Blockers</h2>
              <p class="sec-sub">Separates unblocked current-World tasks (${droneCount} active ${droneCount === 1 ? 'drone' : 'drones'}) from goals gated behind future Monuments or Obelisks</p>
            </div>
          </div>
          <div class="world-tabs" id="oracle-tabs" style="margin-bottom:0;">
            <button class="tab-btn ${state.oracleFilter === 'actionable' ? 'active' : ''}" data-of="actionable">
              <span class="tab-dot dot-green"></span> Do Now in World ${worlds} (${actionableCount})
            </button>
            <button class="tab-btn ${state.oracleFilter === 'blocked' ? 'active' : ''}" data-of="blocked">
              <span class="tab-dot dot-red"></span> ${blockedTabLabel}
            </button>
            <button class="tab-btn ${state.oracleFilter === 'all' ? 'active' : ''}" data-of="all">
              All Steps (${recs.length})
            </button>
          </div>
        </div>
        <div class="oracle-grid" id="oracle-grid">
          ${shownRecs.map(r => `
            <article class="oracle-card priority-${r.priority}">
              <div class="oracle-top">
                <div class="oracle-img-box"><img class="pixel" src="${r.img}" alt="" /></div>
                <div>
                  <div class="oracle-cat" style="color:${r.blocked ? 'var(--crimson)' : (r.priority === 'world-unlock' ? 'var(--gold)' : 'var(--emerald)')};">${r.cat}</div>
                  <h3 class="oracle-title">${r.title}</h3>
                </div>
              </div>
              ${r.prereqs ? `
                <div class="prereq-chain">
                  ${r.prereqs.map(p => `<span class="prereq-pill ${p.met ? 'met' : 'unmet'}">${p.met ? '✓' : '✗'} ${p.label}</span>`).join('<span style="color:var(--text-dim);">→</span>')}
                </div>
              ` : ''}
              ${r.blocked && r.blockerWhy ? `
                <div class="blocker-alert">
                  <div><strong>Gate (${r.blockerLabel}):</strong> ${r.blockerWhy}</div>
                </div>
              ` : ''}
              <p class="oracle-why">${r.why}</p>
              ${!r.blocked ? renderMiniDroneStrip(r.drones, r.loadoutId, r.droneFloor) : ''}
              <div class="oracle-how">${r.how}</div>
              <div class="oracle-foot">
                <span class="badge ${r.blocked ? 'badge-red' : (r.priority === 'world-unlock' ? 'badge-gold' : 'badge-green')}">${r.tag}</span>
                <a class="wiki-link" href="${r.url}" target="_blank" rel="noopener">Wiki ↗</a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- 4. LIVE DRONE FARMING LOADOUTS -->
      ${buildLoadoutsSectionHtml(state)}

      <!-- 5. MONUMENT CHECKLIST -->
      <section class="panel" id="sec-readiness">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.w4Monument}" alt="" />
            <div>
              <h2 class="sec-title" id="readiness-title">${readiness.title}</h2>
              <p class="sec-sub" id="readiness-sub">${readiness.subtitle}</p>
            </div>
          </div>
          <div id="readiness-score" class="badge badge-gold" style="font-size:0.82rem;padding:5px 11px;">${doneGates} / ${readiness.gates.length} Ready</div>
        </div>
        <div class="gate-grid" id="gate-grid">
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

      <!-- 6. 12-SYSTEM ACCOUNT SUMMARY (Click any card to switch to its dedicated tab!) -->
      <section class="panel" id="sec-radar">
        <div class="sec-head">
          <div class="sec-title-wrap">
            <img class="sec-icon pixel" src="${UI.btnStats}" alt="" />
            <div>
              <h2 class="sec-title">Account Systems Summary</h2>
              <p class="sec-sub">Completion across all 12 game menus — click any system to open its detailed tab</p>
            </div>
          </div>
          <div id="overall-pct-badge" class="badge badge-cyan" style="font-size:0.82rem;padding:5px 11px;">
            Total Game Index: ${systemsModel.avgPct}% (World ${worlds}/4)
          </div>
        </div>
        <div class="systems-grid" id="systems-grid">
          ${systemsModel.systems.map(sys => {
            const pct = Math.min(100, (sys.cur / sys.max) * 100);
            const barCls = pct >= 95 ? 'bar-green' : (pct >= 65 ? 'bar-cyan' : 'bar-purple');
            return `
              <a class="sys-card" href="#${sys.tab}" data-goto-tab="${sys.tab}">
                <div class="sys-top">
                  <span class="sys-name"><img class="pixel" src="${sys.icon}" alt="" /> ${sys.name}</span>
                  <span class="sys-pct">${pct.toFixed(0)}%</span>
                </div>
                <div class="bar-track" style="height:7px;">
                  <div class="bar-fill ${barCls}" style="width:${pct}%;"></div>
                </div>
                <div class="sys-detail"><span>${sys.sub}</span></div>
              </a>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  // Event bindings
  container.querySelectorAll('#buff-toggles .buff-chip').forEach(btn => {
    btn.addEventListener('click', () => store.toggleBuff(btn.getAttribute('data-buff')));
  });

  container.querySelectorAll('#oracle-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => store.updateFilter({ oracleFilter: btn.getAttribute('data-of') }));
  });

  bindLoadoutsEvents(container, store);

  container.querySelectorAll('[data-jump-loadout]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const targetId = link.getAttribute('data-jump-loadout');
      let targetEl = container.querySelector('#loadout-' + targetId);
      if (!targetEl && state.loadoutFilter !== 'all') {
        store.updateFilter({ loadoutFilter: 'all' });
        targetEl = container.querySelector('#loadout-' + targetId);
      }
      if (targetEl && typeof targetEl.scrollIntoView === 'function') {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.classList.remove('pulse-target');
        targetEl.classList.add('pulse-target');
      }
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
  const veinPts = Math.min(42, (s.vein_researched_array || 0) + (s.vein_2x_spawn_array || 0));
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
    { name: 'Worlds & Quests', tab: 'construct', icon: UI.w4Monument, cur: worlds * 10 + (s.world_4_quest_progress || 0), max: 70, sub: `World ${worlds}/4 • WQ ${s.world_4_quest_progress || 0}/30` },
    { name: 'Statues', tab: 'construct', icon: UI.statueIcon, cur: statuePts, max: 72, sub: `${statuePts}/72 Statue Tiers` },
    { name: 'Veins & 2x', tab: 'construct', icon: VEINS[15].img, cur: veinPts, max: 42, sub: `${veinPts}/42 Researched` },
    { name: 'Drones & Grades', tab: 'drones', icon: UI.btnDrones, cur: droneGrades, max: maxDroneGrades, sub: `${droneCount}/5 Drones • ${droneGrades}/${maxDroneGrades} Grd` },
    { name: 'Skill-Tree', tab: 'skills', icon: UI.btnSkills, cur: skillPts, max: maxSkillPts, sub: `${skillPts}/${maxSkillPts} Ranks` },
    { name: 'Pets & Quests', tab: 'pets', icon: UI.btnPets, cur: petPts, max: 583, sub: `${arrSum(s.pet_array)} Total Pet Lvls` },
    { name: 'Stargazing & BH', tab: 'stargazing', icon: UI.btnStargazing, cur: starPts, max: maxStarPts, sub: `${(s.stars_star_level_array || []).filter(x => x > 0).length}/23 Stars • BH ${s.black_hole_level || 0}` },
    { name: 'Fishing & Tribs', tab: 'fishing', icon: UI.btnFishing, cur: fishPts, max: maxFishPts, sub: `${(s.fishing_legendary_tribute_levels_array || []).filter(x => x >= 3).length}/11 T2 Tributes` },
    { name: 'Arch Idols', tab: 'arch', icon: UI.btnArch, cur: idolDiscovered, max: 37, sub: `${idolDiscovered}/37 Idols Active` },
    { name: 'Challenges', tab: 'challenges', icon: UI.btnChallenges, cur: chalPts, max: 84, sub: `DC ${(s.challenge_upgrades_array || []).slice(27).filter(x => x > 0).length}/25` },
    { name: 'Store & Wkshp', tab: 'stats', icon: UI.btnWorkshop, cur: gemPts + wkPts, max: 106 + 1120, sub: `Gem ${gemPts}/106 • Wkshp ${wkPts}` },
  ];

  const avgPct = ((systems.reduce((a, x) => a + Math.min(1, x.cur / x.max), 0) / systems.length) * 100).toFixed(1);
  return { systems, avgPct };
}
