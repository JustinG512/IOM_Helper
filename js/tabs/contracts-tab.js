// Contracts Tab — Consolidated W1–W4 Optimizer, Cost Table & vs-Max % Loss Calculator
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
  const activeBudget = state.contractPoints !== null && state.contractPoints !== undefined
    ? state.contractPoints
    : estSpent;

  const model = solveContractBuild(s, activeBudget, state.contractGoal || 'balanced');
  const worldFilter = state.contractWorldFilter || 'all';
  const worldsToShow = worldFilter === 'all' ? [1, 2, 3, 4] : [Number(worldFilter)];
  const activeGoal = CONTRACT_GOALS.find(g => g.key === (state.contractGoal || 'balanced'));
  const changedItems = state.hasSave && model.budget > 0
    ? model.items.filter(it => it.unlocked && it.delta !== 0)
    : [];
  const upCount = changedItems.filter(it => it.delta > 0).length;
  const downCount = changedItems.filter(it => it.delta < 0).length;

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
          <div style="display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;flex-direction:column;gap:4px;">
              <label for="contract-pts-input" style="font-size:0.72rem;font-weight:600;color:var(--text-muted);">
                Available Contract Points <span style="font-weight:400;color:var(--text-dim);">(JSON only exports spent levels, not unspent bank)</span>
              </label>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <input id="contract-pts-input" type="text" class="search-input mono" style="width:120px;" value="${activeBudget}" placeholder="Total e.g. 677k" title="Total Contract Points available (Spent + Unspent)" />
                ${state.hasSave ? `<input id="contract-unspent-input" type="text" class="search-input mono" style="width:115px;" value="" placeholder="+ Unspent" title="Enter unspent points shown in-game to add to Save Est (${fmt(estSpent, 0)})" />` : ''}
                <button class="btn btn-primary" id="btn-apply-cpts" type="button">Apply</button>
                ${state.hasSave && estSpent > 0 ? `<button class="btn btn-quiet" id="btn-reset-cpts" type="button" title="Reset to points spent in current save's contracts_array">Save Est (${fmt(estSpent, 0)})</button>` : ''}
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:260px;">
              <span style="font-size:0.72rem;font-weight:600;color:var(--text-muted);">Farming Priority</span>
              <div class="seg-tabs" id="contract-goal-tabs">
                ${CONTRACT_GOALS.map(g => `
                  <button class="seg-btn ${(state.contractGoal || 'balanced') === g.key ? 'active' : ''}" data-cgoal="${g.key}" type="button" title="${g.desc}">
                    ${g.label}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:7px 10px;background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;font-size:0.75rem;">
            <div style="color:var(--text-muted);">
              <strong style="color:var(--text);">${activeGoal?.label}:</strong> ${activeGoal?.desc}
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              ${model.budget > 0 ? `
                <span class="mono" style="white-space:nowrap;">
                  Allocated: <strong style="color:var(--green);">${fmt(model.allocatedTotal, 0)}</strong> / ${fmt(model.budget, 0)}
                  <span style="color:var(--text-dim);">(${fmt(model.remaining, 0)} left)</span>
                </span>
              ` : ''}
              ${state.hasSave && model.budget > 0 ? `
                <span class="mono" style="white-space:nowrap;font-size:0.72rem;color:var(--text-muted);">
                  vs Save: ${changedItems.length === 0
                    ? `<strong style="color:var(--green);">Exact Match</strong>`
                    : `${upCount > 0 ? `<strong style="color:var(--green);">+${upCount} raise</strong>` : ''}${upCount > 0 && downCount > 0 ? ' • ' : ''}${downCount > 0 ? `<strong style="color:var(--red);">${downCount} lower</strong>` : ''}`}
                </span>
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
        </div>

        <div class="data-table-wrap">
          <table class="data-table sticky-head">
            <thead>
              <tr>
                <th>Upgrade (In-Game Order)</th>
                <th>Save</th>
                <th>Next / 10x</th>
                <th>Target</th>
                <th title="Levels to add (+) or lower (-) compared to your current Save">Change</th>
                <th>Points</th>
                <th title="How much of this upgrade's 100% Max Cap is left unbought by Target">Missing vs Cap</th>
              </tr>
            </thead>
            <tbody>
              ${worldsToShow.map(w => {
                const group = model.items.filter(it => it.world === w);
                if (!group.length) return '';
                return `
                  <tr class="group-row">
                    <td colspan="7" class="group-cell">World ${w} Upgrades</td>
                  </tr>
                  ${group.map(it => {
                    const locked = state.hasSave && !it.unlocked;
                    const saveMaxed = state.hasSave && it.curLvl >= it.effCap;
                    const isZero = model.budget > 0 && it.unlocked && it.recLvl === 0;
                    const isTargetMax = model.budget > 0 && it.unlocked && it.recLvl >= it.effCap;

                    let changeHtml = '<span style="color:var(--text-dim);">—</span>';
                    if (state.hasSave && model.budget > 0 && !locked) {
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
                          ${model.budget <= 0 || locked
                            ? '—'
                            : `<span class="tag ${isTargetMax ? 'tag-green' : (isZero ? '' : 'tag-amber')}">${isZero ? `0/${it.effCap} (Skip)` : `${it.recLvl}/${it.effCap}${isTargetMax ? ' Max' : ''}`}</span>`}
                        </td>
                        <td class="mono cell-nowrap">${changeHtml}</td>
                        <td class="mono cell-nowrap">
                          ${model.budget > 0 && !locked && it.recCost > 0 ? fmt(it.recCost, 0) : '—'}
                        </td>
                        <td>${vsCapHtml}</td>
                      </tr>
                    `;
                  }).join('')}
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const ptsInput = container.querySelector('#contract-pts-input');
  const unspentInput = container.querySelector('#contract-unspent-input');
  const readPts = () => {
    const unspentRaw = unspentInput ? unspentInput.value.trim() : '';
    if (unspentRaw) {
      return estSpent + parsePointsInput(unspentRaw);
    }
    return parsePointsInput(ptsInput ? ptsInput.value : activeBudget);
  };
  const applyPts = () => {
    store.updateFilter({ contractPoints: readPts() });
  };
  container.querySelector('#btn-apply-cpts')?.addEventListener('click', applyPts);
  ptsInput?.addEventListener('change', applyPts);
  ptsInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') applyPts();
  });
  unspentInput?.addEventListener('change', applyPts);
  unspentInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') applyPts();
  });
  container.querySelector('#btn-reset-cpts')?.addEventListener('click', () => {
    store.updateFilter({ contractPoints: null });
  });

  container.querySelectorAll('#contract-goal-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      const patch = { contractGoal: b.getAttribute('data-cgoal') };
      if (unspentInput && unspentInput.value.trim()) patch.contractPoints = readPts();
      store.updateFilter(patch);
    });
  });

  container.querySelectorAll('#contract-world-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      const patch = { contractWorldFilter: b.getAttribute('data-cw') };
      if (unspentInput && unspentInput.value.trim()) patch.contractPoints = readPts();
      store.updateFilter(patch);
    });
  });
}
