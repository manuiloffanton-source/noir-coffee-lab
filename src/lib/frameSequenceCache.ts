/**
 * Управляемый LRU-кэш последовательности кадров для Canvas 2D:
 * - Не загружает все кадры одновременно
 * - Поддерживает скользящее окно предзагрузки (±windowRadius вокруг текущего кадра)
 * - Ограничивает число декодированных ImageBitmap в памяти (maxCachedFrames)
 * - Явно освобождает ресурсы через bitmap.close() при вытеснении и размонтировании
 */
export class FrameSequenceCache {
  private readonly totalFrames: number;
  private readonly maxCachedFrames: number;
  private readonly windowRadius: number;
  private readonly getFrameUrl: (index: number) => string;

  private readonly cache = new Map<number, ImageBitmap | HTMLImageElement>();
  private readonly inFlight = new Map<number, AbortController>();
  private disposed = false;

  constructor(options: {
    totalFrames: number;
    maxCachedFrames?: number;
    windowRadius?: number;
    getFrameUrl: (index: number) => string;
  }) {
    this.totalFrames = options.totalFrames;
    this.maxCachedFrames = options.maxCachedFrames ?? 16;
    this.windowRadius = options.windowRadius ?? 5;
    this.getFrameUrl = options.getFrameUrl;
  }

  get(index: number): ImageBitmap | HTMLImageElement | undefined {
    const clamped = this.clamp(index);
    const hit = this.cache.get(clamped);
    if (hit) {
      // Обновляем LRU-позицию
      this.cache.delete(clamped);
      this.cache.set(clamped, hit);
    }
    return hit;
  }

  /** Возвращает ближайший доступный декодированный кадр (исключает пустой Canvas) */
  getNearest(index: number): ImageBitmap | HTMLImageElement | undefined {
    const exact = this.get(index);
    if (exact) return exact;
    for (let offset = 1; offset < this.totalFrames; offset++) {
      const prev = this.cache.get(index - offset);
      if (prev) return prev;
      const next = this.cache.get(index + offset);
      if (next) return next;
    }
    return undefined;
  }

  /** Предзагружает скользящее окно вокруг активного кадра */
  preloadWindow(centerIndex: number, onFrameReady?: (index: number) => void) {
    if (this.disposed) return;
    const center = this.clamp(centerIndex);

    // Отменяем запросы далеко за пределами текущего окна
    for (const [idx, ctrl] of this.inFlight.entries()) {
      if (Math.abs(idx - center) > this.windowRadius + 2) {
        ctrl.abort();
        this.inFlight.delete(idx);
      }
    }

    const targets: number[] = [center];
    for (let d = 1; d <= this.windowRadius; d++) {
      if (center + d < this.totalFrames) targets.push(center + d);
      if (center - d >= 0) targets.push(center - d);
    }

    for (const idx of targets) {
      if (this.cache.has(idx) || this.inFlight.has(idx)) continue;
      this.loadFrame(idx, onFrameReady);
    }
  }

  private loadFrame(index: number, onFrameReady?: (index: number) => void) {
    const controller = new AbortController();
    this.inFlight.set(index, controller);
    const url = this.getFrameUrl(index);

    const run = async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (this.disposed) return;

        let decoded: ImageBitmap | HTMLImageElement;
        if (typeof createImageBitmap === "function") {
          decoded = await createImageBitmap(blob);
        } else {
          decoded = await new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            const objUrl = URL.createObjectURL(blob);
            img.onload = () => {
              URL.revokeObjectURL(objUrl);
              resolve(img);
            };
            img.onerror = (e) => {
              URL.revokeObjectURL(objUrl);
              reject(e);
            };
            img.src = objUrl;
          });
        }

        if (this.disposed) {
          if ("close" in decoded) decoded.close();
          return;
        }
        this.cache.set(index, decoded);
        this.evictIfNeeded();
        onFrameReady?.(index);
      } catch {
        // Игнорируем отменённые или временно недоступные запросы кадров
      } finally {
        this.inFlight.delete(index);
      }
    };

    void run();
  }

  private evictIfNeeded() {
    while (this.cache.size > this.maxCachedFrames) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey === undefined) break;
      const item = this.cache.get(oldestKey);
      this.cache.delete(oldestKey);
      if (item && "close" in item) {
        item.close();
      }
    }
  }

  private clamp(index: number): number {
    return Math.max(0, Math.min(this.totalFrames - 1, Math.round(index)));
  }

  get cachedCount(): number {
    return this.cache.size;
  }

  dispose() {
    this.disposed = true;
    for (const ctrl of this.inFlight.values()) {
      ctrl.abort();
    }
    this.inFlight.clear();
    for (const item of this.cache.values()) {
      if ("close" in item) {
        item.close();
      }
    }
    this.cache.clear();
  }
}
