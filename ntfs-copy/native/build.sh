#!/usr/bin/env bash
# Build the ntfs-helper binary. macOS: universal (arm64 + x86_64). Linux: for tests.
# Overrides: CC, ARCH_FLAGS, OUT, NTFS3G_SRC.
set -euo pipefail
cd "$(dirname "$0")"
TAG=2026.12.17
COMMIT=54f904ce9ac2abcbc357bc67cebc9eb521f34279
SRC=${NTFS3G_SRC:-$PWD/ntfs-3g}
OUT=${OUT:-$PWD/../bin}
if [ ! -d "$SRC" ]; then
  git -c advice.detachedHead=false clone -q --depth 1 --branch "$TAG" https://github.com/tuxera/ntfs-3g "$SRC"
fi
[ "$(git -C "$SRC" rev-parse HEAD)" = "$COMMIT" ] || { echo "ntfs-3g: unexpected commit" >&2; exit 1; }
if [ -z "${ARCH_FLAGS+x}" ]; then
  ARCH_FLAGS=
  [ "$(uname)" = Darwin ] && ARCH_FLAGS="-arch arm64 -arch x86_64 -mmacosx-version-min=11.0"
fi
FILES=()
for f in acls attrib attrlist bitmap bootsect cache collate compat compress debug device dir ea efs \
  index inode ioctl lcnalloc logfile logging mft misc mst object_id realpath reparse runlist \
  security unistr volume xattrs; do FILES+=("$SRC/libntfs-3g/$f.c"); done
for f in attrdef boot sd utils; do FILES+=("$SRC/ntfsprogs/$f.c"); done
mkdir -p "$OUT"
# shellcheck disable=SC2086
${CC:-cc} $ARCH_FLAGS ${CFLAGS:--O2} -w -fno-strict-aliasing -D_FILE_OFFSET_BITS=64 -D_GNU_SOURCE \
  -DHAVE_CONFIG_H -I. -I"$SRC/include/ntfs-3g" -I"$SRC/ntfsprogs" "${FILES[@]}" mkntfs-embed.c -Wall ntfs-helper.c -o "$OUT/ntfs-helper"
cp askpass.sh "$OUT/askpass.sh"
cp "$SRC/COPYING" "$OUT/COPYING.ntfs-3g.txt"
echo "built $OUT/ntfs-helper"
