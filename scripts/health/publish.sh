#!/usr/bin/env bash
# Weekly manual flow: ingest one or more Health Auto Export JSON files,
# commit the updated data, and push (GitHub Pages redeploys on push).
#
#   npm run health:publish ~/Downloads/HealthAutoExport-*.json
#
# In the Health Auto Export app: Export tab → Format JSON → Aggregate "Day"
# → date range since the last export → select Weight, Body Fat Percentage,
# Resting Heart Rate, Steps, Active Energy, and enable Workouts → Export →
# AirDrop / save the file to this Mac. Re-exporting an overlapping range is
# safe; days are merged by date.
set -euo pipefail

cd "$(dirname "$0")/../.."

if [ "$#" -eq 0 ]; then
  echo "usage: npm run health:publish <export.json> [more.json ...]" >&2
  exit 1
fi

for f in "$@"; do
  echo "→ ingesting $f"
  node scripts/health/ingest-health-export.mjs "$f"
done

if git diff --quiet -- src/data/health; then
  echo "No new health data; nothing to publish."
  exit 0
fi

git add src/data/health
git commit -q -m "health: update data through $(date +%Y-%m-%d)"
git push -q
echo "✓ Pushed. GitHub Pages will redeploy in a minute or two."
