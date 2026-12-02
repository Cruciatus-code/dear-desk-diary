#!/usr/bin/env node
/**
 * Work Tracker — HTML Dashboard Generator
 * Usage: node generate-dashboard.js <employee-name> [output-path]
 *
 * Reads ~/.bob/work-tracker/<name>.json and writes a self-contained HTML file.
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

const DATA_DIR  = path.join(os.homedir(), '.bob', 'work-tracker');
const SKILL_DIR = path.resolve(__dirname);

// Read skill version from version.txt (same directory as this script)
const versionFile = path.join(SKILL_DIR, 'version.txt');
const SKILL_VERSION = fs.existsSync(versionFile)
  ? fs.readFileSync(versionFile, 'utf8').trim()
  : 'unknown';

function profilePath(name) {
  const safe = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  return path.join(DATA_DIR, `${safe}.json`);
}

const [,, employeeName, outputArg] = process.argv;
if (!employeeName) {
  console.error('Usage: node generate-dashboard.js <employee-name> [output-path]');
  process.exit(1);
}

const fp = profilePath(employeeName);
if (!fs.existsSync(fp)) {
  console.error(JSON.stringify({ error: `Profile not found: ${fp}` }));
  process.exit(1);
}

const profile = JSON.parse(fs.readFileSync(fp, 'utf8'));
const { employee, checkpointGoals, currentWork, completed, bucket, workLog } = profile;

// ─── Stats ────────────────────────────────────────────────────────────────────
const totalHours = workLog.reduce((s, l) => s + (l.timeSpentHours || 0), 0);
const completedGoals = checkpointGoals.filter(g => g.status === 'completed').length;
const inProgressGoals = checkpointGoals.filter(g => g.status !== 'completed').length;
const totalGoals = checkpointGoals.length;
const workEntries = workLog.length;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function goalTitle(goalId) {
  const g = checkpointGoals.find(g => g.id === goalId);
  return g ? g.title : goalId || '—';
}

function goalCategory(goalId) {
  const g = checkpointGoals.find(g => g.id === goalId);
  return g ? g.category : '';
}

// ─── Category grouping ────────────────────────────────────────────────────────
// Group goals by category
const categoryMap = {};
checkpointGoals.forEach(g => {
  const cat = g.category || 'General';
  if (!categoryMap[cat]) categoryMap[cat] = { goals: [], hours: 0 };
  categoryMap[cat].goals.push(g);
});

// Sum hours per category from workLog (using goalId)
workLog.forEach(l => {
  if (l.goalId) {
    const cat = goalCategory(l.goalId) || 'General';
    if (!categoryMap[cat]) categoryMap[cat] = { goals: [], hours: 0 };
    categoryMap[cat].hours += (l.timeSpentHours || 0);
  }
});

// Also sum hours via taskId → goal
workLog.forEach(l => {
  if (!l.goalId && l.taskId) {
    const task = [...currentWork, ...completed].find(t => t.id === l.taskId);
    if (task && task.goalId) {
      const cat = goalCategory(task.goalId) || 'General';
      if (!categoryMap[cat]) categoryMap[cat] = { goals: [], hours: 0 };
      categoryMap[cat].hours += (l.timeSpentHours || 0);
    }
  }
});

// Category colours (matching reference: purple, blue, orange)
const CATEGORY_COLORS = [
  '#7c5cd8', // purple
  '#3b82f6', // blue
  '#f59e0b', // amber/orange
  '#10b981', // green
  '#ec4899', // pink
  '#06b6d4', // cyan
];

const categories = Object.keys(categoryMap);
const categoryColors = {};
categories.forEach((cat, i) => {
  categoryColors[cat] = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
});

// ─── Goals needing attention (no work logged) ─────────────────────────────────
function hoursForGoal(goalId) {
  return workLog.reduce((s, l) => {
    if (l.goalId === goalId) return s + (l.timeSpentHours || 0);
    if (!l.goalId && l.taskId) {
      const task = [...currentWork, ...completed].find(t => t.id === l.taskId);
      if (task && task.goalId === goalId) return s + (l.timeSpentHours || 0);
    }
    return s;
  }, 0);
}

function tasksForGoal(goalId) {
  return [...currentWork, ...completed, ...bucket].filter(t => t.goalId === goalId).length;
}

const needsAttention = checkpointGoals.filter(g => {
  return tasksForGoal(g.id) === 0 && hoursForGoal(g.id) === 0;
});

// ─── Donut chart data ─────────────────────────────────────────────────────────
// Build SVG donut
function buildDonut() {
  if (totalGoals === 0) return '<p style="color:#9ca3af;font-style:italic;font-size:12px;">No goals yet.</p>';

  const R = 52, CX = 70, CY = 70, STROKE = 18;
  const circumference = 2 * Math.PI * R;

  let segments = [];
  let offset = 0;
  // rotate so first segment starts at top
  const startAngle = -Math.PI / 2;

  categories.forEach((cat, idx) => {
    const count = categoryMap[cat].goals.length;
    if (count === 0) return;
    const frac = count / totalGoals;
    const dashLen = frac * circumference;
    const rotate = (offset / totalGoals) * 360 - 90;
    segments.push({ cat, count, frac, dashLen, offset, rotate });
    offset += count;
  });

  const svgSegs = segments.map(s => {
    const color = categoryColors[s.cat];
    const dashOffset = circumference * (1 - s.frac);
    const rotDeg = (s.offset / totalGoals) * 360 - 90;
    return `<circle cx="${CX}" cy="${CY}" r="${R}"
      fill="none"
      stroke="${color}"
      stroke-width="${STROKE}"
      stroke-dasharray="${s.dashLen.toFixed(2)} ${(circumference - s.dashLen).toFixed(2)}"
      stroke-dashoffset="${(circumference * (1 - s.frac) - circumference * (segments.indexOf(s) > 0 ? 0 : 0)).toFixed(2)}"
      transform="rotate(${((s.offset - s.count) / totalGoals * 360 - 90).toFixed(2)} ${CX} ${CY})"
    />`;
  });

  const svgStr = `
  <svg width="140" height="140" viewBox="0 0 140 140">
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#e5e7eb" stroke-width="${STROKE}"/>
    ${svgSegs.join('\n    ')}
    <text x="${CX}" y="${CY - 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#1f2328">${totalGoals}</text>
    <text x="${CX}" y="${CY + 12}" text-anchor="middle" font-size="9" fill="#6b7280" letter-spacing="1">GOALS</text>
  </svg>`;

  // Legend
  const legendItems = categories.map(cat => {
    const count = categoryMap[cat].goals.length;
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:12px;height:12px;border-radius:2px;background:${categoryColors[cat]};display:inline-block;flex-shrink:0;"></span>
          <span style="font-size:13px;color:#1f2328;">${esc(cat)}</span>
        </div>
        <span style="font-size:13px;font-weight:600;color:#1f2328;">${count}</span>
      </div>`;
  }).join('');

  return `<div style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;">
    <div style="flex-shrink:0;">${svgStr}</div>
    <div style="flex:1;min-width:140px;">${legendItems}</div>
  </div>`;
}

// ─── Category rows (hours logged by category) ─────────────────────────────────
function buildCategoryRows() {
  if (categories.length === 0) return '<p style="color:#9ca3af;font-style:italic;font-size:12px;">No goals yet.</p>';

  return categories.map(cat => {
    const data = categoryMap[cat];
    const goalCount = data.goals.length;
    const hours = data.hours;
    const color = categoryColors[cat];

    // Active vs needs work breakdown
    const activeGoals = data.goals.filter(g => tasksForGoal(g.id) > 0 || hoursForGoal(g.id) > 0).length;
    const needsWorkGoals = data.goals.filter(g => tasksForGoal(g.id) === 0 && hoursForGoal(g.id) === 0).length;

    const badges = [];
    if (activeGoals > 0) {
      badges.push(`<span style="font-size:11px;background:#ede9fe;color:#7c3aed;border-radius:12px;padding:2px 9px;font-weight:500;">⚡ ${activeGoals} active</span>`);
    }
    if (needsWorkGoals > 0) {
      badges.push(`<span style="font-size:11px;background:#fef3c7;color:#92400e;border-radius:12px;padding:2px 9px;font-weight:500;">⚠ ${needsWorkGoals} need work</span>`);
    }

    return `
    <div style="margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:13px;height:13px;border-radius:2px;background:${color};display:inline-block;"></span>
          <span style="font-size:14px;font-weight:600;color:#1f2328;">${esc(cat)}</span>
        </div>
        <span style="font-size:12px;color:#6b7280;">${goalCount} goal${goalCount !== 1 ? 's' : ''}</span>
      </div>
      <div style="background:#e5e7eb;border-radius:4px;height:6px;width:100%;overflow:hidden;margin-bottom:6px;">
        <div style="background:${color};height:6px;border-radius:4px;width:${hours > 0 ? Math.min(100, hours * 5) : 0}%;opacity:0.7;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">${badges.join('')}</div>
        <span style="font-size:12px;font-weight:600;color:${color};">${hours}h</span>
      </div>
    </div>`;
  }).join('');
}

// ─── Needs Attention list ─────────────────────────────────────────────────────
function buildNeedsAttention() {
  if (needsAttention.length === 0) {
    return '<p style="font-size:13px;color:#10b981;font-weight:600;">All active goals have logged work 🎉</p>';
  }
  return needsAttention.map(g => {
    const color = categoryColors[g.category || 'General'] || '#9ca3af';
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:8px;height:8px;border-radius:50%;background:${color};display:inline-block;flex-shrink:0;"></span>
          <span style="font-size:13px;color:#1f2328;">${esc(g.title)}</span>
        </div>
        <span style="font-size:12px;color:#9ca3af;white-space:nowrap;margin-left:12px;">${esc(g.category || 'General')}</span>
      </div>`;
  }).join('');
}

// ─── Goals section (full list with progress) ──────────────────────────────────
// Returns null when there are fewer than 2 total tasks — a single completed task
// out of one total would show 100% which is misleading. null means "not enough
// data to show a meaningful percentage".
function goalProgress(goalId) {
  const all = [...currentWork, ...completed, ...bucket].filter(t => t.goalId === goalId);
  if (all.length < 2) return null;
  const done = completed.filter(t => t.goalId === goalId).length;
  return Math.round((done / all.length) * 100);
}

function statusBadge(status) {
  const map = {
    'completed':   { bg: '#d1fae5', color: '#065f46', label: 'Completed' },
    'in-progress': { bg: '#dbeafe', color: '#1e40af', label: 'In Progress' },
    'planned':     { bg: '#f3f4f6', color: '#374151', label: 'Planned' },
    'high':        { bg: '#fee2e2', color: '#991b1b', label: 'High' },
    'medium':      { bg: '#fef3c7', color: '#92400e', label: 'Medium' },
    'low':         { bg: '#d1fae5', color: '#065f46', label: 'Low' }
  };
  const s = map[status] || { bg: '#f3f4f6', color: '#374151', label: status };
  return `<span style="background:${s.bg};color:${s.color};padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;">${s.label}</span>`;
}

// Find the most recently logged goalId so we can badge it
const latestLogGoalId = workLog.length > 0 ? [...workLog].reverse().find(l => l.goalId)?.goalId : null;

const goalsHTML = checkpointGoals.length === 0
  ? '<p style="color:#9ca3af;font-style:italic;">No goals recorded yet.</p>'
  : checkpointGoals.map(g => {
      const pct = goalProgress(g.id);
      const hrs = hoursForGoal(g.id);
      const color = categoryColors[g.category || 'General'] || '#9ca3af';
      const hasWork = hrs > 0 || tasksForGoal(g.id) > 0;
      const isLatest = g.id === latestLogGoalId;
      // Latest log entry for this goal (for the callout)
      const latestEntry = [...workLog].reverse().find(l => l.goalId === g.id);
      return `
      <div style="background:#fff;border:1px solid #e5e7eb;border-left:3px solid ${hasWork ? color : '#e5e7eb'};border-radius:8px;padding:16px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
              <span style="width:10px;height:10px;border-radius:2px;background:${color};display:inline-block;"></span>
              <div style="font-weight:600;font-size:14px;color:#1f2328;">${esc(g.title)}</div>
            </div>
            <div style="font-size:12px;color:#6b7280;margin-left:18px;">${esc(g.category || 'General')}${g.description ? ' — ' + esc(g.description) : ''}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;margin-left:12px;">
            ${hrs > 0 ? `<span style="font-size:11px;color:#7c5cd8;font-weight:600;">${hrs}h logged</span>` : ''}
            ${statusBadge(g.status)}
          </div>
        </div>
        <div style="background:#e5e7eb;border-radius:4px;height:6px;width:100%;overflow:hidden;margin-bottom:4px;">
          <div style="background:${color};height:6px;border-radius:4px;width:${pct === null ? 0 : pct}%;"></div>
        </div>
        <div style="font-size:11px;color:#9ca3af;text-align:right;">${pct === null ? 'Add more tasks to track progress' : pct + '% task completion'}</div>
        ${!hasWork ? `<div style="margin-top:8px;font-size:12px;color:#f59e0b;">⚠ No work logged yet — tell Bob: <em>"I just finished [something] for this goal"</em></div>` : ''}
        ${isLatest && latestEntry ? `
        <div style="margin-top:12px;padding:10px 14px;background:#eff6ff;border-radius:6px;border-left:3px solid #3b82f6;font-size:12px;color:#1e40af;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <span><strong>Latest work:</strong> ${esc(latestEntry.entry)}</span>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <span style="background:#fef3c7;color:#92400e;border-radius:20px;padding:1px 8px;font-size:10px;font-weight:700;border:1px solid #fde68a;">JUST LOGGED ✨</span>
            <span style="color:#6b7280;font-size:11px;">${esc(latestEntry.date)}${latestEntry.timeSpentHours ? ' · ' + latestEntry.timeSpentHours + 'h' : ''}</span>
          </div>
        </div>` : ''}
        ${(g.h1Review || g.halfYearReview) ? `<div style="margin-top:10px;padding:8px 12px;background:#f0f9ff;border-radius:6px;border-left:3px solid #3b82f6;font-size:12px;color:#1e40af;"><strong>H1 Self-Assessment:</strong> ${esc(g.h1Review || g.halfYearReview)}</div>` : ''}
        ${g.managerH1 ? `<div style="margin-top:6px;padding:8px 12px;background:#f0fdf4;border-radius:6px;border-left:3px solid #10b981;font-size:12px;color:#065f46;"><strong>Manager Comments:</strong> ${esc(g.managerH1)}</div>` : ''}
        ${g.annualReview ? `<div style="margin-top:6px;padding:8px 12px;background:#f0fdf4;border-radius:6px;border-left:3px solid #10b981;font-size:12px;color:#065f46;"><strong>Annual Review:</strong> ${esc(g.annualReview)}</div>` : ''}
      </div>`;
    }).join('');

// ─── Work Board section ────────────────────────────────────────────────────────
const currentWorkHTML = currentWork.length === 0
  ? '<p style="color:#9ca3af;font-style:italic;">No active tasks.</p>'
  : currentWork.map(t => `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;padding:12px 0;border-bottom:1px solid #f3f4f6;">
        <div>
          <div style="font-weight:600;font-size:13px;color:#1f2328;">${esc(t.title)}</div>
          ${t.description ? `<div style="font-size:12px;color:#6b7280;margin-top:2px;">${esc(t.description)}</div>` : ''}
          <div style="font-size:11px;color:#9ca3af;margin-top:4px;">Started: ${esc(t.startedDate)} | Goal: ${esc(goalTitle(t.goalId))}</div>
        </div>
        ${statusBadge('in-progress')}
      </div>`).join('');

const completedHTML = completed.length === 0
  ? '<p style="color:#9ca3af;font-style:italic;">No completed items yet.</p>'
  : completed.map(t => `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;padding:12px 0;border-bottom:1px solid #f3f4f6;">
        <div style="flex:1;">
          <div style="font-weight:600;font-size:13px;color:#1f2328;">${esc(t.title)}</div>
          ${t.impact ? `<div style="font-size:12px;color:#065f46;margin-top:3px;"><strong>Impact:</strong> ${esc(t.impact)}</div>` : ''}
          <div style="font-size:11px;color:#9ca3af;margin-top:4px;">✓ ${esc(t.completedDate)} | Goal: ${esc(goalTitle(t.goalId))}</div>
        </div>
        ${statusBadge('completed')}
      </div>`).join('');

const bucketHTML = bucket.length === 0
  ? '<p style="color:#9ca3af;font-style:italic;">Nothing in the bucket yet.</p>'
  : bucket.map(b => `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;padding:12px 0;border-bottom:1px solid #f3f4f6;">
        <div>
          <div style="font-weight:600;font-size:13px;color:#1f2328;">${esc(b.title)}</div>
          ${b.description ? `<div style="font-size:12px;color:#6b7280;margin-top:2px;">${esc(b.description)}</div>` : ''}
          <div style="font-size:11px;color:#9ca3af;margin-top:4px;">Goal: ${esc(goalTitle(b.goalId))}${b.targetDate ? ' | Target: ' + esc(b.targetDate) : ''}</div>
        </div>
        ${statusBadge(b.priority)}
      </div>`).join('');

// ─── Recent Work Log ───────────────────────────────────────────────────────────
const recentLog = [...workLog].reverse().slice(0, 8);
const logHTML = recentLog.length === 0
  ? '<p style="color:#9ca3af;font-style:italic;">No work log entries yet. Tell Bob: <em>"I just finished [what you did], [N] hours"</em></p>'
  : recentLog.map((l, idx) => {
      const gTitle = l.goalId ? goalTitle(l.goalId) : (l.taskId ? goalTitle([...currentWork, ...completed].find(t => t.id === l.taskId)?.goalId) : null);
      const isFirst = idx === recentLog.length - 1 && workLog.length === recentLog.length; // first-ever entry
      return `
      <div style="padding:10px 0;border-bottom:1px solid #f3f4f6;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;flex-wrap:wrap;gap:4px;">
          <span style="font-size:11px;font-weight:600;color:#7c5cd8;">${esc(l.date)}</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${gTitle ? `<span style="font-size:11px;color:#9ca3af;">${esc(gTitle)}</span>` : ''}
            ${l.timeSpentHours ? `<span style="font-size:11px;color:#6b7280;font-weight:600;">${l.timeSpentHours}h</span>` : ''}
            ${isFirst ? `<span style="background:#fef3c7;color:#92400e;border-radius:20px;padding:1px 8px;font-size:10px;font-weight:700;border:1px solid #fde68a;">FIRST ENTRY ✨</span>` : ''}
          </div>
        </div>
        <div style="font-size:13px;color:#374151;">${esc(l.entry)}</div>
      </div>`;
    }).join('');

// ─── Header initials ──────────────────────────────────────────────────────────
const initials = (employee.name || 'U').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const generatedDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// ─── NAV SECTIONS (inline anchor targets) ────────────────────────────────────
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Work Progress — ${esc(employee.name)} ${esc(String(employee.year))}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, "Segoe UI", system-ui, sans-serif; font-size: 14px; line-height: 1.6; background: #f0f2f5; color: #1f2328; }

  /* ── Topbar ── */
  .topbar {
    background: #12172b;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    height: 52px;
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .topbar-left { display: flex; align-items: center; gap: 12px; }
  .topbar-avatar {
    width: 32px; height: 32px; border-radius: 8px;
    background: #7c5cd8; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700; flex-shrink: 0;
  }
  .topbar-name { font-size: 14px; font-weight: 600; color: #fff; }
  .topbar-nav { display: flex; gap: 28px; }
  .topbar-nav a {
    color: #94a3b8; font-size: 13px; text-decoration: none; font-weight: 500;
    padding: 4px 0;
    border-bottom: 2px solid transparent;
    transition: color 0.15s;
  }
  .topbar-nav a:hover { color: #fff; }
  .topbar-nav a.active { color: #fff; border-bottom-color: #7c5cd8; }
  .topbar-date { font-size: 12px; color: #64748b; }

  /* ── Page ── */
  .page { max-width: 1060px; margin: 0 auto; padding: 28px 20px 60px; }

  /* ── Hero card ── */
  .hero {
    background: linear-gradient(135deg, #1a2240 0%, #12172b 100%);
    border-radius: 14px;
    padding: 28px 36px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 24px;
  }
  .hero-avatar {
    width: 62px; height: 62px; border-radius: 12px;
    background: #7c5cd8;
    color: #fff; font-size: 22px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .hero-info { flex: 1; }
  .hero-info h1 { font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .hero-role { font-size: 13px; color: #94a3b8; margin-bottom: 10px; }
  .hero-pills { display: flex; gap: 8px; flex-wrap: wrap; }
  .hero-pill {
    display: flex; align-items: center; gap: 5px;
    background: rgba(255,255,255,0.08);
    color: #cbd5e1; border-radius: 20px;
    font-size: 12px; padding: 3px 10px;
  }
  .hero-stats { display: flex; gap: 0; }
  .hero-stat {
    padding: 0 32px;
    border-left: 1px solid rgba(255,255,255,0.1);
    text-align: center;
  }
  .hero-stat:first-child { border-left: none; }
  .hero-stat-num { font-size: 32px; font-weight: 700; line-height: 1.1; }
  .hero-stat-label { font-size: 11px; color: #94a3b8; letter-spacing: 0.05em; margin-top: 2px; }
  .hs-completed { color: #3b82f6; }
  .hs-inprogress { color: #7c5cd8; }
  .hs-total { color: #7c5cd8; }

  /* ── Stat cards row ── */
  .stat-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin-bottom: 20px; }
  .stat-card {
    background: #fff; border: 1px solid #e5e7eb; border-radius: 10px;
    padding: 16px 18px; border-bottom: 3px solid;
  }
  .stat-card .sc-label { font-size: 11px; color: #9ca3af; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 6px; text-transform: uppercase; }
  .stat-card .sc-num { font-size: 28px; font-weight: 700; line-height: 1; }
  .sc-purple { border-bottom-color: #7c5cd8; }
  .sc-purple .sc-num { color: #7c5cd8; }
  .sc-green  { border-bottom-color: #10b981; }
  .sc-green  .sc-num { color: #10b981; }
  .sc-blue   { border-bottom-color: #3b82f6; }
  .sc-blue   .sc-num { color: #3b82f6; }
  .sc-amber  { border-bottom-color: #f59e0b; }
  .sc-amber  .sc-num { color: #f59e0b; }

  /* ── Section card ── */
  .section { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 22px 26px; margin-bottom: 18px; }
  .section-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 20px;
  }
  .section-title { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 700; color: #1f2328; letter-spacing: 0.04em; text-transform: uppercase; }
  .section-title-icon { font-size: 16px; }
  .section-meta { font-size: 12px; color: #9ca3af; }

  /* ── Insights two-col layout ── */
  .insights-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
  @media (max-width: 700px) { .insights-grid { grid-template-columns: 1fr; } .stat-row { grid-template-columns: repeat(2, 1fr); } .hero { flex-direction: column; } .hero-stats { flex-direction: column; gap: 8px; } .hero-stat { border-left: none; padding: 4px 0; } }

  .sub-label { font-size: 11px; font-weight: 700; color: #9ca3af; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 14px; }

  /* ── Footer ── */
  .footer { text-align: center; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af; }

  /* ── PDF button ── */
  .pdf-btn {
    display: inline-flex; align-items: center; gap: 6px;
    background: #7c5cd8; color: #fff;
    border: none; border-radius: 7px;
    padding: 6px 14px; font-size: 13px; font-weight: 600;
    cursor: pointer; text-decoration: none; line-height: 1.4;
    transition: background 0.15s;
  }
  .pdf-btn:hover { background: #6d4ac4; }

  /* ── Print / Save-as-PDF styles ── */
  @media print {
    /* hide interactive chrome */
    .topbar, .pdf-btn { display: none !important; }

    body { background: #fff; font-size: 12px; }
    .page { max-width: 100%; padding: 8px 12px 20px; }

    /* hero: keep dark background, browsers render bg colours when "Background graphics" is on */
    .hero { border-radius: 6px; padding: 16px 20px; margin-bottom: 12px; print-color-adjust: exact; -webkit-print-color-adjust: exact; }

    /* stat cards: single row, no page break inside */
    .stat-row { grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 12px; }
    .stat-card { padding: 10px 12px; }
    .stat-card .sc-num { font-size: 22px; }

    /* sections */
    .section { padding: 14px 16px; margin-bottom: 12px; border-radius: 6px; page-break-inside: avoid; }
    .section-header { margin-bottom: 12px; }

    /* insights: stack vertically for print width */
    .insights-grid { grid-template-columns: 1fr 1fr; gap: 16px; }

    /* footer */
    .footer { margin-top: 16px; padding-top: 10px; }

    /* avoid awkward orphaned rows */
    .stat-row, .hero, .section { break-inside: avoid; }
  }
</style>
</head>
<body>

<!-- Top Navigation Bar -->
<div class="topbar">
  <div class="topbar-left">
    <div class="topbar-avatar">${esc(initials)}</div>
    <span class="topbar-name">${esc(employee.name)}</span>
  </div>
  <nav class="topbar-nav">
    <a href="#overview" class="active">Overview</a>
    <a href="#insights">Insights</a>
    <a href="#health">Health</a>
    <a href="#workboard">Work Board</a>
    <a href="#goals">Goals</a>
    <a href="#bucket">Bucket</a>
  </nav>
  <div style="display:flex;align-items:center;gap:16px;">
    <span class="topbar-date">Generated ${esc(generatedDate)} &nbsp;·&nbsp; v${esc(SKILL_VERSION)}</span>
    <button class="pdf-btn" onclick="window.print()">⬇ Save as PDF</button>
  </div>
</div>

<div class="page">

  <!-- Hero Card -->
  <div class="hero" id="overview">
    <div class="hero-avatar">${esc(initials)}</div>
    <div class="hero-info">
      <h1>${esc(employee.name)}</h1>
      ${(employee.role || employee.team || employee.manager) ? `<div class="hero-role">${[employee.role, employee.team, employee.manager ? 'Manager: ' + employee.manager : ''].filter(Boolean).map(s => esc(s)).join(' · ')}</div>` : ''}
      <div class="hero-pills">
        <span class="hero-pill">📅 ${esc(String(employee.year))}</span>
        ${employee.team ? `<span class="hero-pill">📍 ${esc(employee.team)}</span>` : ''}
        <span class="hero-pill">📋 ${workEntries} log entr${workEntries !== 1 ? 'ies' : 'y'}</span>
        <span class="hero-pill">⏱ ${totalHours}h logged</span>
      </div>
    </div>
    <div class="hero-stats">
      <div class="hero-stat">
        <div class="hero-stat-num hs-completed">${completedGoals}</div>
        <div class="hero-stat-label">COMPLETED</div>
      </div>
      <div class="hero-stat">
        <div class="hero-stat-num hs-inprogress">${inProgressGoals}</div>
        <div class="hero-stat-label">IN PROGRESS</div>
      </div>
      <div class="hero-stat">
        <div class="hero-stat-num hs-total">${totalGoals}</div>
        <div class="hero-stat-label">TOTAL GOALS</div>
      </div>
    </div>
  </div>

  <!-- Stat Cards -->
  <div class="stat-row">
    <div class="stat-card sc-purple">
      <div class="sc-label">Checkpoint Goals</div>
      <div class="sc-num">${totalGoals}</div>
    </div>
    <div class="stat-card sc-green">
      <div class="sc-label">Completed</div>
      <div class="sc-num">${completedGoals}</div>
    </div>
    <div class="stat-card sc-blue">
      <div class="sc-label">In Progress</div>
      <div class="sc-num">${inProgressGoals}</div>
    </div>
    <div class="stat-card sc-amber">
      <div class="sc-label">Work Entries</div>
      <div class="sc-num">${workEntries}</div>
    </div>
    <div class="stat-card sc-purple">
      <div class="sc-label">Hours Logged</div>
      <div class="sc-num">${totalHours}</div>
    </div>
  </div>

  <!-- Work Insights -->
  <div class="section" id="insights">
    <div class="section-header">
      <div class="section-title">
        <span class="section-title-icon">📊</span>
        WORK INSIGHTS
      </div>
      <span class="section-meta">${totalGoals} goals · ${totalHours}h</span>
    </div>

    <div class="insights-grid">
      <!-- Left: Hours by category -->
      <div>
        <div class="sub-label">Hours Logged by Category</div>
        ${buildCategoryRows()}
      </div>

      <!-- Right: Donut + Needs Attention -->
      <div>
        <div class="sub-label">Goal Distribution</div>
        ${buildDonut()}

        <div style="margin-top:24px;">
          <div class="sub-label">Needs Attention</div>
          ${buildNeedsAttention()}
        </div>
      </div>
    </div>
  </div>

  <!-- Goals Section -->
  <div class="section" id="goals">
    <div class="section-header">
      <div class="section-title">
        <span class="section-title-icon">🎯</span>
        GOALS
      </div>
      <span class="section-meta">${totalGoals} total</span>
    </div>
    ${goalsHTML}
  </div>

  <!-- Health Section -->
  <div class="section" id="health">
    <div class="section-header">
      <div class="section-title">
        <span class="section-title-icon">🩺</span>
        OVERALL HEALTH
      </div>
      <span class="section-meta" style="cursor:pointer;color:#7c5cd8;font-weight:600;">Quick view</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;">
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:14px 16px;">
        <div style="font-size:11px;font-weight:700;color:#9ca3af;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:6px;">Goals on Track</div>
        <div style="font-size:24px;font-weight:700;color:#10b981;">${checkpointGoals.filter(g => hoursForGoal(g.id) > 0 || tasksForGoal(g.id) > 0).length}<span style="font-size:14px;color:#9ca3af;font-weight:400;"> / ${totalGoals}</span></div>
      </div>
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:14px 16px;">
        <div style="font-size:11px;font-weight:700;color:#9ca3af;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:6px;">Tasks Completed</div>
        <div style="font-size:24px;font-weight:700;color:#3b82f6;">${completed.length}<span style="font-size:14px;color:#9ca3af;font-weight:400;"> tasks</span></div>
      </div>
      <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:8px;padding:14px 16px;">
        <div style="font-size:11px;font-weight:700;color:#9ca3af;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:6px;">Hours This Year</div>
        <div style="font-size:24px;font-weight:700;color:#7c5cd8;">${totalHours}h</div>
      </div>
    </div>
    ${needsAttention.length > 0 ? `
    <div style="margin-top:16px;padding:12px 16px;background:#fef3c7;border:1px solid #fde68a;border-radius:8px;">
      <div style="font-size:12px;font-weight:700;color:#92400e;margin-bottom:8px;">⚠ Needs Attention (${needsAttention.length} goal${needsAttention.length !== 1 ? 's' : ''} with no work logged)</div>
      ${needsAttention.map(g => `<div style="font-size:13px;color:#1f2328;padding:3px 0;">· ${esc(g.title)} <span style="color:#9ca3af;">(${esc(g.category || 'General')})</span></div>`).join('')}
    </div>` : `
    <div style="margin-top:16px;padding:12px 16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;font-size:13px;color:#10b981;font-weight:600;">✅ All active goals have logged work — you're on track!</div>`}
  </div>

  <!-- Work Board -->
  <div class="section" id="workboard">
    <div class="section-header">
      <div class="section-title">
        <span class="section-title-icon">⚡</span>
        WORK BOARD
      </div>
    </div>

    ${currentWork.length > 0 ? `
    <div style="margin-bottom:20px;">
      <div class="sub-label">In Progress (${currentWork.length})</div>
      ${currentWorkHTML}
    </div>` : ''}

    ${completed.length > 0 ? `
    <div style="margin-bottom:20px;">
      <div class="sub-label">Completed This Year (${completed.length})</div>
      ${completedHTML}
    </div>` : ''}

    ${currentWork.length === 0 && completed.length === 0
      ? '<p style="color:#9ca3af;font-style:italic;font-size:13px;">No tasks added yet. Tell Bob: <em>"I\'m working on [task name]"</em> to add a task against a goal.</p>'
      : ''}
  </div>

  <!-- Bucket Section -->
  <div class="section" id="bucket">
    <div class="section-header">
      <div class="section-title">
        <span class="section-title-icon">🪣</span>
        BUCKET LIST
      </div>
      <span class="section-meta">${bucket.length} planned</span>
    </div>
    ${bucket.length > 0 ? bucketHTML : '<p style="color:#9ca3af;font-style:italic;font-size:13px;">Nothing in the bucket yet. Tell Bob: <em>"I plan to [do X] by [month]"</em> to add a planned item.</p>'}
  </div>

  <!-- Recent Work Log -->
  <div class="section">
    <div class="section-header">
      <div class="section-title">
        <span class="section-title-icon">📝</span>
        RECENT WORK LOG
      </div>
      <span class="section-meta">Last ${recentLog.length} entries</span>
    </div>
    ${logHTML}
  </div>

  <div class="footer">
    <button class="pdf-btn" onclick="window.print()" style="margin-bottom:12px;">⬇ Save as PDF</button>
    <div>Generated on ${esc(generatedDate)} &nbsp;·&nbsp; v${esc(SKILL_VERSION)} &nbsp;·&nbsp; Made with IBM Bob</div>
    <div style="margin-top:6px;font-size:11px;color:#9ca3af;">To save as PDF: click the button above → choose <em>Save as PDF</em> in your browser print dialog</div>
  </div>

</div>
</body>
</html>`;

// ─── Output ───────────────────────────────────────────────────────────────────
const outPath = outputArg
  ? path.resolve(outputArg)
  : path.join(DATA_DIR, `${employeeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}-dashboard.html`);

fs.writeFileSync(outPath, html, 'utf8');
console.log(JSON.stringify({ success: true, path: outPath, message: `Dashboard written to ${outPath}` }));
