import { assetPath } from "./assetPath";

export type VideoSyncMode = "scrub" | "play-on-enter";

export interface VideoSceneConfig {
  /**
   * Включает загрузку заранее отрендерированной видеосцены.
   * По умолчанию false, так как качественная image-to-video генерация от исходной фотографии
   * недоступна в текущей среде; после добавления оптимизированных файлов в public/video/
   * достаточно переключить флаг в true.
   */
  enabled: boolean;
  /** Режим воспроизведения: покадровая синхронизация с автофоллбэком или плавный запуск */
  mode: VideoSyncMode;
  /** Desktop MP4 (H.264, faststart, без аудио, <= 3 МБ) */
  desktopMp4: string;
  /** Mobile MP4 (H.264, faststart, без аудио, <= 1 МБ) */
  mobileMp4: string;
  /** Опциональный Desktop WebM (подключается только при реальной выгоде по весу) */
  desktopWebm?: string;
  /** Минимальный порог памяти устройства для включения видео на мобильных (ГБ) */
  minMobileDeviceMemoryGb: number;
}

export const HERO_VIDEO_CONFIG: VideoSceneConfig = {
  enabled: false,
  mode: "scrub",
  desktopMp4: assetPath("/video/hero-cinema-desktop.mp4"),
  mobileMp4: assetPath("/video/hero-cinema-mobile.mp4"),
  minMobileDeviceMemoryGb: 4,
};

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Определяет, безопасно ли загружать видеоресурс с учётом предпочтений пользователя,
 * режима экономии трафика и параметров сети/устройства.
 */
export function canLoadCinematicVideo(isMobileViewport: boolean): boolean {
  if (!HERO_VIDEO_CONFIG.enabled) return false;
  if (typeof window === "undefined") return false;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }

  const nav = navigator as Navigator & {
    connection?: NetworkInfoLike;
    deviceMemory?: number;
  };

  if (nav.connection?.saveData) return false;
  const eff = nav.connection?.effectiveType;
  if (eff === "slow-2g" || eff === "2g") return false;

  if (isMobileViewport) {
    if (eff === "3g") return false;
    if (
      typeof nav.deviceMemory === "number" &&
      nav.deviceMemory < HERO_VIDEO_CONFIG.minMobileDeviceMemoryGb
    ) {
      return false;
    }
  }

  return true;
}
