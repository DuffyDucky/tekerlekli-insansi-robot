# bash kos.sh <ders#> <betik.cjs> "<arg>" : önce boş bellek 3 GB'ın üstüne çıkana kadar bekler, sonra tek başsız Edge
cd "<robot>/kablaj3d"; bash ../montaj3d/sinama/blok7-arac/bekle.sh || exit 1; export SURE=${SURE:-560000}; node sinama/blokA-arac/kos.cjs "sinama/blok6-aday/index.html#$1" "$2" "$3"
