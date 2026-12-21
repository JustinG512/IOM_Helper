// Contracts Tab — Full Respec & Spend Unspent Modes, Interactive Pins, Action Strip & World Subtotals
import { UI } from '../data/ui-sprites.js';
import { CONTRACT_GOALS } from '../data/contracts.js';
import { fmt } from '../engine/format.js';
import { estimateSpentContractPoints, solveContractBuild } from '../engine/contract-solver.js';

function parsePointsInput(raw) {
  const txt = String(raw || '').trim().toLowerCase().replace(/,/g, '');
  if (!txt) return 0;
  if (txt.endsWith('m')) return Math.round(parseFloat(txt) * 1e6) || 0;
  if (txt.endsWith('k')) return Math.round(parseFloat(txt) * 1e3) || 0;
  return Math.round(parseFloat(txt)) || 0;
}

export function renderContractsTab(container, state, store) {
  const s = state.exportData.stats || {};
  const ob = s.obelisk_level || 0;
  const estSpent = state.hasSave ? estimateSpentContractPoints(s) : 0;
  const mode = state.hasSave && state.contractMode === 'unspent' ? 'unspent' : 'respec';
  const unspentVal = Math.max(0, Number(state.contractUnspent) || 0);
  const pins = state.contractPins || {};
  const pinCount = Object.keys(pins).length;

  const activeBudget = state.contractPoints !== null && state.contractPoints !== undefined
    ? state.contractPoints
    : (estSpent + unspentVal);

  const model = solveContractBuild(s, activeBudget, state.contractGoal || 'balanced', {
    mode,
    unspentBudget: unspentVal,
    pins,
  });

  const worldFilter = state.contractWorldFilter || 'all';
  const changesOnly = !!state.contractChangesOnly;
  const worldsToShow = worldFilter === 'all' ? [1, 2, 3, 4] : [Number(worldFilter)];
  const activeGoal = CONTRACT_GOALS.find(g => g.key === (state.contractGoal || 'balanced'));

  const changedItems = state.hasSave
    ? model.items.filter(it => it.unlocked && it.delta !== 0)
    : [];
  const raiseItems = changedItems.filter(it => it.delta > 0);
  const lowerItems = changedItems.filter(it => it.delta < 0);

  const hasBudget = mode === 'unspent' ? unspentVal > 0 : model.budget > 0;

  container.innerHTML = `
    <div class="tab-view">
      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.btnContracts}" alt="" />
            <span>Contracts & Respec Optimizer ${state.hasSave && ob < 12 ? '(Unlocks @ OB12)' : ''}</span>
          </div>
          <div class="box-meta">
            ${state.hasSave ? `
              <span>Reward: <strong>${s.contract_points_rewarded || 10}</strong> (~${fmt(model.expectedPtsPerContract, 1)} avg)</span>
              <span>Cost Multi: <strong>${(model.costRed * 100).toFixed(2)}%</strong></span>
              <span>Cap: <strong>+${s.contract_cap_increase || 0}</strong></span>
              <span>Bar Red: <strong>${fmt(s.contract_cost_reduction || 0, 0)}%</strong></span>
            ` : `<span>Unlocks @ OB12 • Resets on Prestige</span>`}
          </div>
        </div>

        <div class="box-body" style="display:flex;flex-direction:column;gap:10px;">
          <!-- Row 1: Mode + Budget -->
          <div class="row-between" style="align-items:flex-end;gap:12px;">
            ${state.hasSave ? `
              <div style="display:flex;flex-direction:column;gap:4px;">
                <span style="font-size:0.71rem;font-weight:600;color:var(--text-muted);">Optimizer Mode</span>
                <div class="seg-tabs" id="contract-mode-tabs">
                  <button class="seg-btn ${mode === 'respec' ? 'active' : ''}" data-cmode="respec" type="button" title="Re-allocate full budget from 0 using a Respec">Full Respec</button>
                  <button class="seg-btn ${mode === 'unspent' ? 'active' : ''}" data-cmode="unspent" type="button" title="Keep current Save levels and spend only your Unspent bank">Spend Unspent (No Respec)</button>
                </div>
              </div>
            ` : ''}

            <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:260px;">
              <label for="${mode === 'unspent' ? 'contract-unspent-input' : 'contract-pts-input'}" style="font-size:0.71rem;font-weight:600;color:var(--text-muted);">
                ${mode === 'unspent'
                  ? `Unspent Points in Bank <span style="font-weight:400;color:var(--text-dim);">(Added on top of ${fmt(estSpent, 0)} spent in Save)</span>`
                  : `Available Contract Points <span style="font-weight:400;color:var(--text-dim);">(JSON only exports spent levels — enter total or add unspent)</span>`}
              </label>
              <div class="row-wrap">
                ${mode === 'respec' ? `
                  <input id="contract-pts-input" type="text" class="search-input mono" style="width:120px;min-width:100px;" value="${activeBudget}" placeholder="Total e.g. 677k" title="Total Contract Points available (Spent + Unspent)" />
                  ${state.hasSave ? `<input id="contract-unspent-input" type="text" class="search-input mono" style="width:115px;min-width:95px;" value="${unspentVal > 0 ? unspentVal : ''}" placeholder="+ Unspent" title="Add unspent points from in-game to Save Est (${fmt(estSpent, 0)})" />` : ''}
                  <button class="btn btn-primary" id="btn-apply-cpts" type="button">Apply</button>
                  ${state.hasSave && estSpent > 0 ? `<button class="btn btn-quiet" id="btn-reset-cpts" type="button" title="Reset to points spent in current save's contracts_array">Save Est (${fmt(estSpent, 0)})</button>` : ''}
                ` : `
                  <span class="tag">Spent: ${fmt(estSpent, 0)}</span>
                  <input id="contract-unspent-input" type="text" class="search-input mono" style="width:130px;min-width:110px;" value="${unspentVal || ''}" placeholder="e.g. 50k" title="Enter unspent points shown at top of Contracts screen" />
                  <button class="btn btn-primary" id="btn-apply-cpts" type="button">Spend</button>
                `}
                ${pinCount > 0 ? `<button class="btn btn-quiet" id="btn-clear-pins" type="button" style="color:var(--amber);border-color:#6e5220;">Reset ${pinCount} ${pinCount === 1 ? 'Pin' : 'Pins'}</button>` : ''}
              </div>
            </div>
          </div>

          <!-- Row 2: Farming Priority -->
          <div style="display:flex;flex-direction:column;gap:4px;">
            <span style="font-size:0.71rem;font-weight:600;color:var(--text-muted);">Farming Priority</span>
            <div class="seg-tabs" id="contract-goal-tabs">
              ${CONTRACT_GOALS.map(g => `
                <button class="seg-btn ${(state.contractGoal || 'balanced') === g.key ? 'active' : ''}" data-cgoal="${g.key}" type="button" title="${g.desc}">
                  ${g.label}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Row 3: Summary + World/Changes Filter -->
          <div class="row-between" style="padding:7px 10px;background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;font-size:0.74rem;">
            <div style="color:var(--text-muted);">
              <strong style="color:var(--text);">${activeGoal?.label}:</strong> ${activeGoal?.desc}
            </div>
            <div class="row-wrap" style="gap:10px;">
              ${model.overBudget > 0 ? `
                <span class="tag tag-red">Over budget by ${fmt(model.overBudget, 0)}!</span>
              ` : (mode === 'unspent' ? `
                <span class="mono" style="white-space:nowrap;">
                  Unspent Used: <strong style="color:var(--green);">${fmt(model.unspentAllocated, 0)}</strong> / ${fmt(model.unspentBudget, 0)}
                  <span style="color:var(--text-dim);">(${fmt(model.remaining, 0)} left)</span>
                </span>
              ` : (model.budget > 0 ? `
                <span class="mono" style="white-space:nowrap;">
                  Allocated: <strong style="color:var(--green);">${fmt(model.allocatedTotal, 0)}</strong> / ${fmt(model.budget, 0)}
                  <span style="color:var(--text-dim);">(${fmt(model.remaining, 0)} left)</span>
                </span>
              ` : ''))}

              ${state.hasSave ? `
                <button class="btn ${changesOnly ? 'btn-active' : 'btn-quiet'}" id="btn-changes-only" type="button" style="font-size:0.72rem;padding:3px 8px;">
                  Changes Only (${changedItems.length})
                </button>
              ` : ''}

              <div class="seg-tabs" id="contract-world-tabs">
                ${[
                  { key: 'all', label: 'All' },
                  { key: '1', label: 'W1' },
                  { key: '2', label: 'W2' },
                  { key: '3', label: 'W3' },
                  { key: '4', label: 'W4' },
                ].map(t => `<button class="seg-btn ${worldFilter === t.key ? 'active' : ''}" data-cw="${t.key}" type="button">${t.label}</button>`).join('')}
              </div>
            </div>
          </div>

          <!-- Row 4: Compact Action Strip (Only when Save has changes vs Target) -->
          ${state.hasSave && changedItems.length > 0 ? `
            <div class="action-strip">
              ${lowerItems.length > 0 ? `
                <div class="action-strip-group">
                  <span class="action-strip-lbl" style="color:var(--red);">Lower (${lowerItems.length}):</span>
                  ${lowerItems.map(it => `<span class="tag tag-red" title="W${it.world}: ${it.curLvl} → ${it.recLvl}">${it.name} ${it.delta}</span>`).join('')}
                </div>
              ` : ''}
              ${raiseItems.length > 0 ? `
                <div class="action-strip-group">
                  <span class="action-strip-lbl" style="color:var(--green);">${mode === 'unspent' ? 'Buy Next' : 'Raise'} (${raiseItems.length}):</span>
                  ${raiseItems.map(it => `<span class="tag tag-green" title="W${it.world}: ${it.curLvl} → ${it.recLvl}">${it.name} +${it.delta}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          ` : (state.hasSave && mode === 'unspent' && unspentVal === 0 ? `
            <div class="cell-muted" style="font-size:0.74rem;padding:2px 4px;">
              Enter your unspent points above (e.g. <code>50k</code>) and click <strong>Spend</strong> to see the best upgrades to buy right now without respeccing.
            </div>
          ` : '')}
        </div>

        <div class="data-table-wrap">
          <table class="data-table sticky-head">
            <thead>
              <tr>
                <th>Upgrade (In-Game Order)</th>
                <th>Save</th>
                <th>Next / 10x</th>
                <th title="Click -, +, or Max to pin any upgrade and auto-rebalance the rest">Target (Click to Pin)</th>
                <th title="Levels to add (+) or lower (-) compared to your current Save">Change</th>
                <th>${mode === 'unspent' ? 'Add Cost' : 'Points'}</th>
                <th title="How much of this upgrade's 100% Max Cap is left unbought by Target">Missing vs Cap</th>
              </tr>
            </thead>
            <tbody>
              ${worldsToShow.map(w => {
                const allGroup = model.items.filter(it => it.world === w);
                const group = changesOnly ? allGroup.filter(it => it.unlocked && it.delta !== 0) : allGroup;
                if (!group.length) return '';

                const unlockedInW = allGroup.filter(it => it.unlocked).length;
                const wPts = allGroup.reduce((a, it) => a + (mode === 'unspent' ? it.addedCost : it.recCost), 0);

                return `
                  <tr class="group-row">
                    <td colspan="7" class="group-cell">
                      <div class="row-between">
                        <span>World ${w} Upgrades</span>
                        <span class="mono" style="font-weight:500;color:var(--text-muted);font-size:0.69rem;">
                          ${state.hasSave ? `${unlockedInW}/${allGroup.length} unlocked • ` : ''}${mode === 'unspent' ? `+${fmt(wPts, 0)} added` : `${fmt(wPts, 0)} pts allocated`}
                        </span>
                      </div>
                    </td>
                  </tr>
                  ${group.map(it => {
                    const locked = state.hasSave && !it.unlocked;
                    const saveMaxed = state.hasSave && it.curLvl >= it.effCap;
                    const isZero = model.budget > 0 && it.unlocked && it.recLvl === 0;
                    const isTargetMax = model.budget > 0 && it.unlocked && it.recLvl >= it.effCap;
                    const pctFill = it.effCap > 0 ? Math.min(100, Math.round((it.recLvl / it.effCap) * 100)) : 0;
                    const minPin = mode === 'unspent' ? it.curLvl : 0;

                    let changeHtml = '<span style="color:var(--text-dim);">—</span>';
                    if (state.hasSave && !locked) {
                      if (it.delta > 0) {
                        changeHtml = `<span class="tag tag-green">+${it.delta}</span>`;
                      } else if (it.delta < 0) {
                        changeHtml = `<span class="tag tag-red">${it.delta}</span>`;
                      } else {
                        changeHtml = `<span style="color:var(--text-dim);">=</span>`;
                      }
                    }

                    let vsCapHtml = '<span style="color:var(--text-dim);">—</span>';
                    if (locked) {
                      vsCapHtml = `<span style="color:var(--text-dim);">Unlocks W${it.world} OB${it.ob}</span>`;
                    } else if (model.budget > 0) {
                      if (isTargetMax) {
                        vsCapHtml = '<span style="color:var(--green);font-size:0.72rem;">✓ Maxed</span>';
                      } else if (it.loss) {
                        const suf = it.loss.relSuffix || 'total';
                        const relStr = it.loss.relLossPct !== null
                          ? ` <span style="color:var(--text-muted);">(${it.loss.relLossPct < 0.1 ? '<0.1' : it.loss.relLossPct.toFixed(1)}% ${suf})</span>`
                          : '';
                        vsCapHtml = `<span class="mono" style="font-size:0.72rem;color:var(--amber);">${it.loss.missingLabel}${relStr}</span>`;
                      }
                    } else {
                      vsCapHtml = `<span class="cell-muted">${it.why}</span>`;
                    }

                    const costVal = mode === 'unspent' ? it.addedCost : it.recCost;

                    return `
                      <tr class="${locked || isZero ? 'row-locked' : ''}" title="${it.why}">
                        <td class="cell-nowrap">
                          <div class="cell-row">
                            <img class="pixel icon-20" src="${it.img}" alt="" />
                            <strong>${it.name}</strong>
                            <span class="mono" style="font-size:0.7rem;color:var(--steel);">${it.perLvl}</span>
                          </div>
                        </td>
                        <td class="mono cell-nowrap">
                          ${!state.hasSave
                            ? `Base ${it.baseMax}`
                            : (locked
                              ? `<span class="tag tag-red">OB${it.ob}</span>`
                              : `<span class="tag ${saveMaxed ? 'tag-green' : ''}">${it.curLvl}/${it.effCap}</span>`)}
                        </td>
                        <td class="mono cell-nowrap cell-muted">
                          ${saveMaxed ? 'Max' : `${fmt(it.buy1Cost, 0)} / ${it.buy10Count > 0 ? fmt(it.buy10Cost, 0) : '—'}`}
                        </td>
                        <td class="mono cell-nowrap">
                          ${model.budget <= 0 || locked ? '—' : `
                            <div class="pin-cell">
                              <div class="pin-controls">
                                <button class="pin-btn" data-pin-idx="${it.idx}" data-pin-val="${Math.max(minPin, it.recLvl - 1)}" ${it.recLvl <= minPin ? 'disabled' : ''} type="button" title="Decrease & pin">−</button>
                                <span class="tag ${it.pinned ? 'tag-steel' : (isTargetMax ? 'tag-green' : (isZero ? '' : 'tag-amber'))}" style="min-width:56px;justify-content:center;">
                                  ${it.pinned ? '📌 ' : ''}${it.recLvl}/${it.effCap}
                                </span>
                                <button class="pin-btn" data-pin-idx="${it.idx}" data-pin-val="${Math.min(it.effCap, it.recLvl + 1)}" ${it.recLvl >= it.effCap ? 'disabled' : ''} type="button" title="Increase & pin">+</button>
                                ${it.recLvl < it.effCap ? `<button class="pin-btn" data-pin-idx="${it.idx}" data-pin-val="${it.effCap}" type="button" title="Pin to Max">Max</button>` : ''}
                                ${it.pinned ? `<button class="pin-btn pin-unpin" data-unpin-idx="${it.idx}" type="button" title="Unpin (return to auto)">×</button>` : ''}
                              </div>
                              <div class="micro-bar"><div class="micro-bar-fill ${isTargetMax ? 'is-max' : ''}" style="width:${pctFill}%;"></div></div>
                            </div>
                          `}
                        </td>
                        <td class="mono cell-nowrap">${changeHtml}</td>
                        <td class="mono cell-nowrap">
                          ${!locked && costVal > 0 ? (mode === 'unspent' ? `+${fmt(costVal, 0)}` : fmt(costVal, 0)) : '—'}
                        </td>
                        <td>${vsCapHtml}</td>
                      </tr>
                    `;
                  }).join('')}
                `;
              }).join('') || `<tr><td colspan="7" class="cell-muted" style="text-align:center;padding:16px;">No changes vs your current Save${mode === 'unspent' && unspentVal === 0 ? ' — enter unspent points above to spend.' : ' — your build already matches Target!'}</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const ptsInput = container.querySelector('#contract-pts-input');
  const unspentInput = container.querySelector('#contract-unspent-input');

  const applyBudget = () => {
    const unspentNum = unspentInput ? parsePointsInput(unspentInput.value) : 0;
    if (mode === 'unspent') {
      store.updateFilter({ contractUnspent: unspentNum });
    } else {
      const unspentRaw = unspentInput ? unspentInput.value.trim() : '';
      if (unspentRaw && unspentNum !== unspentVal) {
        store.updateFilter({
          contractUnspent: unspentNum,
          contractPoints: estSpent + unspentNum,
        });
      } else {
        const totalNum = parsePointsInput(ptsInput ? ptsInput.value : activeBudget);
        store.updateFilter({
          contractPoints: totalNum,
          contractUnspent: Math.max(0, totalNum - estSpent),
        });
      }
    }
  };

  container.querySelector('#btn-apply-cpts')?.addEventListener('click', applyBudget);
  ptsInput?.addEventListener('change', applyBudget);
  ptsInput?.addEventListener('keydown', e => { if (e.key === 'Enter') applyBudget(); });
  unspentInput?.addEventListener('change', applyBudget);
  unspentInput?.addEventListener('keydown', e => { if (e.key === 'Enter') applyBudget(); });

  container.querySelector('#btn-reset-cpts')?.addEventListener('click', () => {
    store.updateFilter({ contractPoints: null, contractUnspent: 0 });
  });

  container.querySelector('#btn-clear-pins')?.addEventListener('click', () => {
    store.clearContractPins();
  });

  container.querySelector('#btn-changes-only')?.addEventListener('click', () => {
    store.updateFilter({ contractChangesOnly: !changesOnly });
  });

  container.querySelectorAll('#contract-mode-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      store.clearContractPins();
      store.updateFilter({ contractMode: b.getAttribute('data-cmode') });
    });
  });

  container.querySelectorAll('#contract-goal-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      store.updateFilter({ contractGoal: b.getAttribute('data-cgoal') });
    });
  });

  container.querySelectorAll('#contract-world-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      store.updateFilter({ contractWorldFilter: b.getAttribute('data-cw') });
    });
  });

  container.querySelectorAll('[data-pin-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-pin-idx'));
      const val = Number(btn.getAttribute('data-pin-val'));
      store.setContractPin(idx, val);
    });
  });

  container.querySelectorAll('[data-unpin-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-unpin-idx'));
      store.setContractPin(idx, null);
    });
  });
}
