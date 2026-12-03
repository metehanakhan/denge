#!/usr/bin/env bash
# Eski profil denetimi: değerler eski PLAN_BEDEN2 satırından (8d5d239, satır 83) okunur, betikte yazılı değil.
# 1) Sıralı dizi (ilk 5 değer, aralarında en çok 40 rakamsız karakter)
# 2) Herhangi iki değerin yan yana geçtiği satırlar (her iki sırada), beden tabloları ve görseller hariç
cd "$1" || exit 2
V=$(git show 8d5d239:docs/PLAN_BEDEN2.md | sed -n 83p | grep -oE '[0-9]+' | head -6)
DESEN=$(echo "$V" | head -5 | paste -sd'#' | sed 's/#/\\D{1,40}/g')
echo "== sıralı dizi =="
git grep -n -c -P "$DESEN" "${2:-HEAD}" -- . ':!js/beden-tablolari.js' ':!*.png' ':!*.webm' ':!*.mp4' || echo "(eşleşme yok)"
echo "== ikili =="
n=0
for a in $V; do for b in $V; do
  [ "$a" = "$b" ] && continue
  out=$(git grep -n -P "(?<!\d)(?<!\d[.,])$a(?!\d|[.,]\d)\D{1,40}(?<!\d)(?<!\d[.,])$b(?!\d|[.,]\d)" "${2:-HEAD}" -- . ':!js/beden-tablolari.js' ':!*.png' ':!*.webm' ':!*.mp4' ':!*.svg' ':!docs/ikon-onerileri/*' 2>/dev/null)
  if [ -n "$out" ]; then echo "$out" | cut -d: -f2,3; n=$((n+1)); fi
done; done
echo "ikili eşleşen çift sayısı: $n"
echo "== PLAN_BEDEN2 §5 (storyboard), tek değer =="
BOL=$(git show "${2:-HEAD}":docs/PLAN_BEDEN2.md | awk '/^## 5\./{f=1} /^## 6\./{f=0} f')
m=0
for a in $V; do
  c=$(echo "$BOL" | grep -cP "(?<!\d)(?<!\d[.,])$a(?!\d|[.,]\d)")
  [ "$c" -gt 0 ] && m=$((m+c))
done
echo "§5 içinde eski değer geçen satır: $m"
