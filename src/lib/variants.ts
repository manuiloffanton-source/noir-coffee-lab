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

/** Три новых финальных концепции (раздел Finalists) */
export const FINALIST_VARIANTS: VariantMeta[] = [
  {
    index: "A",
    slug: "cinematic-luxury",
    href: "/cinematic-luxury/",
    title: "Cinematic Luxury",
    tagline: "Доведённый до совершенства кинематографичный минимализм",
    description:
      "Эволюция Cinematic Expansion: безупречное полноэкранное раскрытие кадра без скачков, ультра-деликатное приближение без потери качества, фирменная типографика и мягкий кремовый переход в светлую карту напитков.",
    technologies: ["GSAP", "ScrollTrigger", "GPU clip-path & transform", "AVIF / WebP"],
    motionFeatures: [
      "Поэтапное растворение элементов Hero без резких переходов",
      "Сдержанный зум 1 → 1.085 с сохранением идеальной резкости кадра",
      "Мягкий светотеневой dissolve к светлому меню и нативный mobile-скролл",
    ],
    previewImage: assetPath("/images/hero-cappuccino-desktop-1024.webp"),
    statusNote: "Готово к продакшену; на mobile работает без жёсткой фиксации секций",
    metrics: {
      desktopScore: 100,
      mobileScore: 91,
      lcpDesktop: "0.7 s",
      lcpMobile: "3.5 s",
      cls: "0",
      initialKb: "659 КБ / 410 КБ",
      fps: "60 FPS",
    },
  },
  {
    index: "B",
    slug: "editorial-motion",
    href: "/editorial-motion/",
    title: "Editorial Motion",
    tagline: "Оживающий премиальный архитектурный журнал",
    description:
      "Развитие Living Editorial: четыре самостоятельных журнальных разворота без типовых сеток, контраст масштабов, маски раскрытия фотографий, деликатный параллакс и ритм оттенков Ivory → Espresso → Sand → Ivory.",
    technologies: ["GSAP ScrollTrigger", "Editorial Masks", "Color Choreography", "Responsive AVIF"],
    motionFeatures: [
      "Асимметричные авторские композиции и контраст масштабов кадров",
      "Полностью естественная прокрутка без фиксированных сцен",
      "Отдельные облегчённые мобильные AVIF-кадры (7–16 КБ)",
    ],
    previewImage: assetPath("/images/finalists/barista-desktop.webp"),
    statusNote: "Готово к продакшену; максимальная естественность скролла на Desktop и Mobile",
    metrics: {
      desktopScore: 100,
      mobileScore: 93,
      lcpDesktop: "0.7 s",
      lcpMobile: "3.2 s",
      cls: "0",
      initialKb: "648 КБ / 460 КБ",
      fps: "60 FPS",
    },
  },
  {
    index: "C",
    slug: "noir-signature",
    href: "/noir-signature/",
    title: "NOIR Signature",
    tagline: "Цельная гибридная концепция кино и журнального дизайна",
    description:
      "Фотография чашки расширяется на весь экран, ненадолго замирает и плавно трансформируется в левый кадр асимметричной editorial-композиции с новой крупной сценой приготовления кофе, фразой между ними и переходом Ivory → Espresso.",
    technologies: ["GSAP ScrollTrigger", "Morph-to-Editorial", "Color Choreography", "Adaptive AVIF"],
    motionFeatures: [
      "Бесшовная трансформация полноэкранного фото в журнальный диптих",
      "Фирменная фраза «Обычный день. Необыкновенный вкус.» между кадрами",
      "Плавный переход палитры Ivory → Espresso → Ivory перед меню",
    ],
    previewImage: assetPath("/images/finalists/extraction-desktop.webp"),
    statusNote: "Готово к продакшену; самостоятельный вертикальный сценарий на смартфонах",
    metrics: {
      desktopScore: 100,
      mobileScore: 90,
      lcpDesktop: "0.7 s",
      lcpMobile: "3.6 s",
      cls: "0",
      initialKb: "534 КБ / 430 КБ",
      fps: "60 FPS",
    },
  },
];

/** Все 5 исходных экспериментальных версий раунда 1 (сохранены для сравнения и восстановления) */
export const ARCHIVE_VARIANTS: VariantMeta[] = [
  {
    index: "01",
    slug: "cinematic-expansion",
    href: "/cinematic-expansion/",
    title: "Cinematic Expansion",
    tagline: "База для Варианта A · чистый GPU-переход",
    description:
      "Фотография бесшовно расширяется из асимметричного слота на весь экран на чистом GPU (clip-path + transform), мягко приближаясь к чашке без изменения ракурса.",
    technologies: ["GSAP", "ScrollTrigger", "CSS clip-path & transforms"],
    motionFeatures: [
      "Заранее рассчитанная геометрия без анимации width/height",
      "Построчное раскрытие фразы через маску",
      "Выбрано в финал → развито в Вариант A",
    ],
    previewImage: assetPath("/images/hero-cappuccino-desktop-1024.webp"),
    statusNote: "Отобрано в финал (основа Варианта A)",
    metrics: {
      desktopScore: 100,
      mobileScore: 92,
      lcpDesktop: "0.8 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "657 КБ / 574 КБ",
      fps: "60 FPS",
    },
  },
  {
    index: "02",
    slug: "beyond-the-cup",
    href: "/beyond-the-cup/",
    title: "Beyond the Cup",
    tagline: "Архив раунда 1 · макро-погружение",
    description:
      "Непрерывный match-cut переход от чашки капучино к макросъёмке латте-арта и радиальному раскрытию текстуры кофейной крема.",
    technologies: ["GSAP ScrollTrigger", "Match Cut & Radial Mask", "CinematicVideoLayer"],
    motionFeatures: [
      "Согласованный макро-кадр 3000×2000",
      "Радиальная маска погружения",
      "Сохранено в архиве для сравнения",
    ],
    previewImage: assetPath("/images/beyond/macro-latte.webp"),
    statusNote: "Архив раунда 1 (не развивается дальше)",
    metrics: {
      desktopScore: 99,
      mobileScore: 92,
      lcpDesktop: "0.9 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "891 КБ / 768 КБ",
      fps: "60 FPS",
    },
  },
  {
    index: "03",
    slug: "zero-gravity",
    href: "/zero-gravity/",
    title: "Zero Gravity",
    tagline: "Архив раунда 1 · левитация объекта",
    description:
      "Вырезанная на прозрачном фоне чашка с блюдцем отделяется от стола и парит между слоями типографики с независимой динамической тенью.",
    technologies: ["GSAP ScrollTrigger", "Alpha Cutout WebP", "Layered Parallax"],
    motionFeatures: [
      "Обтравка чашки с альфа-каналом",
      "Независимая тень и переход фона",
      "Сохранено в архиве для сравнения",
    ],
    previewImage: assetPath("/images/zero-gravity/cup-cutout.webp"),
    statusNote: "Архив раунда 1 (не развивается дальше)",
    metrics: {
      desktopScore: 99,
      mobileScore: 92,
      lcpDesktop: "0.9 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "795 КБ / 643 КБ",
      fps: "60 FPS",
    },
  },
  {
    index: "04",
    slug: "hyperreal-cgi",
    href: "/hyperreal-cgi/",
    title: "Hyperreal CGI",
    tagline: "Архив раунда 1 · Canvas 2D последовательность",
    description:
      "Покадровая трансформация напитка через Canvas 2D + 24-кадровую серию WebP с LRU ImageBitmap кэшем и аннотациями ингредиентов.",
    technologies: ["Canvas 2D", "LRU ImageBitmap Cache", "Sliding Window"],
    motionFeatures: [
      "LRU-кэш ≤ 16 кадров + bitmap.close()",
      "Аннотации ингредиентов по фазам",
      "Сохранено в архиве для сравнения",
    ],
    previewImage: assetPath("/images/editorial/editorial-extraction.webp"),
    statusNote: "Архив раунда 1 (не развивается дальше)",
    metrics: {
      desktopScore: 97,
      mobileScore: 92,
      lcpDesktop: "1.2 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "987 КБ (+1159 КБ)",
      fps: "60 FPS",
    },
  },
  {
    index: "05",
    slug: "living-editorial",
    href: "/living-editorial/",
    title: "Living Editorial",
    tagline: "База для Варианта B · журнальный арт-дирекшн",
    description:
      "Асимметричные сетки, маски раскрытия крупных фотографий, типографический ритм и смена палитры Ivory → Espresso → Ivory без фиксации секций.",
    technologies: ["GSAP ScrollTrigger", "Editorial Masks", "Color Choreography"],
    motionFeatures: [
      "Асимметричная журнальная композиция",
      "Инверсия палитры Ivory → Espresso → Ivory",
      "Выбрано в финал → развито в Вариант B",
    ],
    previewImage: assetPath("/images/editorial/editorial-barista.webp"),
    statusNote: "Отобрано в финал (основа Варианта B)",
    metrics: {
      desktopScore: 99,
      mobileScore: 92,
      lcpDesktop: "0.8 s",
      lcpMobile: "3.4 s",
      cls: "0",
      initialKb: "779 КБ / 640 КБ",
      fps: "60 FPS",
    },
  },
];

export const LAB_VARIANTS = ARCHIVE_VARIANTS;
