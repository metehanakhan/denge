#!/bin/sh
# Bulutta tek iş (.github/workflows/olcum-klip.yml): <cins>-<bölge>-<adım> → cikti/medya/rehber/<ad>.webm|mp4|webp (kart: yalnız webp);
# e00…k15 → cikti/img/manken/<id>.webp ve cikti/doner/<id>.json; kalip|karin|gogus|kalca|tur|esya-… ve kot|olcu-… → cikti/img/giyim/<ad>.webp
set -e
ad=$1
mkdir -p medya/rehber img/giyim
kos() { "$@" > kayit.txt 2>&1 || { tail -40 kayit.txt; exit 1; }; }
case "$ad" in
  [ek][0-9][0-9])
    kos python3 tools/giyim/doner.py "$ad" --ornek 32
    mkdir -p cikti/img/manken cikti/doner
    cp tools/giyim/cikti/doner/serit/"$ad".webp cikti/img/manken/; cp tools/giyim/cikti/doner/"$ad".json cikti/doner/
    ;;
  *-kart)
    kos python3 tools/giyim/rehber.py "$ad" --ornek 32 --boy 400 --kare 25
    python3 tools/giyim/rehber_paketle.py tools/giyim/cikti/rehber/"$ad"/025.png
    mkdir -p cikti/medya/rehber && cp medya/rehber/"$ad".webp cikti/medya/rehber/
    ;;
  kot-*|olcu-*)
    kos python3 tools/giyim/ek.py "$ad" --ornek 48
    mkdir -p img/giyim cikti/img/giyim && python3 tools/giyim/ek.py --paketle && cp img/giyim/"$ad".webp cikti/img/giyim/
    ;;
  kalip-*|karin-*|gogus-*|kalca-*|tur-*|esya-*)
    kos python3 tools/giyim/uret.py "$ad" --ornek 40
    python3 tools/giyim/paketle.py
    mkdir -p cikti/img/giyim && cp img/giyim/"$ad".webp cikti/img/giyim/
    ;;
  *)
    kos python3 tools/giyim/rehber.py "$ad" --ornek 10 --boy 640
    grep -E "CEVRE|BITTI" kayit.txt || true
    python3 tools/giyim/rehber_paketle.py "$ad"
    mkdir -p cikti/medya/rehber && cp medya/rehber/"$ad".* cikti/medya/rehber/
    ;;
esac
