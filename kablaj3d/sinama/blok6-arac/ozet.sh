# bash ozet.sh : koşu sonuçlarını tek satıra indirir (yalnız son tam.sh'tan yeni dosyalar)
cd "$(dirname "$0")"; for f in $(ls -tr n-*-*x*-*.txt); do [ $f -nt tam.sh ] || continue; echo "$f | $(grep -v 'bellek\|^çıkış\|^$' $f | tail -2 | tr '\n' ' ' | cut -c1-230)"; done
