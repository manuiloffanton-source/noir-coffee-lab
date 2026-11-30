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
 * Концепция 05 — Living Editorial.
 * Журнальный арт-дирекшн без 3D и без жёсткого пина Hero:
 * асимметричные сетки, маски раскрытия крупных фотографий (clip-path),
 * тонкий параллакс и плавная хореография цвета Ivory → Espresso → Ivory.
 */
export function LivingEditorialExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const footerBlockRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const menuAnchorRef = useRef<HTMLElement | null>(null);

  // Рефы журнальной хореографии
  const editorialRootRef = useRef<HTMLDivElement | null>(null);
  const espressoBandRef = useRef<HTMLElement | null>(null);
  const baristaMaskRef = useRef<HTMLDivElement | null>(null);
  const baristaImgRef = useRef<HTMLDivElement | null>(null);
  const extractionMaskRef = useRef<HTMLDivElement | null>(null);
  const extractionImgRef = useRef<HTMLDivElement | null>(null);
  const archMaskRef = useRef<HTMLDivElement | null>(null);
  const archImgRef = useRef<HTMLDivElement | null>(null);
  const quoteRef = useRef<HTMLDivElement | null>(null);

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

      const espressoEl = espressoBandRef.current;
      const baristaMask = baristaMaskRef.current;
      const baristaImg = baristaImgRef.current;
      const extractionMask = extractionMaskRef.current;
      const extractionImg = extractionImgRef.current;
      const archMask = archMaskRef.current;
      const archImg = archImgRef.current;
      const quoteEl = quoteRef.current;

      if (
        !espressoEl ||
        !baristaMask ||
        !baristaImg ||
        !extractionMask ||
        !extractionImg ||
        !archMask ||
        !archImg
      ) {
        return;
      }

      const setupEditorial = (isDesktop: boolean) => {
        // 1. Раскрытие кадра бариста через вертикальную маску + параллакс внутри кадра
        gsap.fromTo(
          baristaMask,
          { clipPath: "inset(16% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: baristaMask,
              start: "top 88%",
              end: "top 32%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          baristaImg,
          { yPercent: isDesktop ? -6 : -3, scale: 1.08 },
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

        if (quoteEl) {
          gsap.fromTo(
            quoteEl,
            { y: isDesktop ? 36 : 20, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: quoteEl,
                start: "top 88%",
                end: "top 48%",
                scrub: 0.45,
              },
            }
          );
        }

        // 2. Плавная цветовая хореография Ivory -> Espresso (#34231C) -> Ivory
        gsap.fromTo(
          espressoEl,
          { backgroundColor: "#F4F0E7", color: "#141311" },
          {
            backgroundColor: "#34231C",
            color: "#F4F0E7",
            ease: "none",
            scrollTrigger: {
              trigger: espressoEl,
              start: "top 82%",
              end: "top 30%",
              scrub: 0.5,
            },
          }
        );

        // Горизонтальная журнальная шторка для кадра экстракции
        gsap.fromTo(
          extractionMask,
          { clipPath: "inset(0% 10% 0% 10%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: extractionMask,
              start: "top 86%",
              end: "top 34%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          extractionImg,
          { yPercent: isDesktop ? -5 : -3, scale: 1.07 },
          {
            yPercent: isDesktop ? 5 : 3,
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

        // 3. Маска раскрытия архитектурного кадра на светлом Ivory
        gsap.fromTo(
          archMask,
          { clipPath: "inset(14% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: archMask,
              start: "top 88%",
              end: "top 34%",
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
      };

      const matchMedia = gsap.matchMedia();
      mm = matchMedia;

      matchMedia.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => setupEditorial(true)
      );
      matchMedia.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => setupEditorial(false)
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
    <div ref={editorialRootRef} className="relative bg-ivory text-noir">
      <Header
        headerRef={headerRef}
        menuOpen={mobileMenuOpen}
        activeSection={activeSection}
        onMenuOpenChange={setMobileMenuOpen}
        onSelectSection={handleSelectSection}
      />

      <main id="hero">
        {/* Утверждённый первый экран — без принудительного пина, естественный журнальный старт */}
        <section
          aria-label="05 Living Editorial — первый экран NOIR COFFEE"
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

        {/* Глава I — Светлая журнальная асимметрия (Ivory) */}
        <section
          id="about"
          aria-label="Глава I — Тишина утра"
          className="border-t border-espresso/12 bg-ivory px-5 py-20 sm:px-8 md:px-12 lg:px-14 lg:py-32 xl:px-20"
        >
          <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div ref={quoteRef} className="lg:col-span-5">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
                <span className="h-px w-6 bg-mocha/65" aria-hidden="true" />
                <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                  Глава 01 · Ритм
                </span>
              </div>

              <h2 className="font-serif text-[clamp(2.4rem,6vw,4.5rem)] font-normal leading-[1.0] tracking-[-0.024em] text-noir">
                Тишина утра.{" "}
                <span className="block italic text-espresso">
                  Ритуал без спешки
                  <span className="not-italic text-mocha">.</span>
                </span>
              </h2>

              <p className="mt-6 max-w-[38ch] text-[15px] leading-[1.68] text-espresso/85">
                Вместо громких эффектов — выверенная типографика, воздух и
                тактильный свет. Каждая чашка собирается вручную в спокойном
                ритме, где слышно зерно и пар.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-espresso/12 pt-6">
                <div>
                  <p className="font-serif text-[32px] leading-none text-noir">
                    93 °C
                  </p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-mocha-ink">
                    Температура воды
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[32px] leading-none text-noir">
                    28 сек
                  </p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-mocha-ink">
                    Экстракция эспрессо
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                ref={baristaMaskRef}
                className="relative aspect-[4/3] w-full overflow-hidden border border-espresso/12 bg-sand/50 lg:aspect-[16/11]"
              >
                <div ref={baristaImgRef} className="h-full w-full">
                  <picture className="block h-full w-full">
                    <source
                      type="image/avif"
                      srcSet={assetPath("/images/editorial/editorial-barista.avif")}
                    />
                    <img
                      src={assetPath("/images/editorial/editorial-barista.webp")}
                      alt="Бариста NOIR COFFEE готовит фильтр-кофе в направленном утреннем свете"
                      width={1400}
                      height={960}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                </div>
              </div>
              <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-espresso/62">
                Ручная экстракция · Утренний свет в зале NOIR
              </p>
            </div>
          </div>
        </section>

        {/* Глава II — Плавный цветовой переход в глубокий Espresso (#34231C) */}
        <section
          ref={espressoBandRef}
          aria-label="Глава II — Глубина экстракции"
          className="border-y border-espresso/15 bg-espresso px-5 py-20 text-ivory sm:px-8 md:px-12 lg:px-14 lg:py-32 xl:px-20"
        >
          <div className="mx-auto max-w-[1380px]">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-sand/85">
                  Глава 02 · Экстракция
                </p>
                <h2 className="mt-4 font-serif text-[clamp(2.3rem,5.8vw,4.3rem)] font-normal leading-[1.02] tracking-[-0.024em]">
                  Контраст света и{" "}
                  <span className="italic text-sand">
                    глубины<span className="not-italic text-mocha">.</span>
                  </span>
                </h2>
              </div>
              <p className="max-w-[40ch] text-[15px] leading-[1.68] opacity-85 lg:col-span-5 lg:justify-self-end">
                Светлая палитра Ivory уступает место тёплому Espresso ровно в
                тот момент, когда в кадре появляется плотная крема свежего
                эспрессо.
              </p>
            </div>

            <div
              ref={extractionMaskRef}
              className="mt-10 aspect-[16/10] w-full overflow-hidden border border-ivory/15 bg-noir/40 lg:mt-14 lg:aspect-[21/10]"
            >
              <div ref={extractionImgRef} className="h-full w-full">
                <picture className="block h-full w-full">
                  <source
                    type="image/avif"
                    srcSet={assetPath("/images/editorial/editorial-extraction.avif")}
                  />
                  <img
                    src={assetPath("/images/editorial/editorial-extraction.webp")}
                    alt="Макро-экстракция эспрессо с золотой бархатной крема"
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                </picture>
              </div>
            </div>
          </div>
        </section>

        {/* Глава III — Возврат к светлому пространству Ivory перед картой напитков */}
        <section
          id="space"
          aria-label="Глава III — Пространство"
          className="bg-ivory px-5 py-20 sm:px-8 md:px-12 lg:px-14 lg:py-28 xl:px-20"
        >
          <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div
                ref={archMaskRef}
                className="relative aspect-[4/3] w-full overflow-hidden border border-espresso/12 bg-sand/50 lg:aspect-[16/11]"
              >
                <div ref={archImgRef} className="h-full w-full">
                  <picture className="block h-full w-full">
                    <source
                      type="image/avif"
                      srcSet={assetPath("/images/editorial/editorial-architecture.avif")}
                    />
                    <img
                      src={assetPath("/images/editorial/editorial-architecture.webp")}
                      alt="Минималистичная архитектура кофейни NOIR COFFEE с натуральным камнем и деревом"
                      width={1400}
                      height={960}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
                <span className="h-px w-6 bg-mocha/65" aria-hidden="true" />
                <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                  Глава 03 · Пространство
                </span>
              </div>

              <h2 className="font-serif text-[clamp(2.2rem,5.2vw,3.9rem)] font-normal leading-[1.03] tracking-[-0.022em] text-noir">
                Камень, дерево и{" "}
                <span className="italic text-espresso">
                  спокойный свет<span className="not-italic text-mocha">.</span>
                </span>
              </h2>

              <p className="mt-5 max-w-[38ch] text-[15px] leading-[1.68] text-espresso/85">
                Сдержанная архитектура, в которой ничего не отвлекает от вкуса.
                Дальше — наша карта напитков.
              </p>
            </div>
          </div>
        </section>

        <DemoMenuSection currentSlug="living-editorial" menuRef={menuAnchorRef} />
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
