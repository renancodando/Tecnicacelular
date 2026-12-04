#!/bin/bash
# RNCWEB — renderiza cada versão trocando a raiz
cd "$(dirname "$0")/.."
for v in "$@"; do
  cp versions/$v.html index.html
  t0=$(date +%s)
  npx hyperframes render --fps 60 -q delivery -o ../videos/rncweb-$v.mp4 --quiet
  echo "$v: código $? em $(( $(date +%s) - t0 ))s"
done
cp versions/principal.html index.html
