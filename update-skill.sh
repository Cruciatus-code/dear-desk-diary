#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Work Progress Tracker — Self-Updater (macOS / Linux)
# Run this script to update the skill to the latest version from GitHub.
# Your data at ~/.bob/work-tracker/ is NEVER touched.
# ─────────────────────────────────────────────────────────────────────────────

set -e

REPO_ZIP="https://github.com/Cruciatus-code/dear-desk-diary/archive/refs/heads/main.zip"
SKILL_DIR="$HOME/.bob/skills/track-progress"
TMP_DIR="$(mktemp -d)"
ZIP_PATH="$TMP_DIR/dear-desk-diary-latest.zip"

echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║       Work Progress Tracker — Skill Updater             ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# ── Check current version ───────────────────────────────────────────────────
CURRENT="unknown"
if [ -f "$SKILL_DIR/version.txt" ]; then
  CURRENT=$(cat "$SKILL_DIR/version.txt" | tr -d '[:space:]')
fi
echo "  Current version : $CURRENT"

# ── Download latest ZIP ─────────────────────────────────────────────────────
echo "  Downloading latest version..."
if command -v curl &>/dev/null; then
  curl -fsSL "$REPO_ZIP" -o "$ZIP_PATH"
elif command -v wget &>/dev/null; then
  wget -q "$REPO_ZIP" -O "$ZIP_PATH"
else
  echo ""
  echo "  ✗ Error: Neither curl nor wget found. Cannot download update."
  echo "  Install curl and try again."
  exit 1
fi

# ── Extract ─────────────────────────────────────────────────────────────────
echo "  Extracting..."
unzip -q "$ZIP_PATH" -d "$TMP_DIR"
EXTRACTED=$(find "$TMP_DIR" -maxdepth 1 -mindepth 1 -type d | head -1)

# ── Check new version ───────────────────────────────────────────────────────
NEW_VERSION="unknown"
if [ -f "$EXTRACTED/version.txt" ]; then
  NEW_VERSION=$(cat "$EXTRACTED/version.txt" | tr -d '[:space:]')
fi
echo "  Latest version  : $NEW_VERSION"

if [ "$CURRENT" = "$NEW_VERSION" ]; then
  echo ""
  echo "  ✓ You are already on the latest version ($CURRENT). Nothing to do."
  echo ""
  rm -rf "$TMP_DIR"
  exit 0
fi

# ── Copy skill files (preserve user data) ───────────────────────────────────
echo "  Installing update..."
mkdir -p "$SKILL_DIR"

# Copy all skill files EXCEPT user data directories
rsync -a --exclude='.git' "$EXTRACTED/" "$SKILL_DIR/" 2>/dev/null || \
  cp -R "$EXTRACTED/." "$SKILL_DIR/"

# ── Regenerate the /track-progress slash command ────────────────────────────
# The command file is self-contained (embeds full SKILL.md instructions) so
# /track-progress works even when the skill directory is not found by Bob.
COMMANDS_DIR="$HOME/.bob/commands"
mkdir -p "$COMMANDS_DIR"
if [ -f "$SKILL_DIR/SKILL.md" ]; then
  {
    printf -- '---\n'
    printf 'description: Work Progress Tracker — track work goals, log tasks, generate dashboard\n'
    printf -- '---\n\n'
    awk 'BEGIN{fm=0} /^---$/{fm++; next} fm>=2{print}' "$SKILL_DIR/SKILL.md"
  } > "$COMMANDS_DIR/track-progress.md"
  echo "  Refreshed ~/.bob/commands/track-progress.md"
fi

# ── Patch version in work-tracker.html ──────────────────────────────────────
HTML="$SKILL_DIR/work-tracker.html"
if [ -f "$HTML" ]; then
  if sed --version 2>&1 | grep -q GNU; then
    # GNU sed (Linux)
    sed -i "s/window\.TRACKER_VERSION = '[^']*'/window.TRACKER_VERSION = '$NEW_VERSION'/" "$HTML"
  else
    # BSD sed (macOS) — requires backup extension
    sed -i '' "s/window\.TRACKER_VERSION = '[^']*'/window.TRACKER_VERSION = '$NEW_VERSION'/" "$HTML"
  fi
  echo "  Patched work-tracker.html → TRACKER_VERSION = '$NEW_VERSION'"
fi

# ── Cleanup ─────────────────────────────────────────────────────────────────
rm -rf "$TMP_DIR"

echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║   ✓ Updated: v$CURRENT → v$NEW_VERSION                       ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
echo "  Your data at ~/.bob/work-tracker/ is untouched."
echo "  Restart IBM Bob to use the new version."
echo ""
