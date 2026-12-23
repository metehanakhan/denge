#!/usr/bin/env bash
# Kas modelini çeker (BodyParts3D, © The Database Center for Life Science, CC BY 4.0) ve sadeleştirir. Depoya girmez.
# tools/hareket/anatomi_indir.sh <npz klasörü>
set -euo pipefail
K="$(cd "$(dirname "$0")" && pwd)"; C="$1"; G="$(mktemp -d)"
git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/Kevin-Mattheus-Moerman/BodyParts3D "$G/bp"
cut -f1 "$K/anatomi_liste.tsv" | sed 's|.*|assets/BodyParts3D_data/stl/&.stl|' > "$G/yol"
git -C "$G/bp" checkout -q HEAD --pathspec-from-file="$G/yol"
for i in 0 1 2 3; do python3 "$K/anatomi_hazirla.py" "$G/bp" "$C" $i/4 >/dev/null & done; wait
ls "$C" | wc -l
