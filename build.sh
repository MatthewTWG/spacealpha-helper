#!/bin/sh
# Joins the source modules into one userscript file.
set -eu
cd "$(dirname "$0")"
mkdir -p dist
out=dist/spacealpha-helper.user.js
modules="config util store game planner ranking systems fleets myplanets general scanning map table tabs panel-view panel main"
{
  cat src/header.js
  echo "(() => {"
  echo "'use strict';"
  for module in $modules; do
    echo
    echo "// ---- $module.js ----"
    cat "src/$module.js"
  done
  echo "})();"
} > "$out"
node --check "$out"
echo "Built $out"
