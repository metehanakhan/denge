#!/usr/bin/env bash
# Eski (gerçek) beden profili denetimi. Değerler betikte yazılı değil: yerel eski commit'teki PLAN_BEDEN2 satırından okunur
# (8d5d239, satır 83). 5 Aralık'taki geçmiş temizliğinden sonra bu commit depoda YOK; değerler yalnız repo dışındaki
# yedekte (denge-yedek-gecmis-oncesi.bundle). Denetim için yedeği açıp yolunu ESKI_DEPO ile ver:
#   git clone -q ../denge-yedek-gecmis-oncesi.bundle ../denge-eski && ESKI_DEPO=../denge-eski bash tools/beden-gizlilik-denetimi.sh
# Değerler okunamazsa denetim sessizce geçmez, hata verir (çıkış 2). Açılan kopyayı işin sonunda sil.
#   bash tools/beden-gizlilik-denetimi.sh [depo=.] [ref=HEAD]   → çıkış 0 temiz, 1 eşleşme var, 2 denetlenemedi
# Denetlenen: 1) ilk 5 değerin sıralı dizisi; 2) herhangi iki değerin en çok 40 karakter arayla aynı satırda geçmesi;
# 3) PLAN_BEDEN2 §5 (storyboard) içinde tek değer. "124", "124.0" ve "124,0" eşleşir; "124,5" eşleşmez.
# İzinli (çapraz incelemede bağımsız doğrulandı, profille ilgisiz): demo ölçü serisi, 3B manken doğrulama tablosu, SVG koordinatları.
cd "${1:-.}" || exit 2
REF="${2:-HEAD}"
V=$(git ${ESKI_DEPO:+-C "$ESKI_DEPO"} show 8d5d239:docs/PLAN_BEDEN2.md 2>/dev/null | sed -n 83p | grep -oE '[0-9]+' | head -6)
if [ "$(echo "$V" | grep -c .)" -lt 5 ]; then
  echo "DENETLENEMEDİ: eski değerler okunamadı. Yedeği açıp ESKI_DEPO ile ver (betiğin başındaki açıklama)." >&2
  exit 2
fi
SAYI() { echo "(?<!\\d)(?<!\\d[.,])$1(?![0-9]|[.,][1-9])"; }
HARIC=(':!js/beden-tablolari.js' ':!*.png' ':!*.webm' ':!*.mp4' ':!*.svg' ':!docs/ikon-onerileri/*' ':!tools/beden-gizlilik-denetimi.sh')
IZIN='^[^:]+:(js/demo\.js|docs/tasarim/vucut3d/dogrulama\.md|docs/anlatim/prototip\.html):'
sorun=0

echo "== sıralı dizi =="
ARA='\D{1,40}'
DESEN=""; for a in $(echo "$V" | head -5); do DESEN="${DESEN:+$DESEN$ARA}$(SAYI "$a")"; done
out=$(git grep -n -P "$DESEN" "$REF" -- . "${HARIC[@]}" 2>/dev/null | grep -vP "$IZIN")
if [ -n "$out" ]; then echo "$out" | cut -d: -f2,3; sorun=1; else echo "(eşleşme yok)"; fi

echo "== ikili =="
n=0
for a in $V; do for b in $V; do
  [ "$a" = "$b" ] && continue
  # Ardından "kcal" gelen sayı kalori değeridir, beden ölçüsü değil (ölçüler hiçbir yerde kcal ile yazılmaz): ikili kontrolde sayılmaz
  out=$(git grep -n -P "$(SAYI "$a")(?!\\s*kcal)\\D{1,40}$(SAYI "$b")(?!\\s*kcal)" "$REF" -- . "${HARIC[@]}" 2>/dev/null | grep -vP "$IZIN")
  if [ -n "$out" ]; then echo "$out" | cut -d: -f2,3; n=$((n+1)); fi
done; done
echo "izin listesi dışında eşleşen çift: $n"
[ "$n" -gt 0 ] && sorun=1

echo "== PLAN_BEDEN2 §5 (storyboard), tek değer =="
BOL=$(git show "$REF":docs/PLAN_BEDEN2.md 2>/dev/null | awk '/^## 5\./{f=1} /^## 6\./{f=0} f')
if [ -z "$BOL" ]; then echo "DENETLENEMEDİ: §5 bulunamadı" >&2; exit 2; fi
m=0
for a in $V; do c=$(echo "$BOL" | grep -cP "$(SAYI "$a")"); m=$((m + c)); done
echo "§5 içinde eski değer geçen satır: $m"
[ "$m" -gt 0 ] && sorun=1

[ "$sorun" -eq 0 ] && echo "TEMİZ" || echo "EŞLEŞME VAR: yukarıdaki satırları denetle (değerleri hiçbir yere yazma)"
exit "$sorun"
