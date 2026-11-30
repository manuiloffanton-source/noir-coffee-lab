import { assetPath } from "./assetPath";

export interface VariantMeta {
  index: string;
  slug: string;
  href: string;
  title: string;
  tagline: string;
  description: string;
  technologies: string[];
  motionFeatures: string[];
  previewImage: string;
  statusNote: string;
  /** Фактические измеренные показатели (Lighthouse + Playwright на локальной prod-сборке) */
  metrics: {
    desktopScore: number;
    mobileScore: number;
    lcpDesktop: string;
    lcpMobile: string;
    cls: string;
    initialKb: string;
    fps: string;
  };
}

export const LAB_VARIANTS: VariantMeta[] = [
  {
    index: "01",
    slug: "cinematic-expansion",
    href: "/cinematic-expansion/",
    title: "Cinematic Expansion",
    tagline: "Эталон производительности и чистого минимализма",
    description:
      "Фотография бесшовно расширяется из асимметричного слота на весь экран на чистом GPU (clip-path + transform), мягко приближаясь к чашке без изменения ракурса.",
    technologies: ["GSAP", "ScrollTrigger", "CSS clip-path & transforms", "AVIF / WebP"],
    motionFeatures: [
      "Заранее рассчитанная геометрия без анимации width/height",
      "Построчное раскрытие фразы через маску",
      "Отдельный облегчённый мобильный ход",
    ],
    previewImage: assetPath("/images/hero-cappuccino-desktop-1024.webp"),
    statusNote: "Готово к продакшену без дополнительных медиаресурсов",
    metrics: {
      desktopScore: 100,
      mobileScore: 92,
      lcpDesktop: "0.8 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "657 КБ (Desk) / 574 КБ (Mob)",
      fps: "60 FPS",
    },
  },
  {
    index: "05",
    slug: "living-editorial",
    href: "/living-editorial/",
    title: "Living Editorial",
    tagline: "Журнальный арт-дирекшн и смена палитры",
    description:
      "Премиальное визуальное повествование через асимметричные сетки, маски раскрытия крупных фотографий, типографический ритм и плавный переход цвета Ivory → Espresso → Ivory.",
    technologies: ["GSAP ScrollTrigger", "Editorial Masks", "Color Choreography", "Subtle Parallax"],
    motionFeatures: [
      "Асимметричная журнальная сетка в стиле Kinfolk / Aesop",
      "Плавная инверсия палитры Ivory → Espresso → Ivory",
      "Маски раскрытия фотографий и спокойный вертикальный темп",
    ],
    previewImage: assetPath("/images/editorial/editorial-barista.webp"),
    statusNote: "Готово к продакшену; ставка на арт-дирекшн и типографику",
    metrics: {
      desktopScore: 99,
      mobileScore: 92,
      lcpDesktop: "0.8 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "779 КБ (+90 КБ scroll)",
      fps: "60 FPS",
    },
  },
];
