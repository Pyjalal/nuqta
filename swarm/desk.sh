#!/usr/bin/env bash
# usage: swarm/desk.sh <workbuddy|ilmu> <name>
# Runs a writer through the desktop-ai CLI in its own linked worktree (app/.wt/<name>), so isolated writer slots are used.
# The worktree sits under app/ so module resolution finds app/node_modules without an install or a junction.
app=$1; name=$2; root=/c/Users/Shahjalal/Documents/Islamic_learning; wt=$root/app/.wt/$name
cd "$root"; [ -d "$wt" ] || git worktree add --detach "$wt" HEAD >/dev/null 2>&1 || exit 4
cp swarm/PREAMBLE.md "$wt/swarm/PREAMBLE.md"
echo "running start=$(date +%H:%M:%S)" > swarm/status/$name
mode=(); [ "$app" = ilmu ] && mode=(--mode edit --effort high)
cd "$wt" || exit 4
{ echo "Project folder (work only here): $(cygpath -w "$wt"). It is a linked Git worktree; node_modules resolves from a parent folder, so npx tsc and node work inside app/."; cat swarm/PREAMBLE.md "$root/swarm/prompts/$name.md"; } | desktop-ai $app ask --json --stats --timeout 5400 "${mode[@]}" --worktree-write > "$root/swarm/logs/$name.log" 2>&1
echo "done exit=$? end=$(date +%H:%M:%S)" > "$root/swarm/status/$name"
