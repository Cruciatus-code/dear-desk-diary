<!-- Version: 3.0 -->
<div align="center">

<img src="assets/dashboard_preview.png" alt="Work Progress Tracker Dashboard" width="100%" />

# Work Progress Tracker — Bob Skill

*Journal your work, auto-generate your review. Because you did the work — now prove it.*

[![Built with IBM Bob](https://img.shields.io/badge/Built%20with-IBM%20Bob-054ADA?style=flat-square&logo=ibm&logoColor=white)](https://ibm.biz/bob-docs)
[![Node.js](https://img.shields.io/badge/Node.js-required-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Platform](https://img.shields.io/badge/Platform-macOS%20%7C%20Windows-lightgrey?style=flat-square)]()
[![Data](https://img.shields.io/badge/Data-Local%20only-success?style=flat-square)]()

A general-purpose [IBM Bob](https://ibm.biz/bob-docs) skill that turns your daily work into review-ready evidence. Load your goals once, log what you did in one sentence, and let Bob draft your review and generate a polished dashboard whenever you need one.

</div>

---

## Table of Contents

- [What This Skill Can Do](#what-this-skill-can-do)
- [Two Ways to Use This Skill](#two-ways-to-use-this-skill)
- [Before You Start — Have Your Goals Ready](#before-you-start--have-your-goals-ready)
- [Installation](#installation--no-git-or-terminal-required)
- [Step-by-Step Walkthrough](#step-by-step-walkthrough)
- [Updating the Skill](#updating-the-skill)
- [File Structure](#file-structure)
- [Schema Migration](#schema-migration--upgrading-is-safe)
- [Data Schema](#data-schema)
- [Scripts Reference](#scripts-reference)
- [Privacy](#privacy)
- [Version History](#version-history)
- [FAQ](#faq)

---

## What This Skill Can Do

| Capability | Description |
|---|---|
| 📥 **Upload your goals** | Attach a goals PDF or paste goals text — Bob extracts every goal with its category automatically |
| 📝 **Log work in one sentence** | Tell Bob what you did and it links it to the right goal. 30 seconds per entry |
| ⚡ **Track tasks in progress** | Add what you're currently working on, mark it complete with an impact statement |
| 🪣 **Bucket list** | Record things you plan to do before year end, with priority and target date |
| 📊 **Generate your dashboard** | Polished HTML report with goal progress, hours by category, Health summary, and **Save as PDF** |
| ✍️ **Draft your review text** | Bob reads your logged work and writes your H1 or annual review comments, ready to paste into your review form |
| 🔄 **Works across sessions** | All data is stored locally at `~/.bob/work-tracker/` and persists across every Bob session |

---

## Two Ways to Use This Skill

This skill has two interfaces. Both read and write the same local data file — use whichever fits your moment.

---

### 🤖 Way 1 — Bob Chat (conversational, guided)

Talk to Bob naturally. On first use, Bob delivers a full welcome message explaining all capabilities, then guides you step by step.

| Say this… | Bob does this… |
|---|---|
| *"I want to start tracking my work"* | Welcomes you, shows all capabilities, asks A or B to begin setup |
| *"Upload my goals"* / paste goals text / attach PDF | Extracts and saves all your checkpoint goals with categories |
| *"I just finished X"* / *"Log that I did X"* | Asks which goal it maps to (numbered list), saves with date + hours |
| *"I'm working on X"* | Records X as an in-progress task linked to a goal |
| *"I finished X — impact was Y"* | Moves task to Completed with impact statement |
| *"I plan to do X by December"* | Adds X to your bucket list with priority |
| *"Generate my dashboard"* | Builds and saves your HTML dashboard, asks if you want it open |
| *"Draft my H1 review"* | Writes review text per goal from your work log |
| *"How am I doing?"* | Prints a summary of goals, tasks, and hours |
| *"Show my goals"* | Lists all checkpoint goals and their status |

> **After every log entry**, Bob asks: *"Would you like me to generate your dashboard so you can see how it looks?"* — say yes to see it immediately.

**Bob always asks which goal a log entry is for** — you pick from a numbered list. This keeps every entry linked and your dashboard accurate.

---

### 🌐 Way 2 — HTML Widget (standalone, no Bob needed)

A self-contained browser form for quick daily logging — works offline, no Bob session required.

**File:** [`work-tracker.html`](./work-tracker.html) — open in any browser.

The widget opens with a **welcome screen** that explains all capabilities and guides you to get started. It includes a tip pointing users to Bob Chat for the full guided experience.

| Feature | Description |
|---|---|
| **Welcome screen** | Full capability list + "Start Fresh" or "Load Existing JSON" options |
| **Log work** | Select a goal, enter what you did, add hours — one click to save |
| **View log** | See your recent work log entries inline |
| **Goals management** | Upload a PDF or enter goals manually |
| **Bucket list** | Add and manage planned items |
| **Generate dashboard** | Build the HTML dashboard directly from the widget |
| **Works offline** | Reads and writes `~/.bob/work-tracker/<name>.json` directly |

> After logging via the widget, say *"generate my dashboard"* in Bob Chat to refresh it, or use the Generate section inside the widget.

---

## Before You Start — Have Your Goals Ready

> **You need your goals before you can use this skill.** Bob links every piece of work you log to one of your goals — goals come first.

Goals can come from anywhere — your company's performance system, a personal development plan, or a list you write yourself:

1. **PDF export** — if your goals tool lets you export or print to PDF, save the file somewhere easy to find (for example, your Desktop) and attach it in Bob.
2. **Pasted text** — copy your goals and paste them straight into Bob. It works just as well as a PDF.
3. **Manual entry** — Bob can walk you through entering each goal's title, description, and category one at a time.

---

## Installation — no Git or terminal required

### Before you start

- [IBM Bob](https://ibm.biz/bob-docs) must be installed and configured.
- Node.js must be installed. If the installer reports Node.js is missing, install it from [nodejs.org](https://nodejs.org).

### 1. Download this skill

1. Click [Download the ZIP file](https://github.com/Cruciatus-code/dear-desk-diary/archive/refs/heads/main.zip).
2. Double-click the downloaded ZIP file to unzip it.

### 2. Install it

#### macOS

1. Open the unzipped folder in Finder.
2. Double-click [`Install Track Progress.command`](./Install%20Track%20Progress.command).
3. If macOS asks for confirmation, select **Open**. A Terminal window opens and runs the installer automatically.

> **macOS security notice:** If Finder says the file cannot be opened, Control-click `Install Track Progress.command`, select **Open**, then select **Open** again.

#### Windows

1. Open the unzipped folder in File Explorer.
2. Double-click [`Install Track Progress.bat`](./Install%20Track%20Progress.bat).
3. If Windows shows a security prompt, select **More info**, then **Run anyway**. A command window runs the installer automatically.

The installer makes the skill available in every Bob workspace. Run it again any time you download a newer version — it replaces the skill files while **keeping all your existing data**.

### 3. What the installer prints after finishing

```
✅ Work Progress Tracker v3.0 installed successfully!

┌─────────────────────────────────────────────────────────┐
│  NOW: Open IBM Bob and type:                            │
│                                                         │
│  /track-progress                                        │
│                                                         │
│  Bob will guide you through everything from there.      │
└─────────────────────────────────────────────────────────┘
```

The installer also creates a global slash command so `/track-progress` works in every Bob workspace — no need to type a long sentence.

---

## What to do in Bob Chat

The installer registers `/track-progress` as a global slash command. Type it in any Bob conversation to start or continue tracking.

| What you want to do | Type in Bob |
|---|---|
| **Start / return to tracker** | `/track-progress` |
| Log work you just completed | `I just finished [what you did], [N] hours` |
| Add a task you're working on | `I'm working on [task name]` |
| Mark a task as done | `Mark [task name] as complete` |
| Add something to your bucket list | `I plan to [do X] by [date]` |
| See your goals and progress | `Show my goals` |
| Generate your HTML dashboard | `Generate my dashboard` |
| Draft your H1 or annual review | `Draft my H1 review` |
| Check for / install updates | `Check for updates` or `What version am I on?` |

Bob always asks which goal your work maps to before saving — just pick a number from the list it shows.

---

## Step-by-Step Walkthrough

### Step 0 — Before you open Bob

Make sure you have:
- [ ] The skill installed (done above)
- [ ] Your goals ready (a PDF, or copied as text)

---

### Step 1 — First-Time Setup

Open Bob and say:

> *"I want to start tracking my work"*

Bob immediately delivers a **welcome message listing all capabilities**, then asks one question:

> *"A) Would you like to track existing work you've already done this year (projects, training, skills built)?*
> *B) Or would you like to start fresh from today — just load your goals and log from here?"*

- **Option A** — Bob sets up your profile, loads your goals, then asks about past work to log retroactively.
- **Option B** — Bob sets up your profile and moves straight to loading goals.

Bob then asks for your **full name, role, team, manager, and year** — one question at a time — and creates your local data file at `~/.bob/work-tracker/<name>.json`.

---

### Step 2 — Upload Your Goals (required before logging)

When Bob asks for your goals, either **attach the PDF file** directly in the Bob chat window, or paste your goals as text.

Bob extracts goals from:
- **Goal-plan PDFs** — attach the file; Bob reads `Goal Plan:` and `Category:` blocks automatically
- **Pasted text** — paste a numbered or bulleted list, one goal per line
- **Manual entry** — Bob asks for each goal's title, description, and category one at a time

After extraction, Bob shows a summary table and asks you to confirm. Once confirmed, every subsequent log entry will ask you to pick which goal it belongs to.

> **You must upload goals before you can log work.** The goal picker only appears after goals exist.

---

### Step 3 — Log Your Work (the primary daily action)

**Via Bob Chat:**

> *"I just finished the onboarding workshop, 2 hours"*
> *"Log that I worked on the incident postmortem"*
> *"Completed the cloud certification prep module today, about 1.5 hours"*

Bob always asks which goal this work logs against, then confirms the save and offers to generate your dashboard.

**Via HTML widget (`work-tracker.html`):**

1. Open [`work-tracker.html`](./work-tracker.html) in any browser.
2. Complete the welcome screen (Start Fresh or Load JSON).
3. Pick a goal from the dropdown, enter what you did, add hours.
4. Click **Log** — saved instantly to your JSON file.

---

### Step 4 — Mark Tasks as Completed

> *"I finished the CI/CD pipeline setup — it cut deploy time from 2 hours to 15 minutes"*

Bob shows your in-progress task list, you pick the one to close, add an impact statement, and it moves to **Completed** with the date recorded.

---

### Step 5 — Add to Bucket List

> *"I plan to migrate the legacy DB queries to ORM by December"*

Bob records it as a planned bucket item — linked to a goal, with priority and an optional target date.

---

### Step 6 — Update Half-Year or Annual Reviews

> *"Update my H1 review for goal 2 — delivered 3 of 4 planned sessions with 40+ attendees"*

Bob fetches your goals, you pick one, and your review text is saved against it. Build up the exact text you will paste into your review form at review time.

---

### Step 7 — Generate Your Dashboard

**Via Bob Chat:**
> *"Generate my dashboard"*

**Via terminal (if needed):**
```bash
node generate-dashboard.js "Your Name"
```

Bob writes a self-contained HTML file to `~/.bob/work-tracker/<name>-dashboard.html`. Open it in any browser or send it to a colleague as an attachment.

> **💾 Save as PDF:** Open the dashboard in your browser and click the **⬇ Save as PDF** button in the top-right corner. A PDF is saved to your Downloads folder — attach it to your review submission or email it to your manager.

**Dashboard sections:**

| Section | What it shows |
|---|---|
| **Top bar** | Overview · Insights · Health · Work Board · Goals · Bucket · generated date · **⬇ Save as PDF** |
| **Hero card** | Name, role · team · manager subtitle, year, log count, hours, goal counts |
| **Stat cards** | Checkpoint Goals · Completed · In Progress · Work Entries · Hours Logged |
| **Work Insights** | Hours per category with progress bars, active/needs-work badges, goal distribution donut |
| **Health** | Goals on Track / Tasks Completed / Hours This Year cards + needs-attention list |
| **Goals** | Per-goal progress bar, hours logged, coloured left-border when active, **JUST LOGGED ✨** callout on latest entry, ⚠ prompt on goals with no work yet |
| **Work Board** | In-progress tasks · Completed work with impact statements |
| **Bucket List** | Planned items with priority badges and target dates |
| **Recent Work Log** | Last 8 entries with goal link, date, hours · **FIRST ENTRY ✨** badge |

---

### Step 8 — Draft Your Review

> *"Draft my H1 review"*

Bob reads your work log and completed tasks, then writes review comments for each goal in a review-ready format. Copy each draft directly into the matching goal field.

---

## File Structure

```
dear-desk-diary/
├── SKILL.md                          ← Bob skill instructions (auto-activated by Bob)
├── manage-work.js                    ← Data manager script (all CRUD operations + schema migration)
├── generate-dashboard.js             ← HTML dashboard generator
├── work-tracker.html                 ← Standalone browser widget (welcome screen + logging + dashboard)
├── data-schema.json                  ← Reference schema for the JSON data file
├── sample-dashboard.html             ← Static reference dashboard (design source of truth)
├── Install Track Progress.command    ← Double-click installer for macOS (prints 5-step guide)
├── Install Track Progress.bat        ← Double-click installer for Windows (prints 5-step guide)
├── build-pptx.js                     ← Generates the presentation deck
├── Work-Progress-Tracker.pptx        ← Presentation deck
├── sample-data.json                  ← Fictional sample profile
├── assets/
│   └── dashboard_preview.png         ← Dashboard screenshot (README hero image, sample data)
└── README.md                         ← This file
```

**Data is stored at:** `~/.bob/work-tracker/<your-name>.json`
**Dashboards are saved at:** `~/.bob/work-tracker/<your-name>-dashboard.html`

---

## Schema Migration — upgrading is safe

When you install a newer version of the skill, `manage-work.js` automatically migrates your existing data file on first use — adding any new fields with safe defaults, without touching your goals, log entries, or review text. You never need to manually edit your JSON.

---

## Data Schema

Your data is stored as a structured JSON file at `~/.bob/work-tracker/<name>.json`. See [`data-schema.json`](./data-schema.json) for the full reference.

```json
{
  "version": "1.1",
  "employee": { "name": "", "role": "", "team": "", "manager": "", "year": 2026 },
  "checkpointGoals": [
    {
      "id": "goal-xxxx",
      "title": "",
      "description": "",
      "category": "",
      "halfYearReview": "",
      "annualReview": "",
      "status": "in-progress"
    }
  ],
  "currentWork": [],
  "completed": [],
  "bucket": [],
  "workLog": [
    {
      "date": "YYYY-MM-DD",
      "goalId": "goal-xxxx",
      "taskId": null,
      "entry": "",
      "timeSpentHours": 2
    }
  ]
}
```

> Every `workLog` entry is linked to a `goalId` so the dashboard can break down hours by category accurately.

---

## Scripts Reference

Both scripts are called by Bob automatically. You can also run them from the terminal if needed.

### `manage-work.js`

```bash
node manage-work.js <command> '<json-options>'
```

| Command | Required | Optional | Description |
|---|---|---|---|
| `init` | `name`, `role`, `team`, `manager`, `year` | — | Create a new profile |
| `get` | `name` | `section` | Read full profile or a section |
| `add-goal` | `name`, `title` | `description`, `category` | Add a checkpoint goal |
| `update-goal` | `name`, `goalId` | `title`, `description`, `category`, `halfYearReview`, `annualReview`, `status` | Update a goal field |
| `add-task` | `name`, `title` | `description`, `goalId`, `startedDate` | Add to currentWork |
| `complete-task` | `name`, `taskId` | `impact`, `completedDate` | Move task to completed |
| `add-bucket` | `name`, `title` | `description`, `goalId`, `priority`, `targetDate` | Add to bucket list |
| `log-work` | `name`, `entry` | **`goalId`** *(required)*, `timeSpentHours`, `taskId`, `date` | Add work log entry |
| `quick-log` | `name`, `entry` | same as `log-work` | Alias for `log-work` |
| `summary` | `name` | — | Print text summary with stats |

All commands return JSON on stdout: `{ "success": true, ... }` or `{ "success": false, "error": "..." }`.

### `generate-dashboard.js`

```bash
node generate-dashboard.js "<employee-name>" [output-path]
```

Reads `~/.bob/work-tracker/<name>.json` and writes a self-contained HTML dashboard.
If `output-path` is omitted, writes to `~/.bob/work-tracker/<name>-dashboard.html`.

---

## Privacy

All data is stored **locally on your machine** at `~/.bob/work-tracker/`. Nothing is sent to any external service. The HTML dashboard is also a local file — share it however you choose.

---

## FAQ

<details>
<summary><strong>Do I need to know how to code to use this?</strong></summary>

No. The installer is a double-click file. After that, everything happens through Bob Chat in plain English. The terminal commands in the docs are optional — Bob runs them for you automatically.

</details>

<details>
<summary><strong>What if I don't have my goals PDF? Can I still use this?</strong></summary>

Yes. You can type or paste your goals directly into Bob Chat. Bob will extract them line by line. The PDF is the fastest path, but it's not required.

</details>

<details>
<summary><strong>Is my data sent anywhere?</strong></summary>

No. All data is stored locally at `~/.bob/work-tracker/` on your machine. Nothing is uploaded to any server or external service. The generated HTML dashboard is also a local file.

</details>

<details>
<summary><strong>Will upgrading the skill delete my existing work log?</strong></summary>

No. The installer preserves your data file and the schema migration in `manage-work.js` upgrades it safely — adding new fields with defaults while keeping all your existing goals, log entries, and review text untouched.

</details>

<details>
<summary><strong>Can I use the HTML widget without IBM Bob installed?</strong></summary>

Yes, partially. `work-tracker.html` opens in any browser and lets you log work, manage goals, and view your log. However, generating the dashboard from the widget calls `generate-dashboard.js`, which requires Node.js. For the full experience including AI-guided logging and review drafting, IBM Bob is required.

</details>

<details>
<summary><strong>How do I share my dashboard with someone else?</strong></summary>

Open the dashboard in any browser and click **⬇ Save as PDF** in the top-right corner. A PDF is saved to your Downloads folder — attach it to an email or your review submission.

</details>

<details>
<summary><strong>Can I track work for multiple people or roles?</strong></summary>

Each person gets their own data file at `~/.bob/work-tracker/<name>.json`. If you have multiple roles or profiles, use a different name for each. All profiles are independent.

</details>

---

## Version History

| Version | What changed |
|---|---|
| **v3.0** | ✨ Update mechanism — `update-skill.sh` / `update-skill.bat` for Bob Chat self-update; version banner in HTML widget; `version.txt` added |
| **v2.0** | 📦 ZIP installer — replaced git clone with double-click installer for macOS & Windows; no Git required |
| **v1.0** | 🌱 Initial release — git clone install method, core skill, dashboard generator, HTML widget |

---

## Updating the Skill

### 🤖 Via Bob Chat

Say any of these in Bob Chat:

> *"Update my work tracker"*
> *"Check for updates"*
> *"Is there a new version?"*

Bob will run the updater script, show you what version was installed, and confirm your data is untouched. Restart IBM Bob after an update.

### 🌐 Via HTML Widget (`work-tracker.html`)

Every time you open `work-tracker.html`, it silently checks for a newer version in the background. If one is available, a **blue banner** appears at the top of the page:

```
✨ Work Progress Tracker v3.1 is available (you have v3.0).  ⬇ Download latest   ✕
```

Click **⬇ Download latest** to download the ZIP, then re-run the installer to upgrade.

> **Note:** The version check requires a network connection to GitHub. If CORS blocks it or you're offline, the banner simply doesn't appear — nothing breaks.

### 🖥 Via Terminal (manual)

**macOS / Linux:**
```bash
bash ~/.bob/skills/track-progress/update-skill.sh
```

**Windows:**
```
%USERPROFILE%\.bob\skills\track-progress\update-skill.bat
```

Your data at `~/.bob/work-tracker/` is **never touched** during an update.

---

## Sharing

Share the repository link and ask others to follow the **Installation** steps above. Each person's data is stored independently in their own `~/.bob/work-tracker/` directory.

---

*Made with IBM Bob*
