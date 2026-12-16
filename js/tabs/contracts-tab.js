// Contracts Tab — Contract Points Optimizer, Respec Planner & World 1–4 Upgrades Table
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
  const visibleUpgrades = model.items.filter(it => worldFilter === 'all' || String(it.world) === worldFilter);

  container.innerHTML = `
    <div class="tab-view">
      <!-- 1. CONTRACT POINTS & RESPEC OPTIMIZER -->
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

        <div class="box-body" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;flex-direction:column;gap:4px;">
              <label for="contract-pts-input" style="font-size:0.72rem;font-weight:600;color:var(--text-muted);">
                Available Contract Points (e.g. 633k, 633000)
              </label>
              <div style="display:flex;align-items:center;gap:6px;">
                <input id="contract-pts-input" type="text" class="search-input mono" style="min-width:150px;" value="${activeBudget}" placeholder="e.g. 633k" />
                <button class="btn btn-primary" id="btn-apply-cpts" type="button">Apply</button>
                ${state.hasSave && estSpent > 0 ? `<button class="btn btn-quiet" id="btn-reset-cpts" type="button" title="Reset to points estimated from save's contracts_array">Save Est (${fmt(estSpent, 0)})</button>` : ''}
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

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 10px;background:var(--bg-inset);border:1px solid var(--border);border-radius:2px;font-size:0.76rem;">
            <div>
              <strong style="color:var(--text);">${CONTRACT_GOALS.find(g => g.key === (state.contractGoal || 'balanced'))?.label}:</strong>
              <span style="color:var(--text-muted);">${CONTRACT_GOALS.find(g => g.key === (state.contractGoal || 'balanced'))?.desc}</span>
            </div>
            <div class="mono" style="white-space:nowrap;">
              Allocated: <strong style="color:var(--green);">${fmt(model.allocatedTotal, 0)}</strong> / ${fmt(model.budget, 0)}
              <span style="color:var(--text-dim);margin-left:6px;">(${fmt(model.remaining, 0)} left)</span>
            </div>
          </div>

          ${model.budget > 0 ? `
            <div class="data-table-wrap" style="border:1px solid var(--border);border-radius:2px;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Upgrade (In-Game Order)</th>
                    <th>Save → Target</th>
                    <th>Points</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  ${[1, 2, 3, 4].map(w => {
                    const group = model.items.filter(it => it.world === w && it.unlocked);
                    if (!group.length) return '';
                    return `
                      <tr style="background:#191716;">
                        <td colspan="4" style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--amber);padding:6px 11px;">
                          World ${w} Upgrades
                        </td>
                      </tr>
                      ${group.map(it => {
                        const isZero = it.recLvl === 0;
                        const isMaxed = it.recLvl >= it.effCap;
                        return `
                          <tr class="${isZero ? 'row-locked' : ''}">
                            <td style="white-space:nowrap;">
                              <div style="display:flex;align-items:center;gap:8px;">
                                <img class="pixel" src="${it.img}" style="width:20px;height:20px;object-fit:contain;" alt="" />
                                <strong style="color:var(--text);">${it.name}</strong>
                                <span class="mono" style="font-size:0.7rem;color:var(--steel);">${it.perLvl}</span>
                              </div>
                            </td>
                            <td class="mono" style="white-space:nowrap;">
                              ${state.hasSave ? `<span style="color:var(--text-dim);">${it.curLvl} → </span>` : ''}
                              <span class="tag ${isMaxed ? 'tag-green' : (isZero ? '' : 'tag-amber')}">
                                ${isZero ? `0 / ${it.effCap} (Skip)` : `${it.recLvl} / ${it.effCap}${isMaxed ? ' Max' : ''}`}
                              </span>
                            </td>
                            <td class="mono">${isZero ? '—' : fmt(it.recCost, 0)}</td>
                            <td style="font-size:0.73rem;color:var(--text-muted);">${it.why}</td>
                          </tr>
                        `;
                      }).join('')}
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `
            <div style="font-size:0.78rem;color:var(--text-muted);padding:6px 2px;">
              Enter your available Contract Points above (for example <code class="mono">633k</code>) and click <strong>Apply</strong> to calculate the optimal respec build for your unlocked World & Obelisk level.
            </div>
          `}
        </div>
      </section>

      <!-- 2. ALL CONTRACT UPGRADES TABLE -->
      <section class="box">
        <div class="box-head">
          <div class="box-title">
            <img class="pixel" src="${UI.contractPoint}" alt="" />
            <span>Contract Upgrades (${model.items.length})</span>
          </div>
          <div class="seg-tabs" id="contract-world-tabs">
            ${[
              { key: 'all', label: 'All' },
              { key: '1', label: 'World 1' },
              { key: '2', label: 'World 2' },
              { key: '3', label: 'World 3' },
              { key: '4', label: 'World 4' },
            ].map(t => `<button class="seg-btn ${worldFilter === t.key ? 'active' : ''}" data-cw="${t.key}" type="button">${t.label}</button>`).join('')}
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Upgrade</th>
                <th>World / OB</th>
                <th>Per Level</th>
                <th>Level / Cap</th>
                <th>Next</th>
                <th>Buy 10</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              ${visibleUpgrades.map(it => {
                const locked = state.hasSave && !it.unlocked;
                const maxed = state.hasSave && it.curLvl >= it.effCap;
                return `
                  <tr class="${locked ? 'row-locked' : ''}">
                    <td style="white-space:nowrap;">
                      <div style="display:flex;align-items:center;gap:8px;">
                        <img class="pixel" src="${it.img}" style="width:20px;height:20px;object-fit:contain;" alt="" />
                        <strong style="color:var(--text);">${it.name}</strong>
                      </div>
                    </td>
                    <td class="mono" style="white-space:nowrap;">W${it.world} • OB${it.ob}</td>
                    <td class="mono" style="color:var(--steel);white-space:nowrap;">${it.perLvl}</td>
                    <td class="mono" style="white-space:nowrap;">
                      ${!state.hasSave
                        ? `Base ${it.baseMax}`
                        : (locked
                          ? `<span class="tag tag-red">W${it.world} • OB${it.ob}</span>`
                          : `<span class="tag ${maxed ? 'tag-green' : (it.curLvl > 0 ? 'tag-amber' : '')}">${it.curLvl} / ${it.effCap}</span>`)}
                    </td>
                    <td class="mono">${maxed ? 'Max' : fmt(it.buy1Cost, 0)}</td>
                    <td class="mono">${maxed ? 'Max' : (it.buy10Count > 0 ? `${fmt(it.buy10Cost, 0)}` : '—')}</td>
                    <td style="font-size:0.73rem;color:var(--text-muted);">${it.why}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const ptsInput = container.querySelector('#contract-pts-input');
  const readPts = () => parsePointsInput(ptsInput ? ptsInput.value : activeBudget);
  const applyPts = () => {
    store.updateFilter({ contractPoints: readPts() });
  };
  container.querySelector('#btn-apply-cpts')?.addEventListener('click', applyPts);
  ptsInput?.addEventListener('change', applyPts);
  ptsInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') applyPts();
  });
  container.querySelector('#btn-reset-cpts')?.addEventListener('click', () => {
    store.updateFilter({ contractPoints: null });
  });

  container.querySelectorAll('#contract-goal-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({
      contractPoints: readPts(),
      contractGoal: b.getAttribute('data-cgoal'),
    }));
  });

  container.querySelectorAll('#contract-world-tabs .seg-btn').forEach(b => {
    b.addEventListener('click', () => store.updateFilter({
      contractPoints: readPts(),
      contractWorldFilter: b.getAttribute('data-cw'),
    }));
  });
}
