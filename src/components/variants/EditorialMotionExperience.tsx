"use client";

import { useEffect, useRef, useState } from "react";
import { DemoMenuSection } from "@/components/shared/DemoMenuSection";
import { Header, type NavItem } from "@/components/shared/Header";
import { HeroGridOverlay } from "@/components/shared/HeroGridOverlay";
import { HeroPicture } from "@/components/shared/HeroPicture";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { StatusToast } from "@/components/shared/StatusToast";
import { assetPath } from "@/lib/assetPath";

/**
 * Вариант B — Editorial Motion (/editorial-motion/).
 * Оживающий премиальный архитектурный журнал в духе Kinfolk / Aesop / Cereal:
 * - Полностью естественная прокрутка без фиксированных сцен на Desktop и Mobile.
 * - Асимметричные авторские развороты без типовых карточек и одинаковых сеток.
 * - Контраст масштабов (монументальный портрет бариста + малая макро-вставка зёрен).
 * - Маски раскрытия изображений, деликатный параллакс и ритм оттенков Ivory → Espresso → Sand → Ivory.
 * - Строго адаптивные AVIF/WebP-ресурсы (отдельные облегчённые mobile-кадры 7–16 КБ),
 *   подгружаемые отложенно при приближении к разворотам.
 */
export function EditorialMotionExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [editorialMediaReady, setEditorialMediaReady] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const footerBlockRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const menuAnchorRef = useRef<HTMLElement | null>(null);

  // Рефы журнальной хореографии
  const spread1Ref = useRef<HTMLElement | null>(null);
  const baristaMaskRef = useRef<HTMLDivElement | null>(null);
  const baristaImgRef = useRef<HTMLDivElement | null>(null);
  const beansFloatRef = useRef<HTMLDivElement | null>(null);
  const spread1TypeRef = useRef<HTMLDivElement | null>(null);

  const espressoSpreadRef = useRef<HTMLElement | null>(null);
  const extractionMaskRef = useRef<HTMLDivElement | null>(null);
  const extractionImgRef = useRef<HTMLDivElement | null>(null);
  const statementRef = useRef<HTMLDivElement | null>(null);

  const sandSpreadRef = useRef<HTMLElement | null>(null);
  const archMaskRef = useRef<HTMLDivElement | null>(null);
  const archImgRef = useRef<HTMLDivElement | null>(null);
  const archNoteRef = useRef<HTMLDivElement | null>(null);

  // Загружаем журнальные фото строго при первом скролле/жесте или приближении к первому развороту
  useEffect(() => {
    let done = false;
    const activate = () => {
      if (done) return;
      done = true;
      setEditorialMediaReady(true);
    };

    const opts = { passive: true, once: true } as const;
    window.addEventListener("scroll", activate, opts);
    window.addEventListener("wheel", activate, opts);
    window.addEventListener("touchstart", activate, opts);

    let observer: IntersectionObserver | null = null;
    if (spread1Ref.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            activate();
            observer?.disconnect();
          }
        },
        { rootMargin: "260px 0px" }
      );
      observer.observe(spread1Ref.current);
    }

    return () => {
      window.removeEventListener("scroll", activate);
      window.removeEventListener("wheel", activate);
      window.removeEventListener("touchstart", activate);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let mm: { revert: () => void } | null = null;
    let resizeTimer: number | null = null;

    const initMotion = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const baristaMask = baristaMaskRef.current;
      const baristaImg = baristaImgRef.current;
      const beansFloat = beansFloatRef.current;
      const spread1Type = spread1TypeRef.current;
      const espressoEl = espressoSpreadRef.current;
      const extractionMask = extractionMaskRef.current;
      const extractionImg = extractionImgRef.current;
      const statementEl = statementRef.current;
      const sandEl = sandSpreadRef.current;
      const archMask = archMaskRef.current;
      const archImg = archImgRef.current;
      const archNote = archNoteRef.current;

      if (
        !baristaMask ||
        !baristaImg ||
        !espressoEl ||
        !extractionMask ||
        !extractionImg ||
        !sandEl ||
        !archMask ||
        !archImg
      ) {
        return;
      }

      const setupJournal = (isDesktop: boolean) => {
        // Разворот I: шторка-маска высокого портрета бариста + встречный параллакс малой детали зёрен
        gsap.fromTo(
          baristaMask,
          { clipPath: "inset(18% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: baristaMask,
              start: "top 90%",
              end: "top 30%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          baristaImg,
          { yPercent: isDesktop ? -6 : -3, scale: 1.07 },
          {
            yPercent: isDesktop ? 6 : 3,
            scale: 1.0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: baristaMask,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );

        if (beansFloat) {
          gsap.fromTo(
            beansFloat,
            { y: isDesktop ? 42 : 18, opacity: 0.45 },
            {
              y: isDesktop ? -26 : -10,
              opacity: 1,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: beansFloat,
                start: "top 94%",
                end: "bottom 20%",
                scrub: 0.5,
              },
            }
          );
        }

        if (spread1Type) {
          gsap.fromTo(
            spread1Type,
            { y: isDesktop ? 32 : 18, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: spread1Type,
                start: "top 90%",
                end: "top 50%",
                scrub: 0.45,
              },
            }
          );
        }

        // Разворот II: плавная смена палитры Ivory -> Espresso + панорамное раскрытие от центра
        gsap.fromTo(
          espressoEl,
          { backgroundColor: "#F4F0E7", color: "#141311" },
          {
            backgroundColor: "#34231C",
            color: "#F4F0E7",
            ease: "none",
            scrollTrigger: {
              trigger: espressoEl,
              start: "top 84%",
              end: "top 32%",
              scrub: 0.5,
            },
          }
        );

        gsap.fromTo(
          extractionMask,
          { clipPath: isDesktop ? "inset(0% 13% 0% 13%)" : "inset(8% 4% 0% 4%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: extractionMask,
              start: "top 88%",
              end: "top 30%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          extractionImg,
          { yPercent: isDesktop ? -5 : -2.5, scale: 1.08 },
          {
            yPercent: isDesktop ? 5 : 2.5,
            scale: 1.0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: extractionMask,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );

        if (statementEl) {
          gsap.fromTo(
            statementEl,
            { y: isDesktop ? 34 : 18, opacity: 0.2 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: statementEl,
                start: "top 90%",
                end: "top 52%",
                scrub: 0.45,
              },
            }
          );
        }

        // Разворот III: тёплый переход в Sand (#DFD5C5) -> светлый Ivory перед меню
        gsap.fromTo(
          sandEl,
          { backgroundColor: "#DFD5C5" },
          {
            backgroundColor: "#F4F0E7",
            ease: "none",
            scrollTrigger: {
              trigger: sandEl,
              start: "top 38%",
              end: "bottom 72%",
              scrub: 0.5,
            },
          }
        );

        gsap.fromTo(
          archMask,
          { clipPath: isDesktop ? "inset(0% 14% 0% 0%)" : "inset(12% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: archMask,
              start: "top 88%",
              end: "top 32%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          archImg,
          { yPercent: isDesktop ? -5 : -2, scale: 1.06 },
          {
            yPercent: isDesktop ? 5 : 2,
            scale: 1.0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: archMask,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );

        if (archNote) {
          gsap.fromTo(
            archNote,
            { y: isDesktop ? 38 : 16, opacity: 0.3 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: archNote,
                start: "top 92%",
                end: "top 54%",
                scrub: 0.45,
              },
            }
          );
        }
      };

      const matchMedia = gsap.matchMedia();
      mm = matchMedia;

      matchMedia.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => setupJournal(true)
      );
      matchMedia.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => setupJournal(false)
      );

      const onResize = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
      };
      window.addEventListener("orientationchange", onResize);
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("orientationchange", onResize);
        window.removeEventListener("resize", onResize);
      };
    };

    let cleanupResize: (() => void) | undefined;
    initMotion().then((fn) => {
      cleanupResize = fn;
    });

    return () => {
      cancelled = true;
      if (resizeTimer) window.clearTimeout(resizeTimer);
      cleanupResize?.();
      mm?.revert();
    };
  }, []);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const scrolledPast = !entry.isIntersecting && window.scrollY > 40;
        setCtaOutOfView(scrolledPast);
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3800);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const handleSelectSection = (item: NavItem) => {
    setActiveSection(item.id);
    if (item.id === "menu" && menuAnchorRef.current) {
      menuAnchorRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const target = document.querySelector(item.href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setStatusMessage(`Раздел «${item.label}» доступен в полной версии сайта.`);
  };

  const showBottomNav = ctaOutOfView && !mobileMenuOpen;

  return (
    <div className="relative bg-ivory text-noir">
      <Header
        headerRef={headerRef}
        menuOpen={mobileMenuOpen}
        activeSection={activeSection}
        onMenuOpenChange={setMobileMenuOpen}
        onSelectSection={handleSelectSection}
      />

      <main id="hero">
        {/* === УТВЕРЖДЁННЫЙ HERO (без изменений, естественный старт прокрутки) === */}
        <section
          aria-label="Вариант B — Editorial Motion, первый экран"
          className="hero-shell relative flex w-full flex-col overflow-hidden pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          <HeroGridOverlay
            titleBlockRef={titleBlockRef}
            slotRef={slotRef}
            descBlockRef={descBlockRef}
            footerBlockRef={footerBlockRef}
            ctaRef={ctaRef}
            onSelectSection={handleSelectSection}
            slotChildren={
              <div className="h-full w-full bg-sand">
                <HeroPicture />
              </div>
            }
          />
        </section>

        {/* === РАЗВОРОТ I: Асимметричный контраст масштабов (Ivory) === */}
        <section
          id="about"
          ref={spread1Ref}
          aria-label="Разворот I — Свет и тишина"
          className="border-t border-espresso/12 bg-ivory px-5 py-20 sm:px-8 md:px-12 lg:px-14 lg:py-32 xl:px-20"
        >
          <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Левая колонка: редакционная типографика + малая контрастная вставка зёрен */}
            <div className="flex flex-col justify-between lg:col-span-5 lg:pt-8">
              <div ref={spread1TypeRef}>
                <div className="mb-6 flex items-center gap-3">
                  <span className="font-serif text-[15px] italic text-mocha-ink">
                    I.
                  </span>
                  <span className="h-px w-8 bg-mocha/60" aria-hidden="true" />
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                    Архитектура ритуала
                  </span>
                </div>

                <h2 className="font-serif text-[clamp(2.5rem,6.4vw,4.75rem)] font-normal leading-[0.98] tracking-[-0.026em] text-noir">
                  Свет, пар и{" "}
                  <span className="block italic text-espresso">
                    тишина утра<span className="not-italic text-mocha">.</span>
                  </span>
                </h2>

                <p className="mt-6 max-w-[36ch] text-[15px] leading-[1.7] text-espresso/84">
                  Мы строим вкус как архитектурную композицию: без лишнего
                  шума, с вниманием к каждому миллиметру помола и температуре
                  воды.
                </p>
              </div>

              {/* Малый контрастный кадр обжаренных зёрен (контраст масштабов с большим портретом справа) */}
              <div
                ref={beansFloatRef}
                className="mt-12 w-[78%] self-end border-t border-espresso/14 pt-6 sm:w-[62%] lg:mt-24 lg:w-[74%] lg:self-start"
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden border border-espresso/12 bg-sand/55">
                  {editorialMediaReady && (
                    <picture className="block h-full w-full">
                      <source
                        media="(min-width: 1024px)"
                        type="image/avif"
                        srcSet={assetPath("/images/finalists/beans-desktop.avif")}
                      />
                      <source
                        media="(min-width: 1024px)"
                        type="image/webp"
                        srcSet={assetPath("/images/finalists/beans-desktop.webp")}
                      />
                      <source
                        type="image/avif"
                        srcSet={assetPath("/images/finalists/beans-mobile.avif")}
                      />
                      <img
                        src={assetPath("/images/finalists/beans-mobile.webp")}
                        alt="Свежеобжаренные зёрна спешелти-арабики малого лота"
                        width={720}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </picture>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-[10.5px] uppercase tracking-[0.2em] text-mocha-ink">
                  <span>Микролот · Эфиопия</span>
                  <span>Светлая обжарка</span>
                </div>
              </div>
            </div>

            {/* Правая колонка: высокий монументальный портрет бариста с маской раскрытия */}
            <div className="lg:col-span-6 lg:col-start-7">
              <div
                ref={baristaMaskRef}
                className="relative aspect-[4/5] w-full overflow-hidden border border-espresso/12 bg-sand/55 lg:aspect-[3/4]"
              >
                <div ref={baristaImgRef} className="h-full w-full">
                  {editorialMediaReady && (
                    <picture className="block h-full w-full">
                      <source
                        media="(min-width: 1024px)"
                        type="image/avif"
                        srcSet={assetPath("/images/finalists/barista-desktop.avif")}
                      />
                      <source
                        media="(min-width: 1024px)"
                        type="image/webp"
                        srcSet={assetPath("/images/finalists/barista-desktop.webp")}
                      />
                      <source
                        type="image/avif"
                        srcSet={assetPath("/images/finalists/barista-mobile.avif")}
                      />
                      <img
                        src={assetPath("/images/finalists/barista-mobile.webp")}
                        alt="Бариста NOIR выполняет ручной пролив воронки в направленном свете"
                        width={1080}
                        height={1446}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center"
                      />
                    </picture>
                  )}
                </div>
              </div>
              <div className="mt-3.5 flex items-baseline justify-between gap-4 border-b border-espresso/10 pb-3 text-[11px] uppercase tracking-[0.18em] text-espresso/64">
                <span>Ручной пролив · 93 °C</span>
                <span>01 / 03</span>
              </div>
            </div>
          </div>
        </section>

        {/* === РАЗВОРОТ II: Плавный переход Ivory → Espresso + панорамное полотно === */}
        <section
          ref={espressoSpreadRef}
          aria-label="Разворот II — Алхимия экстракции"
          className="border-y border-espresso/15 bg-espresso px-5 py-24 text-ivory sm:px-8 md:px-12 lg:px-14 lg:py-36 xl:px-20"
        >
          <div className="mx-auto max-w-[1380px]">
            <div
              ref={statementRef}
              className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-8">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-sand/85">
                  II · Экстракция и глубина
                </p>
                <h2 className="mt-4 font-serif text-[clamp(2.5rem,6.2vw,5.1rem)] font-normal leading-[0.98] tracking-[-0.025em]">
                  Обычный день.{" "}
                  <span className="block italic text-sand">
                    Необыкновенный вкус
                    <span className="not-italic text-mocha">.</span>
                  </span>
                </h2>
              </div>

              <div className="border-l border-ivory/20 pl-5 lg:col-span-4">
                <p className="text-[14.5px] leading-[1.68] opacity-85">
                  В момент экстракции светлая кремовая палитра уступает место
                  глубокому оттенку эспрессо — так раскрывается плотное тело
                  напитка.
                </p>
              </div>
            </div>

            {/* Широкое панорамное полотно с горизонтальной маской раскрытия */}
            <div
              ref={extractionMaskRef}
              className="mt-12 aspect-[16/10] w-full overflow-hidden border border-ivory/15 bg-noir/40 lg:mt-16 lg:aspect-[21/9]"
            >
              <div ref={extractionImgRef} className="h-full w-full">
                {editorialMediaReady && (
                  <picture className="block h-full w-full">
                    <source
                      media="(min-width: 1024px)"
                      type="image/avif"
                      srcSet={assetPath("/images/finalists/extraction-desktop.avif")}
                    />
                    <source
                      media="(min-width: 1024px)"
                      type="image/webp"
                      srcSet={assetPath("/images/finalists/extraction-desktop.webp")}
                    />
                    <source
                      type="image/avif"
                      srcSet={assetPath("/images/finalists/extraction-mobile.avif")}
                    />
                    <img
                      src={assetPath("/images/finalists/extraction-mobile.webp")}
                      alt="Золотая экстракция двойного эспрессо с плотной бархатной крема"
                      width={1280}
                      height={956}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                )}
              </div>
            </div>

            {/* Архитектурная линейка параметров */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ivory/16 pt-6 text-left">
              <div>
                <p className="font-serif text-[clamp(1.6rem,3.2vw,2.6rem)] leading-none text-ivory">
                  93 °C
                </p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-sand/78">
                  Вода
                </p>
              </div>
              <div>
                <p className="font-serif text-[clamp(1.6rem,3.2vw,2.6rem)] leading-none text-ivory">
                  9 bar
                </p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-sand/78">
                  Давление
                </p>
              </div>
              <div>
                <p className="font-serif text-[clamp(1.6rem,3.2vw,2.6rem)] leading-none text-ivory">
                  28 сек
                </p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-sand/78">
                  Экстракция
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* === РАЗВОРОТ III: Тёплый Sand → плавный возврат к Ivory перед меню === */}
        <section
          id="space"
          ref={sandSpreadRef}
          aria-label="Разворот III — Материальность пространства"
          className="bg-sand px-5 py-20 sm:px-8 md:px-12 lg:px-14 lg:py-32 xl:px-20"
        >
          <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Смещённый влево крупный архитектурный кадр */}
            <div className="lg:col-span-8">
              <div
                ref={archMaskRef}
                className="relative aspect-[16/10] w-full overflow-hidden border border-espresso/14 bg-ivory/60"
              >
                <div ref={archImgRef} className="h-full w-full">
                  {editorialMediaReady && (
                    <picture className="block h-full w-full">
                      <source
                        media="(min-width: 1024px)"
                        type="image/avif"
                        srcSet={assetPath("/images/finalists/architecture-desktop.avif")}
                      />
                      <source
                        media="(min-width: 1024px)"
                        type="image/webp"
                        srcSet={assetPath("/images/finalists/architecture-desktop.webp")}
                      />
                      <source
                        type="image/avif"
                        srcSet={assetPath("/images/finalists/architecture-mobile.avif")}
                      />
                      <img
                        src={assetPath("/images/finalists/architecture-mobile.webp")}
                        alt="Интерьер NOIR COFFEE из натурального камня, тёплого дерева и мягкого рассеянного света"
                        width={1360}
                        height={765}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center"
                      />
                    </picture>
                  )}
                </div>
              </div>
            </div>

            {/* Правая колонка с глубоким воздухом и 1px вертикальной осью */}
            <div
              ref={archNoteRef}
              className="lg:col-span-4 lg:border-l lg:border-espresso/15 lg:pl-10"
            >
              <p className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                III · Пространство
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2.2rem,4.6vw,3.6rem)] font-normal leading-[1.03] tracking-[-0.022em] text-noir">
                Камень, дерево и{" "}
                <span className="italic text-espresso">
                  мягкий свет<span className="not-italic text-mocha">.</span>
                </span>
              </h2>
              <p className="mt-5 max-w-[34ch] text-[15px] leading-[1.68] text-espresso/85">
                Место, созданное для короткой паузы посреди города. Ниже —
                сезонная карта напитков NOIR.
              </p>
              <div className="mt-8 h-px w-16 bg-mocha/65" aria-hidden="true" />
              <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-espresso/68">
                Ежедневно · 08:00 — 22:00
              </p>
            </div>
          </div>
        </section>

        <DemoMenuSection currentSlug="editorial-motion" menuRef={menuAnchorRef} />
      </main>

      <MobileBottomNav
        activeSection={activeSection}
        visible={showBottomNav}
        onSelectSection={handleSelectSection}
      />
      <StatusToast
        message={statusMessage}
        hidden={mobileMenuOpen}
        onClose={() => setStatusMessage(null)}
      />
    </div>
  );
}
