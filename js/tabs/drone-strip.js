// Compact Animated N-Drone Strip (0..5 Dynamic Drone Slots)
import { droneByKey } from '../engine/drone-solver.js';

export function renderMiniDroneStrip(slots, loadoutId, floorCue) {
  if (!Array.isArray(slots) || slots.length === 0) {
    return `
      <a class="oracle-drones-link" href="#drones" data-jump-loadout="${loadoutId || 'early_push'}" title="Drones unlock at Obelisk 2">
        <span class="mono" style="font-size:0.68rem;color:var(--text-muted);">0 Drones (OB2)</span>
        <span class="oracle-floor-cue">${floorCue || 'Setups'} →</span>
      </a>
    `;
  }

  return `
    <a class="oracle-drones-link" href="#drones" data-jump-loadout="${loadoutId || 'gems'}" title="Open ${slots.length}-drone setup in Drone Setups">
      <div class="oracle-drones-row">
        ${slots.map(sl => {
          const dObj = sl.key === 'basic'
            ? { name: sl.nameOverride || 'Basic Drone', img: sl.imgOverride }
            : droneByKey(sl.key);
          const badge = sl.fuelMode === 'swap' ? '🔄' : (sl.fuelMode === 'no' ? '⚪' : '');
          return `
            <div class="oracle-drone-mini" title="${dObj.name}${sl.tip ? ' — ' + sl.tip : ''}">
              <img class="pixel" src="${dObj.img}" alt="${dObj.name}" />
              ${badge ? `<span class="oracle-drone-badge">${badge}</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      <span class="oracle-floor-cue">${floorCue || 'Setup'} →</span>
    </a>
  `;
}

export function renderFullLoadoutSlots(slots) {
  if (!Array.isArray(slots) || slots.length === 0) {
    return `<div class="loadout-slots"><span class="mono" style="font-size:0.72rem;color:var(--text-muted);">Unlocks at required Obelisk</span></div>`;
  }
  return `
    <div class="loadout-slots">
      ${slots.map(sl => {
        const dObj = sl.key === 'basic'
          ? { name: sl.nameOverride || 'Basic Drone', img: sl.imgOverride }
          : droneByKey(sl.key);
        const badge = sl.isPreview ? '5️⃣' : (sl.fuelMode === 'swap' ? '🔄' : (sl.fuelMode === 'no' ? '⚪' : ''));
        return `
          <div class="slot-box ${sl.fuelMode === 'no' ? 'unfueled' : 'fueled'} ${sl.isPreview ? 'bonus-slot' : ''}" title="${dObj.name}${sl.tip ? ' — ' + sl.tip : ''}">
            <img class="slot-drone pixel" src="${dObj.img}" alt="${dObj.name}" />
            ${badge ? `<span class="slot-mini-tag">${badge}</span>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}
