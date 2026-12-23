#!/bin/bash
# Rocketbox karakterlerini (MIT, github.com/microsoft/Microsoft-Rocketbox) depo dışına indirir: yalnız iki sporcu.
set -e; H="${1:-$HOME/rocketbox}"; [ -d "$H/Assets" ] && exit 0
GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/microsoft/Microsoft-Rocketbox "$H"; cd "$H"
git sparse-checkout init --no-cone; git sparse-checkout set '/LICENSE.md' '/Assets/Avatars/Professions/Sports_Female_02/' '/Assets/Avatars/Professions/Sports_Male_04/'; git checkout -q
