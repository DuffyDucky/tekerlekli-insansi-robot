# ders 10, 11 bozmaları (372'den sonra) + temiz kopya
cd "$(dirname "$0")/../.."; node sinama/bozma.mjs 0-1 > sinama/blok8-arac/n-bozma.txt 2>&1; node sinama/bozma.mjs $1- >> sinama/blok8-arac/n-bozma.txt 2>&1; echo SON >> sinama/blok8-arac/n-bozma.txt
