"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { canLoadCinematicVideo, HERO_VIDEO_CONFIG } from "@/lib/videoConfig";

export interface CinematicVideoHandle {
  /** Синхронизирует видео со скроллом (0..1) без вызова React setState */
  setProgress: (progress: number) => void;
  /** Приостанавливает воспроизведение, когда сцена вне области видимости */
  pause: () => void;
}

interface CinematicVideoLayerProps {
  /** Контейнер сцены, видимость которого управляет отложенной загрузкой и паузой */
  observeTargetRef: React.RefObject<HTMLElement | null>;
  /** Флаг мобильного viewport — на мобильных никогда не загружается desktop-видео */
  isMobileViewport: boolean;
}

/**
 * Производительный слой для заранее отрендерированного видео:
 * - Не рендерит <video> и не совершает сетевых запросов, пока HERO_VIDEO_CONFIG.enabled === false
 * - Использует preload="none" до завершения критической загрузки страницы и видимости секции
 * - Исключает чёрные кадры (показывается только после loadeddata и readyState >= 2)
 * - Защищён от очереди seek-операций и автоматически переходит на плавный fallback при рывках
 */
export const CinematicVideoLayer = forwardRef<
  CinematicVideoHandle,
  CinematicVideoLayerProps
>(function CinematicVideoLayer({ observeTargetRef, isMobileViewport }, ref) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldMountSource, setShouldMountSource] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  // Внутреннее мутабельное состояние seek-контроллера (без ре-рендеров React)
  const pendingTargetRef = useRef<number | null>(null);
  const lastSeekAtRef = useRef(0);
  const seekStartAtRef = useRef(0);
  const slowSeeksRef = useRef(0);
  const degradedToPlayRef = useRef(false);
  const isVisibleRef = useRef(true);

  const applySeek = (video: HTMLVideoElement, targetTime: number) => {
    if (video.readyState < 2 || !Number.isFinite(video.duration)) return;

    // Проверяем фактическую доступность буферизованного диапазона
    let isBuffered = false;
    for (let i = 0; i < video.buffered.length; i++) {
      if (
        targetTime >= video.buffered.start(i) - 0.05 &&
        targetTime <= video.buffered.end(i) + 0.05
      ) {
        isBuffered = true;
        break;
      }
    }
    if (!isBuffered) return;

    const clamped = Math.max(0, Math.min(video.duration - 0.04, targetTime));
    if (Math.abs(video.currentTime - clamped) < 0.025) return;

    const now = performance.now();
    if (video.seeking || now - lastSeekAtRef.current < 42) {
      pendingTargetRef.current = clamped;
      return;
    }

    lastSeekAtRef.current = now;
    seekStartAtRef.current = now;
    pendingTargetRef.current = null;
    try {
      video.currentTime = clamped;
    } catch {
      setHasFailed(true);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress: number) {
        const video = videoRef.current;
        if (!video || !isReady || hasFailed || !isVisibleRef.current) return;

        const clampedProgress = Math.max(0, Math.min(1, progress));

        // Если режим play-on-enter или зафиксированы рывки при scrub — плавное воспроизведение
        if (
          HERO_VIDEO_CONFIG.mode === "play-on-enter" ||
          degradedToPlayRef.current
        ) {
          if (clampedProgress > 0.08 && clampedProgress < 0.96) {
            if (video.paused) {
              void video.play().catch(() => {
                setHasFailed(true);
              });
            }
          } else if (!video.paused) {
            video.pause();
          }
          return;
        }

        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        applySeek(video, clampedProgress * video.duration);
      },
      pause() {
        const video = videoRef.current;
        if (video && !video.paused) {
          video.pause();
        }
      },
    }),
    [isReady, hasFailed]
  );

  // Отложенная инициализация видео строго после критической загрузки и проверки сети
  useEffect(() => {
    if (!canLoadCinematicVideo(isMobileViewport)) return;

    let cancelled = false;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const win = window as Window & {
      requestIdleCallback?: (
        cb: IdleRequestCallback,
        opts?: IdleRequestOptions
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const scheduleAttach = () => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(
          () => {
            if (!cancelled) setShouldMountSource(true);
          },
          { timeout: 2200 }
        );
      } else {
        timeoutId = win.setTimeout(() => {
          if (!cancelled) setShouldMountSource(true);
        }, 900);
      }
    };

    if (document.readyState === "complete") {
      scheduleAttach();
    } else {
      window.addEventListener("load", scheduleAttach, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", scheduleAttach);
      if (idleId !== null && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) win.clearTimeout(timeoutId);
    };
  }, [isMobileViewport]);

  // Наблюдение за видимостью сцены: пауза вне viewport и старт загрузки по видимости
  useEffect(() => {
    const target = observeTargetRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video) return;
        if (!entry.isIntersecting && !video.paused) {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [observeTargetRef]);

  // Обработка события seeked: догон последнего целевого кадра и контроль плавности
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldMountSource) return;

    const onLoadedData = () => {
      if (video.readyState >= 2) {
        setIsReady(true);
      }
    };

    const onSeeked = () => {
      const elapsed = performance.now() - seekStartAtRef.current;
      if (elapsed > 140) {
        slowSeeksRef.current += 1;
        // При повторяющихся задержках декодирования переключаемся на плавный fallback
        if (slowSeeksRef.current >= 4) {
          degradedToPlayRef.current = true;
          pendingTargetRef.current = null;
          return;
        }
      }

      if (pendingTargetRef.current !== null) {
        const next = pendingTargetRef.current;
        pendingTargetRef.current = null;
        applySeek(video, next);
      }
    };

    const onError = () => {
      setHasFailed(true);
      setIsReady(false);
    };

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);

    // Загружаем метаданные и буфер только после запланированного подключения
    video.preload = "auto";
    video.load();

    return () => {
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
  }, [shouldMountSource]);

  // Пока видео выключено конфигом или произошла ошибка — нулевой DOM и нулевой трафик
  if (!HERO_VIDEO_CONFIG.enabled || hasFailed) {
    return null;
  }

  const videoSrc = isMobileViewport
    ? HERO_VIDEO_CONFIG.mobileMp4
    : HERO_VIDEO_CONFIG.desktopMp4;

  return (
    <video
      ref={videoRef}
      muted
      playsInline
      disableRemotePlayback
      preload="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ease-out ${
        isReady ? "opacity-100" : "opacity-0"
      }`}
    >
      {shouldMountSource && !isMobileViewport && HERO_VIDEO_CONFIG.desktopWebm && (
        <source src={HERO_VIDEO_CONFIG.desktopWebm} type="video/webm" />
      )}
      {shouldMountSource && <source src={videoSrc} type="video/mp4" />}
    </video>
  );
});
