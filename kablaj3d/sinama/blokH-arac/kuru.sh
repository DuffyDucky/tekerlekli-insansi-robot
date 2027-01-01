#!/bin/sh
# Ders 17 tarayıcısız denemesi, aynı hatalar sayılarak:  sh sinama/blokH-arac/kuru.sh [adım…]
cd "$(git rev-parse --show-toplevel)/kablaj3d" || exit 1
node sinama/blokF-arac/kuru.mjs ilk-enerji "$@" > "$TMP/kuru17.txt" 2>&1; grep -a HATA "$TMP/kuru17.txt" | sed 's/^ *[^:]*: //' | sort | uniq -c | sort -rn | cut -c1-420 | head -12; echo ---; grep -av HATA "$TMP/kuru17.txt" | cut -c1-240 | head -${N:-60}
