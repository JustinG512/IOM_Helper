// IOM Number Suffixes, Real-Time Duration Formatting & Export Helpers

const SUFFIXES = [
  [1e60, 'nvdc'], [1e57, 'ocdc'], [1e54, 'spdc'], [1e51, 'sxdc'],
  [1e48, 'qidc'], [1e45, 'qadc'], [1e42, 'tdc'], [1e39, 'ddc'],
  [1e36, 'udc'], [1e33, 'dc'], [1e30, 'no'], [1e27, 'oc'],
  [1e24, 'sp'], [1e21, 'sx'], [1e18, 'qi'], [1e15, 'q'],
  [1e12, 't'], [1e9, 'b'], [1e6, 'm'], [1e3, 'k'],
];

export function fmt(num, digits = 2) {
  if (num === null || num === undefined || Number.isNaN(num)) return '0';
  if (typeof num === 'boolean') return num ? 'Yes' : 'No';
  const abs = Math.abs(num);
  if (abs === 0) return '0';
  if (abs > 1e63) return num.toExponential(2);
  for (const [val, suf] of SUFFIXES) {
    if (abs >= val) return (num / val).toFixed(digits) + suf;
  }
  if (Number.isInteger(num)) return num.toLocaleString();
  if (abs < 1) return num.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  return num.toFixed(digits).replace(/\.00$/, '');
}

export function fmtDuration(sec) {
  if (!sec || sec <= 0) return '0s';
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 1200) return (d / 365).toFixed(1) + ' yrs';
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${Math.floor(sec % 60)}s`;
}

export function arrSum(arr) {
  return Array.isArray(arr) ? arr.reduce((a, b) => a + (Number(b) || 0), 0) : 0;
}

export function getWorldsUnlocked(s) {
  if (typeof s?.worlds_unlocked === 'number' && s.worlds_unlocked >= 1) {
    return Math.min(4, Math.max(1, Math.round(s.worlds_unlocked)));
  }
  const floor = s?.current_floor || 1;
  const vRes = s?.vein_researched_array || 0;
  if (floor > 102 || vRes > 16 || (s?.world_4_quest_progress || 0) > 0 || (s?.obelisk_level || 0) >= 67) return 4;
  if (floor > 72 || vRes > 11 || (s?.black_hole_level || 0) > 0 || (s?.obelisk_level || 0) >= 44) return 3;
  if (floor > 42 || vRes > 6 || (s?.obelisk_level || 0) >= 24) return 2;
  return 1;
}

export function getDroneSlotCount(s) {
  if (typeof s?.drone_count === 'number') {
    return Math.max(0, Math.min(5, Math.round(s.drone_count)));
  }
  return (s?.obelisk_level || 0) >= 2 ? 1 : 0;
}

export function formatExportTimestamp(excelTime) {
  if (!excelTime) return 'Live Session';
  return new Date(Date.UTC(1899, 11, 30) + excelTime * 86400000).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function extractJsonPayload(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) throw new Error('Empty input — paste your ExportStats JSON.');
  try {
    return JSON.parse(trimmed);
  } catch (firstErr) {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw firstErr;
  }
}
