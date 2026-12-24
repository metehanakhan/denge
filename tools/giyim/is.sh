#!/bin/sh
# Bulutta tek iş (.github/workflows/olcum-klip.yml): <cins>-<bölge>-<adım> → cikti/medya/rehber/<ad>.webm|mp4|webp;
# e00…k15 → cikti/img/manken/<id>.webp ve cikti/doner/<id>.json
set -e
ad=$1
case "$ad" in
  [ek][0-9][0-9])
    python3 tools/giyim/doner.py "$ad" --ornek 32 > kayit.txt 2>&1 || { tail -40 kayit.txt; exit 1; }
    mkdir -p cikti/img/manken cikti/doner
    cp tools/giyim/cikti/doner/serit/"$ad".webp cikti/img/manken/; cp tools/giyim/cikti/doner/"$ad".json cikti/doner/
    ;;
  *)
    python3 tools/giyim/rehber.py "$ad" --ornek 10 --boy 640 > kayit.txt 2>&1 || { tail -40 kayit.txt; exit 1; }
    grep -E "CEVRE|BITTI" kayit.txt || true
    python3 tools/giyim/rehber_paketle.py "$ad"
    mkdir -p cikti/medya/rehber && cp medya/rehber/"$ad".* cikti/medya/rehber/
    ;;
esac
