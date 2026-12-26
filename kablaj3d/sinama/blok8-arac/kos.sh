# bash kos.sh <ders#> <betik.cjs> "<arg>" : 3 GB boş belleği bekler, blok 8 adayında tek başsız Edge
cd "<robot>/kablaj3d"; bash ../montaj3d/sinama/blok7-arac/bekle.sh || exit 1; export SURE=${SURE:-560000}; node sinama/blokA-arac/kos.cjs "sinama/blok8-aday/index.html#$1" "$2" "$3"
