#!/bin/sh
# Baut die Seite und stellt sie auf GitHub Pages (Branch gh-pages).
set -e
cd "$(dirname "$0")"
npm run build
cd dist
touch .nojekyll
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -qm "Deploy $(date '+%Y-%m-%d %H:%M')"
git push -qf "$(git -C .. remote get-url origin)" gh-pages
rm -rf .git
echo "Online: https://autopilotclaw.github.io/pruefungen-lernen/"
