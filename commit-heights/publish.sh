#!/usr/bin/env bash
# Keep render updates off the profile branch and out of its contribution history.
set -euo pipefail
out=$(realpath "${1:-out}")
export GIT_INDEX_FILE="$RUNNER_TEMP/commit-heights-index"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
parent=()
if git ls-remote --exit-code --heads origin refs/heads/city >/dev/null; then
  git fetch --no-tags --depth=1 origin refs/heads/city
  git read-tree FETCH_HEAD
  parent=(-p FETCH_HEAD)
else
  git read-tree --empty
fi
for asset in "$out"/*.svg "$out"/*.png; do
  [ -f "$asset" ] || continue
  sha=$(git hash-object -w "$asset")
  git update-index --add --cacheinfo "100644,$sha,$(basename "$asset")"
done
tree=$(git write-tree)
sha=$(git commit-tree "$tree" "${parent[@]}" -m "Refresh New York skyline")
git push origin "$sha:refs/heads/city"
