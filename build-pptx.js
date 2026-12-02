#!/usr/bin/env node
/**
 * Work Progress Tracker — Training Deck Builder (Light theme)
 * Run: node build-pptx.js
 * Output: Work-Progress-Tracker-Training.pptx
 */
const PptxGenJS = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

const VERSION = fs.readFileSync(path.join(__dirname, 'version.txt'), 'utf8').trim();

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 inches

// ── Colour palette ──────────────────────────────────────────────────────────
const C = {
  white:    'FFFFFF',
  bg:       'F8F9FB',      // slide background
  surface:  'FFFFFF',
  border:   'E5E7EB',
  text:     '1F2328',
  muted:    '6B7280',
  accent:   '6366F1',      // indigo
  accent2:  '8B5CF6',      // violet
  green:    '10B981',
  amber:    'F59E0B',
  blue:     '3B82F6',
  dark:     '12172B',
  pill_bg:  'EDE9FE',
  pill_fg:  '6D28D9',
  tag_bg:   'DBEAFE',
  tag_fg:   '1E40AF',
};

// ── Shared helpers ───────────────────────────────────────────────────────────
function addSlide(opts = {}) {
  const slide = pptx.addSlide();
  // light bg
  slide.background = { color: opts.bg || C.bg };
  return slide;
}

function header(slide, label) {
  // top accent bar
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.06, fill: { color: C.accent }, line: { color: C.accent } });
  // section label top-left
  slide.addText(label, {
    x: 0.45, y: 0.15, w: 10, h: 0.28,
    fontSize: 9, bold: true, color: C.accent,
    charSpacing: 2,
  });
  // version badge top-right
  slide.addText(`v${VERSION}`, {
    x: 12.2, y: 0.13, w: 0.9, h: 0.28,
    fontSize: 8, bold: true, color: C.pill_fg,
    fill: { color: C.pill_bg }, align: 'center',
    shape: pptx.ShapeType.roundRect, rectRadius: 0.05,
  });
}

function sectionTitle(slide, title, sub) {
  slide.addText(title, {
    x: 0.45, y: 0.52, w: 12, h: 0.55,
    fontSize: 26, bold: true, color: C.text,
  });
  if (sub) {
    slide.addText(sub, {
      x: 0.45, y: 1.1, w: 10, h: 0.35,
      fontSize: 13, color: C.muted,
    });
  }
  // divider
  slide.addShape(pptx.ShapeType.line, {
    x: 0.45, y: 1.5, w: 12.43, h: 0,
    line: { color: C.border, width: 1 },
  });
}

function card(slide, x, y, w, h, opts = {}) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    fill: { color: opts.fill || C.surface },
    line: { color: opts.border || C.border, width: 1 },
    rectRadius: 0.12,
    shadow: { type: 'outer', color: '00000010', blur: 6, offset: 2, angle: 90 },
  });
}

function pill(slide, x, y, text, fg, bg) {
  slide.addText(text, {
    x, y, w: 1.5, h: 0.22,
    fontSize: 8, bold: true, color: fg,
    fill: { color: bg }, align: 'center',
    shape: pptx.ShapeType.roundRect, rectRadius: 0.05,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 1 — Title / Cover
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide({ bg: C.dark });
  // accent gradient bar left
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: C.accent }, line: { color: C.accent } });

  s.addText('Built with IBM Bob', {
    x: 0.5, y: 1.4, w: 9, h: 0.4,
    fontSize: 13, bold: true, color: C.accent, charSpacing: 2,
  });
  s.addText('Work Progress\nTracker', {
    x: 0.5, y: 1.85, w: 9, h: 1.5,
    fontSize: 44, bold: true, color: C.white, lineSpacingMultiple: 1.1,
  });
  s.addText('Upload your goals once. Log work in one sentence.\nGenerate your progress dashboard in seconds.', {
    x: 0.5, y: 3.45, w: 9, h: 0.75,
    fontSize: 14, color: '94A3B8', lineSpacingMultiple: 1.4,
  });

  // version chip
  s.addText(`Version ${VERSION}`, {
    x: 0.5, y: 4.55, w: 1.4, h: 0.3,
    fontSize: 9, bold: true, color: C.accent2,
    fill: { color: '1E1B4B' }, align: 'center',
    shape: pptx.ShapeType.roundRect, rectRadius: 0.06,
  });

  s.addText('A general-purpose Bob skill  ·  All data stored locally', {
    x: 0.5, y: 6.9, w: 9, h: 0.25,
    fontSize: 9, color: '475569',
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 2 — What it does (6 capability cards)
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'OVERVIEW');
  sectionTitle(s, 'What it does', 'Six capabilities — all in one skill');

  const items = [
    { icon: '📥', title: 'Upload Goals Once',     body: 'Paste your goals text or PDF — Bob extracts every goal automatically.' },
    { icon: '📝', title: 'Log Work in 1 Sentence', body: 'Tell Bob what you did. It links the entry to the right goal in seconds.' },
    { icon: '📊', title: 'Generate Dashboard',    body: 'One command → shareable HTML with goal progress, charts, and a PDF button.' },
    { icon: '✍️', title: 'Draft Your Review',     body: 'Bob reads your log and writes ready-to-paste H1 / annual review text.' },
    { icon: '🪣', title: 'Tasks & Bucket List',   body: 'Track in-progress tasks and year-end plans — each linked to a goal.' },
    { icon: '🔒', title: '100% Local & Private',  body: 'All data lives at ~/.bob/work-tracker/ — nothing sent externally.' },
  ];

  const cols = [0.4, 4.65, 8.9];
  items.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = cols[col];
    const y = 1.65 + row * 2.3;
    card(s, x, y, 3.9, 2.1);
    s.addText(item.icon, { x: x + 0.18, y: y + 0.18, w: 0.5, h: 0.5, fontSize: 22 });
    s.addText(item.title, { x: x + 0.18, y: y + 0.7, w: 3.5, h: 0.3, fontSize: 12, bold: true, color: C.text });
    s.addText(item.body,  { x: x + 0.18, y: y + 1.05, w: 3.55, h: 0.85, fontSize: 10, color: C.muted, lineSpacingMultiple: 1.4 });
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 3 — Installation
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'GETTING STARTED');
  sectionTitle(s, 'Installation', 'One-click installer for Mac and Windows');

  // Mac card
  card(s, 0.4, 1.7, 5.9, 4.6);
  s.addText('🍎  macOS / Linux', { x: 0.65, y: 1.95, w: 5, h: 0.35, fontSize: 13, bold: true, color: C.text });
  s.addText('Double-click the installer file:', { x: 0.65, y: 2.4, w: 5.4, h: 0.28, fontSize: 11, color: C.muted });
  s.addText('Install Track Progress.command', {
    x: 0.65, y: 2.75, w: 5.4, h: 0.32,
    fontSize: 11, bold: true, color: C.accent,
    fill: { color: 'EEF2FF' }, fontFace: 'Courier New',
    shape: pptx.ShapeType.roundRect, rectRadius: 0.05,
  });
  s.addText('The script will:\n✅  Clone the skill to ~/.bob/skills/track-progress/\n✅  Verify Node.js is installed\n✅  Print "Installation complete" when done', {
    x: 0.65, y: 3.2, w: 5.4, h: 1.3,
    fontSize: 10.5, color: C.text, lineSpacingMultiple: 1.55, bullet: false,
  });
  s.addText('If macOS blocks it: right-click → Open', { x: 0.65, y: 4.8, w: 5.4, h: 0.28, fontSize: 9.5, color: C.muted, italic: true });

  // Windows card
  card(s, 6.9, 1.7, 5.9, 4.6);
  s.addText('🪟  Windows', { x: 7.15, y: 1.95, w: 5, h: 0.35, fontSize: 13, bold: true, color: C.text });
  s.addText('Double-click the installer file:', { x: 7.15, y: 2.4, w: 5.4, h: 0.28, fontSize: 11, color: C.muted });
  s.addText('Install Track Progress.bat', {
    x: 7.15, y: 2.75, w: 5.4, h: 0.32,
    fontSize: 11, bold: true, color: C.accent,
    fill: { color: 'EEF2FF' }, fontFace: 'Courier New',
    shape: pptx.ShapeType.roundRect, rectRadius: 0.05,
  });
  s.addText('The script will:\n✅  Download the skill ZIP from GitHub\n✅  Extract to %USERPROFILE%\\.bob\\skills\\track-progress\\\n✅  Print "Installation complete" when done', {
    x: 7.15, y: 3.2, w: 5.4, h: 1.3,
    fontSize: 10.5, color: C.text, lineSpacingMultiple: 1.55,
  });
  s.addText('If Windows blocks it: right-click → Run as administrator', { x: 7.15, y: 4.8, w: 5.4, h: 0.28, fontSize: 9.5, color: C.muted, italic: true });

  s.addText('After install: open Bob and say  "track my work"  to begin.', {
    x: 0.4, y: 6.55, w: 12.5, h: 0.28,
    fontSize: 10.5, color: C.muted, align: 'center',
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 4 — First-time setup (profile + goals)
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'FIRST-TIME SETUP');
  sectionTitle(s, 'Step 1 — Profile & Goals', 'Bob guides you through setup one question at a time');

  // Chat mock — left
  card(s, 0.4, 1.65, 6.1, 5.1);
  s.addText('Bob Chat', { x: 0.65, y: 1.82, w: 4, h: 0.28, fontSize: 9, bold: true, color: C.muted, charSpacing: 1 });

  const chat1 = [
    { who: 'user', text: 'track my work' },
    { who: 'bob',  text: '👋 Welcome to Work Progress Tracker!\nA) Track existing work  B) Start fresh' },
    { who: 'user', text: 'B' },
    { who: 'bob',  text: "Perfect! What's your full name?" },
    { who: 'user', text: 'Jamie Chen' },
    { who: 'bob',  text: "What's your job title / role?" },
    { who: 'user', text: 'Software Engineer' },
    { who: 'bob',  text: '✅ Profile created! Now let\'s load your goals…' },
  ];
  let cy = 2.18;
  chat1.forEach(m => {
    const isUser = m.who === 'user';
    s.addText(m.text, {
      x: isUser ? 2.2 : 0.65, y: cy,
      w: isUser ? 3.9 : 4.4, h: 0.01,
      fontSize: 9, color: isUser ? C.white : C.text,
      fill: { color: isUser ? C.accent : 'F3F4F6' },
      shape: pptx.ShapeType.roundRect, rectRadius: 0.08,
      margin: [4, 8, 4, 8], autoFit: true,
    });
    cy += 0.56;
  });

  // Goals step — right
  card(s, 6.9, 1.65, 6.1, 5.1);
  s.addText('Step 2 — Upload Goals', { x: 7.15, y: 1.82, w: 5.6, h: 0.28, fontSize: 9, bold: true, color: C.muted, charSpacing: 1 });
  s.addText('Bob extracts goals from your PDF or pasted text:', { x: 7.15, y: 2.2, w: 5.6, h: 0.28, fontSize: 10.5, color: C.text });

  const goals = [
    { n: '1', title: 'Incident Response',    cat: 'Business Outcomes',      cc: C.tag_fg,  cb: C.tag_bg  },
    { n: '2', title: 'Proactive Communication', cat: 'Behaviors', cc: '5B21B6', cb: 'EDE9FE' },
    { n: '3', title: 'Cloud Certification', cat: 'Skills',               cc: '92400E', cb: 'FEF3C7' },
    { n: '4', title: 'Customer Satisfaction',   cat: 'Business Outcomes',      cc: C.tag_fg,  cb: C.tag_bg  },
  ];
  goals.forEach((g, i) => {
    const gy = 2.65 + i * 0.76;
    card(s, 7.15, gy, 5.5, 0.6, { border: C.border });
    s.addText(g.n, { x: 7.28, y: gy + 0.16, w: 0.28, h: 0.28, fontSize: 8, bold: true, color: C.accent, fill: { color: 'EEF2FF' }, align: 'center', shape: pptx.ShapeType.roundRect, rectRadius: 0.04 });
    s.addText(g.title, { x: 7.65, y: gy + 0.08, w: 3.4, h: 0.24, fontSize: 10.5, bold: true, color: C.text });
    s.addText(g.cat,   { x: 7.65, y: gy + 0.32, w: 2.5, h: 0.2, fontSize: 8.5, color: g.cc, fill: { color: g.cb }, shape: pptx.ShapeType.roundRect, rectRadius: 0.04, margin: [2, 6, 2, 6] });
  });
  s.addText('I found 4 goals. Does this look right?', { x: 7.15, y: 5.78, w: 5.6, h: 0.28, fontSize: 10, color: C.muted, italic: true });

  s.addText('Goals must be loaded before logging work — the goal picker is empty until this step is complete.', {
    x: 0.4, y: 6.88, w: 12.5, h: 0.25, fontSize: 9, color: C.muted, align: 'center',
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 5 — Daily logging
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'DAILY USE');
  sectionTitle(s, 'Step 3 — Log Work', 'The most common daily action. 30 seconds per entry.');

  // step numbers
  const steps = [
    { n: '1', label: 'You say what you did', body: '"I just resolved a P1 incident — 3 hours"' },
    { n: '2', label: 'Bob shows your goals', body: 'Pick a number or type the goal name' },
    { n: '3', label: 'Entry saved',           body: 'Logged with goal link, date, and hours' },
  ];
  steps.forEach((st, i) => {
    const x = 0.4 + i * 4.3;
    card(s, x, 1.7, 3.9, 1.7);
    s.addText(st.n, { x: x + 0.18, y: 1.85, w: 0.38, h: 0.38, fontSize: 14, bold: true, color: C.white, fill: { color: C.accent }, align: 'center', shape: pptx.ShapeType.ellipse });
    s.addText(st.label, { x: x + 0.7, y: 1.87, w: 2.9, h: 0.3, fontSize: 11, bold: true, color: C.text });
    s.addText(st.body,  { x: x + 0.18, y: 2.3, w: 3.55, h: 0.9, fontSize: 10, color: C.muted, italic: true, lineSpacingMultiple: 1.4 });
    // connector arrow (not after last)
    if (i < 2) s.addText('→', { x: x + 4.0, y: 2.3, w: 0.25, h: 0.3, fontSize: 16, color: C.accent, bold: true });
  });

  // Chat mock
  card(s, 0.4, 3.65, 12.5, 2.9);
  s.addText('Live example', { x: 0.65, y: 3.8, w: 3, h: 0.25, fontSize: 9, bold: true, color: C.muted, charSpacing: 1 });

  const chatLog = [
    { who: 'user', text: 'I just resolved a P1 incident for a customer — 3 hours' },
    { who: 'bob',  text: 'Which goal does this work log against?\n  1. Incident Response  (Business Outcomes)\n  2. Proactive Communication  (Behaviors)\n  3. Cloud Certification  (Skills)\n  4. Customer Satisfaction  (Business Outcomes)\nPick a number or type the goal name.' },
    { who: 'user', text: '1' },
    { who: 'bob',  text: '✅ Logged! Linked to: Incident Response (Business Outcomes) · 3h on 14 Jul 2026\nWould you like me to generate your dashboard so you can see how it looks?' },
  ];
  let lx = 0.65;
  chatLog.forEach(m => {
    const isUser = m.who === 'user';
    s.addText(m.text, {
      x: lx + (isUser ? 5 : 0), y: 4.12 + (chatLog.indexOf(m) * 0.58),
      w: isUser ? 6.5 : 11,
      h: 0.01, fontSize: 9,
      color: isUser ? C.white : C.text,
      fill: { color: isUser ? C.accent : 'F3F4F6' },
      shape: pptx.ShapeType.roundRect, rectRadius: 0.07,
      margin: [4, 8, 4, 8], autoFit: true,
    });
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 6 — Generate dashboard
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'DASHBOARD');
  sectionTitle(s, 'Step 4 — Generate Dashboard', 'One command → shareable HTML with version stamped in');

  // trigger
  card(s, 0.4, 1.65, 5.8, 1.1, { fill: 'EEF2FF', border: 'C7D2FE' });
  s.addText('💬  Say: "Generate my dashboard"', { x: 0.65, y: 1.82, w: 5.3, h: 0.3, fontSize: 12, bold: true, color: C.accent });
  s.addText('Bob runs generate-dashboard.js and returns the file path.', { x: 0.65, y: 2.18, w: 5.3, h: 0.28, fontSize: 10, color: C.muted });

  // what's in it
  const features = [
    '📊  Goal progress bars + completion status',
    '🍩  Hours-by-category donut chart',
    '⚠️   Needs-attention list (goals with no log entries)',
    '📋  Work board — in progress, completed, bucket',
    '📝  Full work log (8 most recent entries)',
    '⬇   Save as PDF button — one click to share',
  ];
  card(s, 0.4, 2.95, 5.8, 3.8);
  s.addText("What's inside", { x: 0.65, y: 3.12, w: 5, h: 0.28, fontSize: 10, bold: true, color: C.text, charSpacing: 0.5 });
  features.forEach((f, i) => {
    s.addText(f, { x: 0.65, y: 3.52 + i * 0.5, w: 5.3, h: 0.36, fontSize: 10.5, color: C.text, lineSpacingMultiple: 1.3 });
  });

  // version callout — right
  card(s, 6.65, 1.65, 6.25, 2.3, { fill: 'FFFBEB', border: 'FCD34D' });
  s.addText('📌  Where version appears in the dashboard', { x: 6.9, y: 1.82, w: 5.8, h: 0.3, fontSize: 11, bold: true, color: '92400E' });
  s.addText('Topbar (top-right):', { x: 6.9, y: 2.22, w: 2.4, h: 0.25, fontSize: 10, bold: true, color: C.text });
  s.addText('Generated 14 Jul 2026  ·  v3.0', { x: 9.35, y: 2.22, w: 3.3, h: 0.25, fontSize: 10, color: C.accent, fontFace: 'Courier New' });
  s.addText('Footer (bottom):', { x: 6.9, y: 2.6, w: 2.4, h: 0.25, fontSize: 10, bold: true, color: C.text });
  s.addText('v3.0  ·  Made with IBM Bob', { x: 9.35, y: 2.6, w: 3.3, h: 0.25, fontSize: 10, color: C.accent, fontFace: 'Courier New' });
  s.addText('Version is read from version.txt at generation time — regenerate after an update to get the new version in the footer.', { x: 6.9, y: 3.08, w: 5.8, h: 0.55, fontSize: 9.5, color: '78350F', lineSpacingMultiple: 1.4, italic: true });

  // PDF tip
  card(s, 6.65, 4.1, 6.25, 2.65);
  s.addText('⬇  Sharing as PDF', { x: 6.9, y: 4.27, w: 5.7, h: 0.3, fontSize: 11, bold: true, color: C.text });
  const pdf = ['Open the HTML file in any browser', 'Click ⬇ Save as PDF in the top-right', "Browser print dialog opens → choose 'Save as PDF'", 'PDF saved to Downloads — attach to email or share directly'];
  pdf.forEach((p, i) => {
    s.addText(`${i + 1}.  ${p}`, { x: 6.9, y: 4.67 + i * 0.46, w: 5.8, h: 0.36, fontSize: 10.5, color: C.text });
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 7 — Version & Updates
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'UPDATES');
  sectionTitle(s, 'Checking & Installing Updates', 'Version is always visible — updates are one command');

  // where version shows
  card(s, 0.4, 1.65, 5.8, 4.8);
  s.addText('Where you see the version', { x: 0.65, y: 1.82, w: 5.3, h: 0.3, fontSize: 11, bold: true, color: C.text });

  const spots = [
    { where: 'Work Tracker sidebar',  what: '2026 · v3.0',                      when: 'Always visible when app is open' },
    { where: 'Dashboard topbar',      what: 'Generated 14 Jul 2026 · v3.0',      when: 'In every generated HTML' },
    { where: 'Dashboard footer',      what: 'v3.0 · Made with IBM Bob',           when: 'In every generated HTML' },
    { where: 'Update banner',         what: 'v3.1 available (you have v3.0)',     when: 'Auto — when GitHub is newer' },
    { where: 'Bob chat (Step 11)',     what: 'You are on v3.0',                   when: 'When you ask for version/update' },
  ];
  spots.forEach((sp, i) => {
    const sy = 2.28 + i * 0.8;
    s.addText(sp.where, { x: 0.65, y: sy, w: 2.3, h: 0.26, fontSize: 9.5, bold: true, color: C.text });
    s.addText(sp.what,  { x: 0.65, y: sy + 0.27, w: 5.2, h: 0.22, fontSize: 8.5, color: C.accent, fontFace: 'Courier New' });
    s.addText(sp.when,  { x: 3.1,  y: sy, w: 2.9, h: 0.26, fontSize: 9, color: C.muted, italic: true });
    if (i < spots.length - 1) s.addShape(pptx.ShapeType.line, { x: 0.65, y: sy + 0.55, w: 5.2, h: 0, line: { color: C.border, width: 0.5 } });
  });

  // how to update
  card(s, 6.65, 1.65, 6.25, 4.8);
  s.addText('How to update', { x: 6.9, y: 1.82, w: 5.7, h: 0.3, fontSize: 11, bold: true, color: C.text });

  s.addText('In Bob chat, say any of:', { x: 6.9, y: 2.22, w: 5.7, h: 0.25, fontSize: 10, color: C.muted });
  const phrases = ['"check for updates"', '"is there a new version?"', '"what version am I on?"', '"update my work tracker"'];
  phrases.forEach((p, i) => {
    s.addText(p, { x: 6.9, y: 2.57 + i * 0.36, w: 5.5, h: 0.28, fontSize: 10, color: C.accent, bold: true, fontFace: 'Courier New' });
  });

  s.addText('Bob will:', { x: 6.9, y: 4.07, w: 5.7, h: 0.25, fontSize: 10, bold: true, color: C.text });
  const steps = [
    '1.  Read version.txt → tell you current version',
    '2.  Download latest ZIP from GitHub',
    '3.  If newer: install + patch work-tracker.html',
    '4.  Report  "Updated v3.0 → v3.1"',
    '5.  Offer to regenerate your dashboard',
  ];
  steps.forEach((st, i) => {
    s.addText(st, { x: 6.9, y: 4.4 + i * 0.4, w: 5.7, h: 0.32, fontSize: 10, color: C.text, lineSpacingMultiple: 1.3 });
  });

  s.addText('Your data at ~/.bob/work-tracker/ is never touched by the updater.', {
    x: 6.9, y: 6.1, w: 5.7, h: 0.25, fontSize: 9.5, color: C.green, bold: true,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SLIDE 8 — Quick-start guide
// ═══════════════════════════════════════════════════════════════════════════
{
  const s = addSlide();
  header(s, 'QUICK START');
  sectionTitle(s, 'Get started in 4 steps', 'From download to first dashboard in under 10 minutes');

  const qsteps = [
    { n: '1', icon: '⬇', title: 'Install', body: 'Double-click\nInstall Track Progress.command (Mac)\nor Install Track Progress.bat (Windows)' },
    { n: '2', icon: '💬', title: 'Open Bob & say…', body: '"track my work"\nAnswer A or B → enter profile details' },
    { n: '3', icon: '🎯', title: 'Upload your goals', body: 'Say "upload my goals" and paste your PDF or list. Bob extracts and saves everything.' },
    { n: '4', icon: '📝', title: 'Start logging', body: 'Say "I just finished X" — pick a goal number. 30 seconds per entry.' },
  ];

  qsteps.forEach((st, i) => {
    const x = 0.4 + i * 3.22;
    card(s, x, 1.7, 2.95, 4.2);
    // number circle
    s.addText(st.n, { x: x + 0.18, y: 1.88, w: 0.46, h: 0.46, fontSize: 16, bold: true, color: C.white, fill: { color: C.accent }, align: 'center', shape: pptx.ShapeType.ellipse });
    s.addText(st.icon,  { x: x + 0.18, y: 2.52, w: 2.6, h: 0.5, fontSize: 26, align: 'center' });
    s.addText(st.title, { x: x + 0.18, y: 3.1, w: 2.6, h: 0.35, fontSize: 12, bold: true, color: C.text, align: 'center' });
    s.addText(st.body,  { x: x + 0.18, y: 3.55, w: 2.6, h: 1.4, fontSize: 10, color: C.muted, align: 'center', lineSpacingMultiple: 1.45 });
    if (i < 3) s.addText('→', { x: x + 3.0, y: 3.5, w: 0.2, h: 0.3, fontSize: 16, color: C.accent, bold: true });
  });

  // footer strip
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 6.35, w: 13.33, h: 1.15, fill: { color: C.dark }, line: { color: C.dark } });
  s.addText(`All data stored locally at  ~/.bob/work-tracker/<name>.json  ·  Nothing sent externally  ·  v${VERSION}`, {
    x: 0.5, y: 6.55, w: 12.3, h: 0.28, fontSize: 10, color: '94A3B8', align: 'center',
  });
  s.addText('Questions? Open Bob and say "track my work" or check the README.md', {
    x: 0.5, y: 6.87, w: 12.3, h: 0.25, fontSize: 9.5, color: '475569', align: 'center',
  });
}

// ── Write file ───────────────────────────────────────────────────────────────
const outPath = path.join(__dirname, 'Work-Progress-Tracker-Training.pptx');
pptx.writeFile({ fileName: outPath }).then(() => {
  console.log(`✅  Written: ${outPath}`);
});
