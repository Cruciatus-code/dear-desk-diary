#!/usr/bin/env node
/**
 * Work Tracker — Data Manager
 * Usage: node manage-work.js <command> [options-json]
 *
 * Commands:
 *   init           <options-json>   Create a new employee profile
 *   get            <options-json>   Read the full profile or a section
 *   add-goal       <options-json>   Add a checkpoint goal
 *   update-goal    <options-json>   Update a checkpoint goal field
 *   add-task       <options-json>   Add a task to currentWork
 *   complete-task  <options-json>   Move a task from currentWork → completed
 *   add-bucket     <options-json>   Add an item to the bucket list
 *   log-work       <options-json>   Append a daily work log entry (goalId required)
 *   summary        <options-json>   Print a concise text summary
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');
const crypto = require('crypto');

const DATA_DIR = path.join(os.homedir(), '.bob', 'work-tracker');

function uid() {
  return crypto.randomBytes(4).toString('hex');
}

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function profilePath(name) {
  const safe = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  return path.join(DATA_DIR, `${safe}.json`);
}

// ─── Schema migration ────────────────────────────────────────────────────────
// Runs on every load. Adds missing fields from newer schema versions without
// touching any existing user data. Bump CURRENT_VERSION when adding new fields.
const CURRENT_VERSION = '3.0';

function migrate(profile, filePath) {
  let dirty = false;

  // v1.0 → v1.1: ensure all top-level arrays exist
  for (const key of ['checkpointGoals', 'currentWork', 'completed', 'bucket', 'workLog']) {
    if (!Array.isArray(profile[key])) {
      profile[key] = [];
      dirty = true;
    }
  }

  // v1.0 → v1.1: ensure employee sub-fields exist
  if (!profile.employee) { profile.employee = {}; dirty = true; }
  for (const [field, def] of [['name',''], ['role',''], ['team',''], ['manager',''], ['year', new Date().getFullYear()]]) {
    if (profile.employee[field] === undefined) { profile.employee[field] = def; dirty = true; }
  }

  // v1.0 → v1.1: ensure each goal has halfYearReview + annualReview fields
  for (const goal of profile.checkpointGoals) {
    if (goal.halfYearReview === undefined) { goal.halfYearReview = ''; dirty = true; }
    if (goal.annualReview   === undefined) { goal.annualReview   = ''; dirty = true; }
    if (goal.status         === undefined) { goal.status         = 'in-progress'; dirty = true; }
  }

  // v1.0 → v1.1: ensure each workLog entry has goalId field
  for (const entry of profile.workLog) {
    if (entry.goalId === undefined) { entry.goalId = null; dirty = true; }
  }

  // Stamp version
  if (profile.version !== CURRENT_VERSION) {
    profile.version = CURRENT_VERSION;
    dirty = true;
  }

  if (dirty) {
    fs.writeFileSync(filePath, JSON.stringify(profile, null, 2), 'utf8');
  }

  return profile;
}

function load(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(JSON.stringify({ error: `Profile not found: ${filePath}` }));
    process.exit(1);
  }
  const profile = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return migrate(profile, filePath);
}

function save(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function ok(payload) {
  console.log(JSON.stringify({ success: true, ...payload }));
}

function err(msg) {
  console.error(JSON.stringify({ success: false, error: msg }));
  process.exit(1);
}

// ─── Commands ────────────────────────────────────────────────────────────────

function cmdInit(opts) {
  const { name, role, team, manager, year } = opts;
  if (!name) err('name is required');
  ensureDir();
  const fp = profilePath(name);
  if (fs.existsSync(fp)) err(`Profile already exists: ${fp}`);
  const profile = {
    version: '1.0',
    employee: { name, role: role || '', team: team || '', manager: manager || '', year: year || new Date().getFullYear() },
    checkpointGoals: [],
    currentWork: [],
    completed: [],
    bucket: [],
    workLog: []
  };
  save(fp, profile);
  ok({ message: `Profile created at ${fp}`, path: fp });
}

function cmdGet(opts) {
  const { name, section } = opts;
  if (!name) err('name is required');
  const fp = profilePath(name);
  const profile = load(fp);
  if (section) {
    if (!(section in profile)) err(`Unknown section: ${section}`);
    ok({ section, data: profile[section] });
  } else {
    ok({ profile });
  }
}

function cmdAddGoal(opts) {
  const { name, title, description, category } = opts;
  if (!name || !title) err('name and title are required');
  const fp = profilePath(name);
  const profile = load(fp);
  const goal = {
    id: `goal-${uid()}`,
    title,
    description: description || '',
    category: category || 'General',
    halfYearReview: '',
    annualReview: '',
    status: 'in-progress'
  };
  profile.checkpointGoals.push(goal);
  save(fp, profile);
  ok({ message: 'Goal added', goal });
}

function cmdUpdateGoal(opts) {
  const { name, goalId, ...fields } = opts;
  if (!name || !goalId) err('name and goalId are required');
  const fp = profilePath(name);
  const profile = load(fp);
  const goal = profile.checkpointGoals.find(g => g.id === goalId);
  if (!goal) err(`Goal not found: ${goalId}`);
  const allowed = ['title', 'description', 'category', 'halfYearReview', 'annualReview', 'status'];
  for (const key of allowed) {
    if (fields[key] !== undefined) goal[key] = fields[key];
  }
  save(fp, profile);
  ok({ message: 'Goal updated', goal });
}

function cmdAddTask(opts) {
  const { name, title, description, goalId, startedDate } = opts;
  if (!name || !title) err('name and title are required');
  const fp = profilePath(name);
  const profile = load(fp);
  const task = {
    id: `task-${uid()}`,
    title,
    description: description || '',
    goalId: goalId || null,
    startedDate: startedDate || new Date().toISOString().slice(0, 10),
    status: 'in-progress',
    notes: []
  };
  profile.currentWork.push(task);
  save(fp, profile);
  ok({ message: 'Task added to current work', task });
}

function cmdCompleteTask(opts) {
  const { name, taskId, impact, completedDate } = opts;
  if (!name || !taskId) err('name and taskId are required');
  const fp = profilePath(name);
  const profile = load(fp);
  const idx = profile.currentWork.findIndex(t => t.id === taskId);
  if (idx === -1) err(`Task not found in currentWork: ${taskId}`);
  const [task] = profile.currentWork.splice(idx, 1);
  task.status = 'completed';
  task.completedDate = completedDate || new Date().toISOString().slice(0, 10);
  task.impact = impact || '';
  profile.completed.push(task);
  save(fp, profile);
  ok({ message: 'Task marked complete and moved to completed', task });
}

function cmdAddBucket(opts) {
  const { name, title, description, goalId, priority, targetDate } = opts;
  if (!name || !title) err('name and title are required');
  const fp = profilePath(name);
  const profile = load(fp);
  const item = {
    id: `bucket-${uid()}`,
    title,
    description: description || '',
    goalId: goalId || null,
    priority: priority || 'medium',
    targetDate: targetDate || '',
    status: 'planned'
  };
  profile.bucket.push(item);
  save(fp, profile);
  ok({ message: 'Item added to bucket', item });
}

function cmdLogWork(opts) {
  const { name, taskId, goalId, entry, timeSpentHours, date } = opts;
  if (!name || !entry) err('name and entry are required');
  const fp = profilePath(name);
  const profile = load(fp);
  // Validate goalId if provided
  if (goalId && !profile.checkpointGoals.find(g => g.id === goalId)) {
    err(`Goal not found: ${goalId}`);
  }
  const log = {
    date: date || new Date().toISOString().slice(0, 10),
    taskId: taskId || null,
    goalId: goalId || null,
    entry,
    timeSpentHours: timeSpentHours || null
  };
  profile.workLog.push(log);
  save(fp, profile);
  const goalTitle = goalId ? (profile.checkpointGoals.find(g => g.id === goalId)?.title || goalId) : null;
  ok({ message: 'Work log entry added', log, goalTitle });
}

function cmdSummary(opts) {
  const { name } = opts;
  if (!name) err('name is required');
  const fp = profilePath(name);
  const profile = load(fp);
  const { employee, checkpointGoals, currentWork, completed, bucket, workLog } = profile;

  const totalHours = workLog.reduce((s, l) => s + (l.timeSpentHours || 0), 0);
  const goalsStatus = checkpointGoals.reduce((acc, g) => {
    acc[g.status] = (acc[g.status] || 0) + 1;
    return acc;
  }, {});

  const lines = [
    `=== Work Progress Summary — ${employee.name} (${employee.year}) ===`,
    `Role: ${employee.role} | Team: ${employee.team} | Manager: ${employee.manager}`,
    '',
    `CHECKPOINT GOALS (${checkpointGoals.length} total)`,
    ...checkpointGoals.map(g => `  [${g.status.toUpperCase()}] ${g.title} (${g.category})`),
    '',
    `CURRENT WORK (${currentWork.length} tasks in progress)`,
    ...currentWork.map(t => `  • ${t.title}${t.goalId ? ' → goal: ' + (checkpointGoals.find(g => g.id === t.goalId)?.title || t.goalId) : ''}`),
    '',
    `COMPLETED THIS YEAR (${completed.length} items)`,
    ...completed.map(t => `  ✓ ${t.title} [${t.completedDate}]${t.impact ? ' — ' + t.impact : ''}`),
    '',
    `BUCKET LIST (${bucket.length} items planned)`,
    ...bucket.map(b => `  ○ [${b.priority.toUpperCase()}] ${b.title}${b.targetDate ? ' by ' + b.targetDate : ''}`),
    '',
    `WORK LOG: ${workLog.length} entries | Total logged hours: ${totalHours}h`
  ];

  ok({ summary: lines.join('\n'), stats: { totalGoals: checkpointGoals.length, goalsStatus, currentWorkCount: currentWork.length, completedCount: completed.length, bucketCount: bucket.length, totalLoggedHours: totalHours } });
}

// ─── Dispatch ─────────────────────────────────────────────────────────────────

const [,, command, optionsRaw] = process.argv;
if (!command) {
  console.error('Usage: node manage-work.js <command> [options-json]');
  process.exit(1);
}

let opts = {};
if (optionsRaw) {
  try { opts = JSON.parse(optionsRaw); }
  catch (e) { err(`Invalid JSON options: ${e.message}`); }
}

switch (command) {
  case 'init':          cmdInit(opts); break;
  case 'get':           cmdGet(opts); break;
  case 'add-goal':      cmdAddGoal(opts); break;
  case 'update-goal':   cmdUpdateGoal(opts); break;
  case 'add-task':      cmdAddTask(opts); break;
  case 'complete-task': cmdCompleteTask(opts); break;
  case 'add-bucket':    cmdAddBucket(opts); break;
  case 'log-work':      cmdLogWork(opts); break;
  case 'quick-log':     cmdLogWork(opts); break; // alias
  case 'summary':       cmdSummary(opts); break;
  default: err(`Unknown command: ${command}`);
}
