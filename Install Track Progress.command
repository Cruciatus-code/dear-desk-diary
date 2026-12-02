#!/bin/bash
# Double-click this file in Finder to install the skill for the current macOS user.

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
INSTALL_DIR="$HOME/.bob/skills/track-progress"

printf '\nInstalling Work Progress Tracker for IBM Bob…\n\n'

if [ ! -f "$SCRIPT_DIR/SKILL.md" ]; then
  printf 'ERROR: Installation files are incomplete. Keep this file in the downloaded Track-Progress-Skill folder.\n'
  read -n 1 -s -r -p 'Press any key to close…'
  exit 1
fi

mkdir -p "$INSTALL_DIR"

# Copy skill files — avoids rsync being blocked by macOS Gatekeeper
# when the script is run from a quarantined Downloads folder.
# NOTE: set -e is intentionally NOT used here so that a single failed cp
# does not abort the entire install and leave the skill directory incomplete.
SKIP_PATTERN='\.git|\.DS_Store|\.pptx$|Install Track Progress|\.bob|dashboard\.html$|node_modules|package-lock\.json|package\.json|build-pptx\.js|RECORDING-SCRIPT'
COPY_ERRORS=0
for f in "$SCRIPT_DIR"/*; do
  base="$(basename "$f")"
  if echo "$base" | grep -qE "$SKIP_PATTERN"; then
    continue
  fi
  if [ -d "$f" ]; then
    cp -R "$f" "$INSTALL_DIR/$base" || { printf '  ⚠️  Could not copy folder: %s\n' "$base"; COPY_ERRORS=$((COPY_ERRORS + 1)); }
  else
    cp "$f" "$INSTALL_DIR/$base" || { printf '  ⚠️  Could not copy file: %s\n' "$base"; COPY_ERRORS=$((COPY_ERRORS + 1)); }
  fi
done

# Verify the critical file landed — if not, the skill will fail to activate.
if [ ! -f "$INSTALL_DIR/SKILL.md" ]; then
  printf '\nERROR: SKILL.md was not copied to %s\n' "$INSTALL_DIR"
  printf 'This usually means macOS Gatekeeper is blocking the script.\n'
  printf 'Try right-clicking the .command file and choosing Open.\n'
  read -n 1 -s -r -p 'Press any key to close…'
  exit 1
fi

# ── Install /track-progress slash command ───────────────────────────────────
# The command file is self-contained: it embeds the full skill instructions
# so that /track-progress works even when the skill directory cannot be loaded.
COMMANDS_DIR="$HOME/.bob/commands"
mkdir -p "$COMMANDS_DIR"

# Write the self-contained command file by copying SKILL.md content directly,
# stripping the YAML front-matter block (lines between the two "---" delimiters)
# and replacing the skill name/description header with a command description.
{
  printf -- '---\n'
  printf 'description: Work Progress Tracker — track work goals, log tasks, generate dashboard\n'
  printf -- '---\n\n'
  # Emit everything after the closing front-matter delimiter of SKILL.md
  awk 'BEGIN{fm=0} /^---$/{fm++; next} fm>=2{print}' "$INSTALL_DIR/SKILL.md"
} > "$COMMANDS_DIR/track-progress.md"

VERSION="$(cat "$INSTALL_DIR/version.txt" 2>/dev/null || printf '?')"
printf '✅ Work Progress Tracker v%s installed successfully!\n\n' "$VERSION"
if [ "$COPY_ERRORS" -gt 0 ]; then
  printf '⚠️  %d file(s) could not be copied — the skill may be partially installed.\n\n' "$COPY_ERRORS"
fi
printf '┌─────────────────────────────────────────────────────────┐\n'
printf '│  NOW: Open IBM Bob and type:                            │\n'
printf '│                                                         │\n'
printf '│  track my work                                          │\n'
printf '│                                                         │\n'
printf '│  (or type /track-progress if using the slash command)   │\n'
printf '│                                                         │\n'
printf '│  Bob will guide you through everything from there.      │\n'
printf '└─────────────────────────────────────────────────────────┘\n\n'

if ! command -v node >/dev/null 2>&1; then
  printf '⚠️  Node.js was not found on your system.\n'
  printf '   Ask your IT team to install Node.js before using this skill.\n\n'
fi

read -n 1 -s -r -p 'Press any key to close…'
printf '\n'