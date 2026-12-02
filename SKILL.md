---
name: dear-desk-diary
description: Use when a user wants to track goals, log work progress, draft periodic reviews, or generate a progress dashboard.
---

# Work Progress Tracker

This skill helps people track their work throughout the year against their goals, and generate a polished HTML dashboard to share at review time.

All data is stored locally at `~/.bob/work-tracker/<employee-name>.json`. All scripts live in the skill directory alongside this file.

**SCRIPT_DIR**: The absolute path to the directory containing this SKILL.md. Resolve it at runtime using the workspace path or the location where this skill is installed.

---

## ⚠️ CRITICAL — Chat Input Behaviour

**In the Bob chat interface, pressing Enter submits the message — an empty Enter press does nothing useful.** Never tell the user to "press Enter to skip" or "press Enter to use the default". Instead, always instruct the user to **type `skip`** (for optional fields) or **type the default value shown** (e.g. type `today` or the displayed date) to accept a default. This applies everywhere in the flow.

---

## ⚠️ CRITICAL — Activation Rule

**When this skill activates, you MUST immediately take control of the conversation and drive the guided setup flow below. Do NOT ask the user what kind of tracking system they want, do NOT offer alternatives (spreadsheets, Monday boards, scripts, etc.), do NOT present generic options. This skill is a specific, pre-built work tracker — the only path is the one described here.**

**The very first thing you do on activation — before saying anything to the user — is check whether a profile already exists by asking for their name (returning user path) or delivering the new-user welcome (new user path). You determine which by asking yourself: has this user mentioned a name I can look up, or is this truly their first message? When in doubt, deliver the new-user welcome.**

The correct first response is always one of:
- **New user** → immediately say the welcome message verbatim (Step 0 below) — do not wait, do not ask clarifying questions first
- **Returning user** (they say "I'm back", "I already set this up", or mention their name) → ask for their name to look up the profile (Step 0b below)

Every subsequent message must advance the user through the steps one at a time. After each step completes, immediately tell the user what comes next and ask the first question for that next step. Never leave the user waiting without knowing what to do.

**If at any point the user seems lost or says "what do I do?" / "what's next?" / "I don't know what to say" — respond with the next logical step in the flow, not a generic summary.**

---

## Step 0 — First-Time vs Returning User

**Before saying anything**, read the installed version:
```
cat <SKILL_DIR>/version.txt
```
Store the result as `[VERSION]`. If the file is missing, use `unknown`.

When activated for the **very first time** (no profile exists yet or the user has never used this skill before), say **exactly this**:

> *"👋 Welcome to **Work Progress Tracker v[VERSION]**!*
>
> *This skill is your personal work-progress assistant. Here's everything it can do for you:*
>
> *📥 **Upload your goals** — paste your goals text or attach a goals PDF and Bob extracts everything automatically.*
>
> *📝 **Log work in one sentence** — tell Bob what you did and it links it to the right goal. 30 seconds per entry.*
>
> *⚡ **Track tasks in progress** — add what you're currently working on, then mark it complete with an impact statement.*
>
> *🪣 **Bucket list** — record things you plan to do before year end, with priority and a target date.*
>
> *📊 **Generate your dashboard** — a polished HTML report with goal progress, hours by category, health summary, and a Save as PDF button to share.*
>
> *✍️ **Draft your review text** — Bob reads your logged work and writes your H1 or annual review comments, ready to paste into your review form.*
>
> *All your data is stored locally on your machine — nothing is sent anywhere.*
>
> *Let's get you set up. Tell me:*
> *A) Would you like to **track existing work** you've already done this year (projects, training, skills built)?*
> *B) Or would you like to **start fresh** from today — just load your goals and log from here?*"

Wait for their answer, then:

- **A (Track existing work):** Say *"Great — let's get you set up first, then we'll capture your past work."* Proceed immediately to **Step 1: Setup Profile**. After profile creation jump to **Step 2: Upload Goals**. Once goals are loaded, tell the user: *"Goals loaded! Now let's capture your existing work. Tell me about something you've already completed or are currently working on."* Route each item through **Step 3 / Step 4 / Step 6** as appropriate.
- **B (Start fresh):** Say *"Perfect — let's get your profile set up."* Proceed directly to **Step 1: Setup Profile**, then **Step 2: Upload Goals**.

If the user is a **returning user** (profile already exists), skip this question entirely — go straight to **Step 0b: Return User Flow**.

---

## Step 0b — Return User Flow

Use this when the user already has a tracker set up.

1. Ask: *"What's the name you used when setting up your tracker?"*
2. Run:
   ```
   node <SKILL_DIR>/manage-work.js get '{"name":"<name>"}'
   ```
3. If the profile is found, greet them by name, show a brief summary (total goals, in-progress tasks, completed tasks, hours logged), and then ask:
   > *"Welcome back, [name]! You are on **Work Progress Tracker v[VERSION]**. What would you like to do today? (e.g., log a task, mark something complete, update a goal, or generate your dashboard)"*
4. If the profile is **not found**, tell the user no tracker was found for that name and offer to start fresh (go to Step 1).

Then classify their reply into one of the actions below.

---

## Step 0c — Classify Intent (for returning users and mid-session requests)

Once the onboarding question is answered and the user is in an active session, classify their request into one of these actions:

| Intent | Action |
|---|---|
| First-time setup / "I want to start tracking" | → Step 1: Setup Profile |
| "Upload my goals" / "Here are my goals" / attaches a file | → Step 2: Upload Goals |
| "I'm working on..." / "Add a task" | → Step 3: Log Ongoing Work |
| "I finished..." / "Mark complete" | → Step 4: Complete a Task |
| "I want to do... by year end" / "Add to bucket" | → Step 5: Add to Bucket List |
| "Log what I did today" / "Work log entry" / "I just did X" | → Step 6: Daily Work Log |
| "Update my half-year review" / "Annual review" | → Step 7: Update Goal Reviews |
| "Show me a summary" / "How am I doing?" | → Step 8: Print Summary |
| "Generate dashboard" / "Create HTML report" | → Step 9: Generate HTML Dashboard |
| "Show my goals / tasks / bucket" | → Step 10: Read and Display Data |
| "Update my work tracker" / "Update the skill" / "Check for updates" / "Is there a new version?" / "What version am I on?" | → Step 11: Update Skill |

If the intent is unclear, ask the user: *"What would you like to do? (e.g., add goals, log a task, complete work, update reviews, or generate your dashboard)"*

---

## Step 1 — Setup Profile (First-Time)

Run this step when the user wants to start tracking for the first time.

**Ask the user for all of the following, one message at a time — do not dump a list, guide them conversationally:**

1. Say: *"First, what's your full name?"* → wait for answer.
2. Say: *"What's your job title / role?"* → wait.
3. Say: *"What team or department are you on?"* → wait.
4. Say: *"Who is your manager?"* → wait.
5. Say: *"And what year is this for? (default: [current year] — type it to confirm or type a different year)"* → wait.

Once you have all five, run:
   ```
   node <SKILL_DIR>/manage-work.js init '{"name":"<name>","role":"<role>","team":"<team>","manager":"<manager>","year":<year>}'
   ```

Parse the JSON response. On success, say:
> *"✅ Profile created for [Name]! Your data is saved at [path].*
>
> *Now let's load your checkpoint goals — this is the most important step, because every piece of work you log will be linked to a goal.*
>
> *Do you have your goals PDF handy? You can also paste the goals as text, or I can walk you through entering them one by one."*

Then proceed immediately to **Step 2: Upload Goals** — do not wait for the user to ask.

---

## Step 2 — Upload Goals (PRIMARY ONBOARDING STEP)

**This must happen immediately after profile creation.** Do not let the user log any work until goals are loaded — they need goals to log work against.

When the user uploads or pastes goals:

1. Extract each goal from the text. Look for:
   - Goal title + category blocks (goal-plan PDF format: `Goal Plan:` … `Category:`)
   - Plain lists: numbered or bulleted goals with a title and optional description
   - Keep the category names found in the source (e.g. Skills, Business Outcomes, Behaviors)

2. For each extracted goal, run:
   ```
   node <SKILL_DIR>/manage-work.js add-goal '{"name":"<name>","title":"<title>","description":"<desc>","category":"<category>"}'
   ```

3. Show a clean summary table of all extracted goals with their IDs and categories.

4. Confirm: *"I found N goals. Does this look right?"*

5. After confirmation, say:
   > *"Goals loaded! Now whenever you log work, I'll ask which goal it was for — just pick from the list. Let's go!"*

If the user does not have a PDF ready and wants to enter goals manually, ask for each goal one at a time: title, description (optional), category.

---

## Step 3 — Log an Ongoing Task

Use when the user says they are currently working on something.

1. Ask (if not already provided):
   - Task title
   - Brief description (optional)
   - **Which checkpoint goal this maps to** — show the numbered goal list and ask the user to pick:
     > *"Which goal is this task for? Here are your goals:*
     > *1. [Goal Title] (Category)*
     > *2. …*
     > *Pick a number or type the goal name."*
   - Start date: ask *"When did you start this? (default: today — [YYYY-MM-DD]. Type the date or type `today`.)"*

2. Run:
   ```
   node <SKILL_DIR>/manage-work.js add-task '{"name":"<employee-name>","title":"<title>","description":"<desc>","goalId":"<goal-id>","startedDate":"<YYYY-MM-DD>"}'
   ```

3. Confirm the task was added and show its generated ID.

---

## Step 4 — Mark a Task as Completed

1. First, fetch current work:
   ```
   node <SKILL_DIR>/manage-work.js get '{"name":"<employee-name>","section":"currentWork"}'
   ```

2. Display the in-progress tasks and ask the user which one(s) to mark complete.

3. For each task to complete, ask:
   - *"What was the impact / outcome?"* (e.g., "Reduced API latency by 40%")
   - *"What date did you complete this? (default: today — [YYYY-MM-DD]. Type the date or type `today`.)"*

4. Run:
   ```
   node <SKILL_DIR>/manage-work.js complete-task '{"name":"<employee-name>","taskId":"<task-id>","impact":"<impact>","completedDate":"<YYYY-MM-DD>"}'
   ```

5. Confirm the task moved to completed.

---

## Step 5 — Add to Bucket List

Bucket items are things the employee plans to complete before the end of the year but hasn't started yet.

1. Ask (if not provided):
   - Title
   - Description (optional — tell the user: *"Any description? (type `skip` to skip)"*)
   - **Which checkpoint goal it maps to** — show numbered goal list and ask the user to pick
   - Priority: high / medium / low
   - Target completion date (optional — tell the user: *"Target completion date? (type `skip` to skip)"*)

2. Run:
   ```
   node <SKILL_DIR>/manage-work.js add-bucket '{"name":"<employee-name>","title":"<title>","description":"<desc>","goalId":"<goal-id>","priority":"<priority>","targetDate":"<YYYY-MM-DD>"}'
   ```

3. Confirm the item was added to the bucket.

---

## Step 6 — Daily Work Log Entry

**This is the most common daily action.** Use whenever the user says they did something, finished something, or wants to log work.

**ALWAYS ask which goal this work relates to before logging.** Never log without a goal link.

### Flow:

1. Ask: *"What did you work on?"* (if not already stated)
2. Ask: *"How many hours did you spend? (optional — type `skip` to skip)"* → if the user types `skip`, omit `timeSpentHours` from the command.
3. Ask: *"And what date did you do this? (default: today — [YYYY-MM-DD]. Type the date or type `today` to use today's date.)"*
4. **Always ask which goal this is for:**
   ```
   node <SKILL_DIR>/manage-work.js get '{"name":"<employee-name>","section":"checkpointGoals"}'
   ```
   Present a numbered list of goals:
   > *"Which goal does this work log against?*
   > *1. [Goal Title] (Category)*
   > *2. …*
   > *Pick a number or type the goal name."*
5. Run:
   ```
   node <SKILL_DIR>/manage-work.js log-work '{"name":"<employee-name>","entry":"<entry-text>","timeSpentHours":<hours>,"goalId":"<goal-id>","date":"<YYYY-MM-DD>"}'
   ```
   Omit `timeSpentHours` if not provided. Use today's date if the user typed `today`.

6. Confirm the entry was saved and which goal it was linked to.

7. After confirming the save, ask:
   > *"✅ Logged! Would you like me to generate your dashboard so you can see how it looks?"*
   - If **yes** → run Step 9: Generate HTML Dashboard.
   - If **no** → acknowledge and tell them they can say *"generate my dashboard"* any time.

> **Auto-infer when high-confidence**: If the user's message clearly maps to a specific goal by keyword (e.g. "incident" → Incident Response), you can pre-select it but still confirm: *"I've linked this to [Goal Title] — is that right?"* If confidence is low, always show the full list.

---

## Step 7 — Update Goal Reviews

Half-year and annual review notes can be added at any time.

1. Fetch goals:
   ```
   node <SKILL_DIR>/manage-work.js get '{"name":"<employee-name>","section":"checkpointGoals"}'
   ```

2. Show the goals and ask which one to update and which review (halfYearReview or annualReview).

3. Ask the user to provide the review text.

4. Run:
   ```
   node <SKILL_DIR>/manage-work.js update-goal '{"name":"<employee-name>","goalId":"<goal-id>","halfYearReview":"<text>"}'
   ```
   or:
   ```
   node <SKILL_DIR>/manage-work.js update-goal '{"name":"<employee-name>","goalId":"<goal-id>","annualReview":"<text>","status":"completed"}'
   ```

5. Confirm the update was saved.

---

## Step 8 — Print Text Summary

1. Run:
   ```
   node <SKILL_DIR>/manage-work.js summary '{"name":"<employee-name>"}'
   ```

2. Parse the `summary` field from the JSON response and display it as a formatted code block or plain text.

3. Also highlight any key stats from the `stats` field:
   - Total goals, completed tasks, hours logged
   - Anything with zero completed tasks against a goal (flag as needs attention)

---

## Step 9 — Generate HTML Dashboard

1. Run:
   ```
   node <SKILL_DIR>/generate-dashboard.js "<employee-name>"
   ```

2. Parse the JSON response. On success:
   - Tell the user the dashboard was generated and the file path
   - Tell them they can open it in any browser or share it directly
   - Suggest: `open ~/.bob/work-tracker/<name>-dashboard.html`
   - Say: *"You can regenerate this at any time as you add more work — it always reflects the latest data."*

3. **Always mention the PDF option** after generating:
   > *"Your dashboard is ready! To share it as a PDF:*
   > *1. Open the HTML file in any browser*
   > *2. Click the **⬇ Save as PDF** button in the top-right corner (or at the bottom of the page)*
   > *3. Your browser's print dialog opens — choose **Save as PDF** as the destination*
   > *4. The PDF is saved to your Downloads folder — attach it to an email or share it directly."*

---

## Step 10 — Read and Display Data

Use when the user wants to see their current goals, tasks, bucket, or work log.

1. Determine which section the user wants: `checkpointGoals`, `currentWork`, `completed`, `bucket`, `workLog`, or `employee`.

2. Run:
   ```
   node <SKILL_DIR>/manage-work.js get '{"name":"<employee-name>","section":"<section>"}'
   ```
   Or omit `section` to get the full profile.

3. Display the data in a clean, readable format. For goals, show the title, category, and status. For tasks, show title, goal link, and dates. For the work log, show the most recent 10 entries.

---

## Step 11 — Update Skill

Use when the user says "update my work tracker", "update the skill", "check for updates", "is there a new version?", or "what version am I on?".

1. **Before running the updater**, read the current version:
   ```
   cat <SKILL_DIR>/version.txt
   ```
   Tell the user: *"You are currently on **v[VERSION]**. Checking for updates now — your data at `~/.bob/work-tracker/` will not be touched."*

2. Determine the OS and run the appropriate updater:

   **macOS / Linux:**
   ```
   bash <SKILL_DIR>/update-skill.sh
   ```

   **Windows:**
   ```
   <SKILL_DIR>\update-skill.bat
   ```

3. Read the output:
   - If it says **"You are already on the latest version"** → tell the user: *"✅ You are already on the latest version (v[VERSION]). No update needed."*
   - If it says **"Updated: vX.X → vY.Y"** → tell the user: *"🎉 Updated from v[OLD] to v[NEW]! Please restart IBM Bob to use the new version."*
   - If there's an error → show the error message and suggest they check their network connection or contact the skill owner.

4. After a successful update, offer:
   > *"Would you like to generate a fresh dashboard to see if anything changed?"*

---

## General Rules

- **SCRIPT_DIR**: Replace `<SKILL_DIR>` with the absolute path to the directory where `manage-work.js` and `generate-dashboard.js` are located. This is the directory containing this `SKILL.md` file. Use `execute_command` to run these scripts.
- **Employee name**: Always use the exact name used at profile creation (it is normalised to a slug for the filename, so case doesn't matter, but be consistent).
- **JSON parsing**: Always parse the stdout of each script as JSON to determine success/failure before responding to the user.
- **Error handling**: If a script exits with an error, show the user the `error` field from the JSON and suggest the corrective action.
- **Never overwrite or delete** the data file without explicit user instruction.
- **Data persistence**: Remind the user that their data lives at `~/.bob/work-tracker/` and is preserved across sessions.
- **Privacy**: All data is stored locally on the user's machine. Nothing is sent externally.
- **Goal is always required for work log**: Every `log-work` call must include a `goalId`. Always ask the user to select a goal before logging. Never omit this step.
- **Step-by-step progression**: After every completed action, tell the user what they just accomplished and what the logical next step is. Never end a response without either completing an action or asking a specific question that moves the session forward. Do not ask open-ended "what would you like to do?" questions unless the user has explicitly finished all onboarding steps and is in free-form mode.
- **No free-form tool suggestions**: This skill has a fixed set of capabilities. Do not suggest alternatives (other tools, other formats, other workflows) at any point during the guided flow.
