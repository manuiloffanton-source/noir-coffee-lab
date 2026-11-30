#!/usr/bin/env bash
# Скрипт оптимизации заранее отрендерированной видеосцены для NOIR COFFEE: Stage 02
# Использование:
#   ./scripts/encode-hero-video.sh path/to/source-desktop.mov [path/to/source-mobile.mov]
#
# Требования:
#   - H.264 (yuv420p), без аудио (-an), +faststart для мгновенного старта
#   - Сокращённый GOP (-g 12) для плавной прямой и обратной перемотки при скролле
#   - Целевой вес: Desktop <= 3 МБ (<= 1920x1080), Mobile <= 1 МБ (<= 720x1280)

set -euo pipefail

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Ошибка: ffmpeg не найден в PATH. Установите ffmpeg перед запуском." >&2
  exit 1
fi

SRC_DESKTOP="${1:-}"
SRC_MOBILE="${2:-$SRC_DESKTOP}"

if [[ -z "$SRC_DESKTOP" || ! -f "$SRC_DESKTOP" ]]; then
  echo "Использование: $0 <source-desktop-video> [source-mobile-video]" >&2
  exit 1
fi

OUT_DIR="$(cd "$(dirname "$0")/.." && pwd)/public/video"
mkdir -p "$OUT_DIR"

echo "Кодирование Desktop MP4 (H.264, <= 1920x1080, 24 FPS, короткий GOP, faststart)..."
ffmpeg -y -i "$SRC_DESKTOP" \
  -an -sn -dn \
  -vf "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease,fps=24,format=yuv420p" \
  -c:v libx264 -profile:v high -level 4.1 -preset slow \
  -crf 24 -maxrate 3800k -bufsize 7600k \
  -g 12 -keyint_min 12 -sc_threshold 0 \
  -movflags +faststart \
  "$OUT_DIR/hero-cinema-desktop.mp4"

echo "Кодирование Mobile MP4 (H.264, <= 720px по ширине, 24 FPS, короткий GOP, faststart)..."
ffmpeg -y -i "$SRC_MOBILE" \
  -an -sn -dn \
  -vf "scale='min(720,iw)':-2,fps=24,format=yuv420p" \
  -c:v libx264 -profile:v main -level 3.1 -preset slow \
  -crf 26 -maxrate 1200k -bufsize 2400k \
  -g 12 -keyint_min 12 -sc_threshold 0 \
  -movflags +faststart \
  "$OUT_DIR/hero-cinema-mobile.mp4"

echo "Готово. Размеры итоговых файлов:"
ls -lh "$OUT_DIR"/hero-cinema-*.mp4
