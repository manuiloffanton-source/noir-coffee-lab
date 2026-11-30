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
    index: "02",
    slug: "beyond-the-cup",
    href: "/beyond-the-cup/",
    title: "Beyond the Cup",
    tagline: "Погружение в макросъёмку кофе и движение крема",
    description:
      "Непрерывный match-cut переход от чашки капучино к макросъёмке латте-арта и живому движению кофейной крема с готовым слоем для image-to-video ролика.",
    technologies: ["GSAP ScrollTrigger", "Match Cut & Radial Mask", "CinematicVideoLayer", "AVIF"],
    motionFeatures: [
      "Согласованный макро-кадр из того же исходника 3000×2000",
      "Радиальная маска погружения без ложного вращения перспективы",
      "Готовый drop-in видеослой (preload='none', fallback на фото)",
    ],
    previewImage: assetPath("/images/beyond/macro-latte.webp"),
    statusNote: "Работает на согласованных макро-слоях; опционально подключается MP4 image-to-video",
    metrics: {
      desktopScore: 99,
      mobileScore: 92,
      lcpDesktop: "0.9 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "891 КБ (Desk) / 768 КБ (Mob)",
      fps: "60 FPS",
    },
  },
  {
    index: "03",
    slug: "zero-gravity",
    href: "/zero-gravity/",
    title: "Zero Gravity",
    tagline: "Иллюзия 3D-пространства без WebGL",
    description:
      "Чашка с блюдцем, вырезанная из исходной фотографии на прозрачном фоне, отделяется от стола и плавно парит между слоями типографики с живой независимой тенью.",
    technologies: ["GSAP ScrollTrigger", "Layered Parallax", "Alpha Cutout WebP", "Dynamic Shadow"],
    motionFeatures: [
      "Точная обтравка исходной чашки с прозрачным фоном",
      "Независимая динамическая тень и трансформация фона Ivory → Espresso",
      "Многослойная типографика перед и позади левитирующего объекта",
    ],
    previewImage: assetPath("/images/zero-gravity/cup-cutout.webp"),
    statusNote: "Полностью автономно, без WebGL и видео",
    metrics: {
      desktopScore: 99,
      mobileScore: 92,
      lcpDesktop: "0.9 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "795 КБ (Desk) / 643 КБ (Mob)",
      fps: "60 FPS",
    },
  },
  {
    index: "04",
    slug: "hyperreal-cgi",
    href: "/hyperreal-cgi/",
    title: "Hyperreal CGI",
    tagline: "Покадровая Canvas 2D сцена с LRU-кэшем",
    description:
      "Рекламная трансформация напитка через 24-кадровую последовательность на Canvas 2D со скользящим окном предзагрузки, контролем памяти ImageBitmap и аннотациями ингредиентов.",
    technologies: ["Canvas 2D", "LRU ImageBitmap Cache", "Sliding Window Preload", "GSAP ScrollTrigger"],
    motionFeatures: [
      "Ограниченный кэш (≤ 16 декодированных кадров) + bitmap.close()",
      "Окно предзагрузки ±5 кадров, раздельные серии desktop и mobile",
      "Мгновенный первый кадр без пустого Canvas + аннотации ингредиентов",
    ],
    previewImage: assetPath("/images/editorial/editorial-extraction.webp"),
    statusNote: "Прототип 24-кадрового CGI-пайплайна; готов к замене на финальный 3D-рендер",
    metrics: {
      desktopScore: 97,
      mobileScore: 92,
      lcpDesktop: "1.2 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "987 КБ (+1159 КБ scroll)",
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
