#!/bin/sh
# Copies every Bracket skill from this repo into Claude Code on the Mac (~/.claude/skills)
# and retires the old QA skills so Claude Code can't pick them. Run from the repo root.
set -e
DEST="$HOME/.claude/skills"; OLD="$HOME/.claude/skills-retired"
mkdir -p "$DEST" "$OLD"
for d in pm/skills/*/; do n=$(basename "$d"); rm -rf "$DEST/$n"; cp -R "$d" "$DEST/$n"; echo "updated $n"; done
rm -rf "$DEST/bracket-qa-all"; cp -R qa/bracket-qa-all-skill "$DEST/bracket-qa-all"; echo "updated bracket-qa-all"
for n in bracket-qa websiteqa launch-check; do
  if [ -d "$DEST/$n" ]; then rm -rf "$OLD/$n"; mv "$DEST/$n" "$OLD/$n"; echo "retired $n"; fi
done
echo "Done. Close Claude Code and open a new session."
