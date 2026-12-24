#!/bin/sh
# Bulutta tek iş (.github/workflows/olcum-klip.yml): <cins>-<bölge>-<adım> → cikti/medya/rehber/<ad>.webm|mp4|webp
set -e
ad=$1
python3 tools/giyim/rehber.py "$ad" --ornek 10 --boy 640 > kayit.txt 2>&1 || { tail -40 kayit.txt; exit 1; }
grep -E "CEVRE|BITTI" kayit.txt || true
python3 tools/giyim/rehber_paketle.py "$ad"
mkdir -p cikti/medya/rehber && cp medya/rehber/"$ad".* cikti/medya/rehber/
