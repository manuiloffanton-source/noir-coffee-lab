"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DemoMenuSection } from "@/components/shared/DemoMenuSection";
import { Header, type NavItem } from "@/components/shared/Header";
import { HeroGridOverlay } from "@/components/shared/HeroGridOverlay";
import { HeroPicture } from "@/components/shared/HeroPicture";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { StatusToast } from "@/components/shared/StatusToast";
import { assetPath } from "@/lib/assetPath";
import { computeSlotGeometry } from "@/lib/heroGeometry";

/**
 * Вариант A — Cinematic Luxury (/cinematic-luxury/).
 * Эволюция Cinematic Expansion:
 * - Desktop: безупречное полноэкранное раскрытие кадра на чистом GPU (clip-path + transform),
 *   поэтапное растворение элементов Hero, ультра-деликатное приближение (1 → 1.085) без потери
 *   резкости и мягкий кремовый dissolve-выход к светлому меню.
 * - Mobile: самостоятельный нативный сценарий БЕЗ жёсткой фиксации секций (pin: false) —
 *   естественный скролл Safari iOS, полноширинная вертикальная кино-витрина на уже закэшированном
 *   кадре (0 лишних КБ) и мягкий переход в #menu.
 */
export function CinematicLuxuryExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const mediaStageRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const exitGlowRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const footerBlockRef = useRef<HTMLDivElement | null>(null);
  const phraseWrapRef = useRef<HTMLDivElement | null>(null);
  const phraseEyebrowRef = useRef<HTMLDivElement | null>(null);
  const phraseLine1Ref = useRef<HTMLSpanElement | null>(null);
  const phraseLine2Ref = useRef<HTMLSpanElement | null>(null);
  const phraseRuleRef = useRef<HTMLSpanElement | null>(null);
  const phraseMetaRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const menuAnchorRef = useRef<HTMLElement | null>(null);

  // Рефы для самостоятельной мобильной кино-витрины (без pin)
  const mobileCinemaRef = useRef<HTMLElement | null>(null);
  const mobileCinemaMaskRef = useRef<HTMLDivElement | null>(null);
  const mobileCinemaImgRef = useRef<HTMLImageElement | null>(null);
  const mobilePhraseRef = useRef<HTMLDivElement | null>(null);

  const syncStaticSlotPosition = useCallback(() => {
    const stageEl = stageRef.current;
    const slotEl = slotRef.current;
    const mediaStageEl = mediaStageRef.current;
    const mediaInnerEl = mediaInnerRef.current;
    if (!stageEl || !slotEl || !mediaStageEl || !mediaInnerEl) return null;

    const geom = computeSlotGeometry(stageEl, slotEl);
    mediaStageEl.style.clipPath = geom.clipInitial;
    mediaInnerEl.style.transform = `translate3d(${geom.dx.toFixed(1)}px, ${geom.dy.toFixed(1)}px, 0) scale(${geom.scaleInitial.toFixed(4)})`;
    return geom;
  }, []);

  useLayoutEffect(() => {
    syncStaticSlotPosition();
  }, [syncStaticSlotPosition]);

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

      const stageEl = stageRef.current;
      const slotEl = slotRef.current;
      const mediaStageEl = mediaStageRef.current;
      const mediaInnerEl = mediaInnerRef.current;
      const veilEl = veilRef.current;
      const exitGlowEl = exitGlowRef.current;
      const titleEl = titleBlockRef.current;
      const descEl = descBlockRef.current;
      const footerEl = footerBlockRef.current;
      const phraseWrapEl = phraseWrapRef.current;
      const phraseEyebrowEl = phraseEyebrowRef.current;
      const phraseL1El = phraseLine1Ref.current;
      const phraseL2El = phraseLine2Ref.current;
      const phraseRuleEl = phraseRuleRef.current;
      const phraseMetaEl = phraseMetaRef.current;

      if (
        !stageEl ||
        !slotEl ||
        !mediaStageEl ||
        !mediaInnerEl ||
        !veilEl ||
        !exitGlowEl ||
        !titleEl ||
        !descEl ||
        !phraseWrapEl ||
        !phraseL1El ||
        !phraseL2El
      ) {
        return;
      }

      const toggleWillChange = (active: boolean) => {
        mediaStageEl.classList.toggle("is-animating-cinema", active);
        mediaInnerEl.classList.toggle("is-animating-cinema", active);
      };

      const matchMedia = gsap.matchMedia();
      mm = matchMedia;

      // === DESKTOP: эталонный кинематографичный GPU-переход с безупречным ритмом ===
      matchMedia.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          let geom = computeSlotGeometry(stageEl, slotEl);

          gsap.set(mediaStageEl, { clipPath: geom.clipInitial });
          gsap.set(mediaInnerEl, {
            x: geom.dx,
            y: geom.dy,
            scale: geom.scaleInitial,
            force3D: true,
          });
          gsap.set(slotEl, { opacity: 1 });
          gsap.set(veilEl, { opacity: 0 });
          gsap.set(exitGlowEl, { opacity: 0 });
          gsap.set(phraseWrapEl, { autoAlpha: 0 });
          if (phraseEyebrowEl) gsap.set(phraseEyebrowEl, { y: 12, opacity: 0 });
          gsap.set([phraseL1El, phraseL2El], { yPercent: 108, opacity: 0 });
          if (phraseRuleEl)
            gsap.set(phraseRuleEl, { scaleX: 0, transformOrigin: "left center" });
          if (phraseMetaEl) gsap.set(phraseMetaEl, { y: 10, opacity: 0 });

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: stageEl,
              start: "top top",
              end: "+=155%",
              pin: true,
              pinSpacing: true,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefreshInit: () => {
                geom = computeSlotGeometry(stageEl, slotEl);
              },
              onRefresh: (self) => {
                if (self.progress < 0.001) {
                  gsap.set(mediaStageEl, { clipPath: geom.clipInitial });
                  gsap.set(mediaInnerEl, {
                    x: geom.dx,
                    y: geom.dy,
                    scale: geom.scaleInitial,
                  });
                }
              },
              onEnter: () => toggleWillChange(true),
              onEnterBack: () => toggleWillChange(true),
              onLeave: () => {
                toggleWillChange(false);
                if (headerRef.current) {
                  gsap.to(headerRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.35,
                    ease: "power2.out",
                    overwrite: "auto",
                  });
                }
              },
              onLeaveBack: () => {
                toggleWillChange(false);
                if (headerRef.current) {
                  gsap.to(headerRef.current, {
                    opacity: 1,
                    y: 0,
                    duration: 0.28,
                    ease: "power2.out",
                    overwrite: "auto",
                  });
                }
              },
            },
          });

          // 1. Поэтапное спокойное растворение типографики первого экрана (без «рывкового» исчезновения)
          if (footerEl) {
            tl.to(
              footerEl,
              { opacity: 0, y: 10, duration: 0.14, ease: "power2.out" },
              0
            );
          }
          tl.to(
            descEl,
            { opacity: 0, y: -18, duration: 0.18, ease: "power2.out" },
            0.02
          );
          tl.to(
            [titleEl, slotEl],
            { opacity: 0, y: -24, duration: 0.2, ease: "power2.out" },
            0.04
          );

          if (headerRef.current) {
            tl.to(
              headerRef.current,
              { opacity: 0, y: -10, duration: 0.18, ease: "power2.out" },
              0.06
            );
            tl.to(
              headerRef.current,
              { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" },
              0.84
            );
          }

          // 2. Бесшовное расширение фотографии на весь экран на чистом GPU
          tl.fromTo(
            mediaStageEl,
            { clipPath: () => geom.clipInitial },
            {
              clipPath: "inset(0px 0px 0px 0px)",
              duration: 0.42,
              ease: "power2.inOut",
            },
            0.02
          );

          tl.fromTo(
            mediaInnerEl,
            {
              x: () => geom.dx,
              y: () => geom.dy,
              scale: () => geom.scaleInitial,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              duration: 0.44,
              ease: "power2.inOut",
              force3D: true,
            },
            0.02
          );

          // 3. Сдержанное кинематографичное приближение без потери резкости (1 → 1.085)
          tl.to(
            mediaInnerEl,
            {
              scale: 1.085,
              y: -10,
              duration: 0.46,
              ease: "power1.inOut",
              force3D: true,
            },
            0.44
          );

          // 4. Многослойная светотеневая вуаль для премиальной читаемости типографики
          tl.to(veilEl, { opacity: 1, duration: 0.26, ease: "power2.out" }, 0.38);

          // 5. Выразительная фирменная типографика с масочным раскрытием
          tl.set(phraseWrapEl, { autoAlpha: 1 }, 0.42);
          if (phraseEyebrowEl) {
            tl.to(
              phraseEyebrowEl,
              { y: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
              0.44
            );
          }
          tl.to(
            phraseL1El,
            { yPercent: 0, opacity: 1, duration: 0.2, ease: "power3.out" },
            0.47
          );
          tl.to(
            phraseL2El,
            { yPercent: 0, opacity: 1, duration: 0.22, ease: "power3.out" },
            0.54
          );
          if (phraseRuleEl) {
            tl.to(
              phraseRuleEl,
              { scaleX: 1, duration: 0.2, ease: "power2.out" },
              0.61
            );
          }
          if (phraseMetaEl) {
            tl.to(
              phraseMetaEl,
              { y: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
              0.65
            );
          }

          // 6. Мягкий световой dissolve у нижней кромки перед светлым #menu (убирает резкую отсечку)
          tl.to(
            exitGlowEl,
            { opacity: 1, duration: 0.18, ease: "power1.inOut" },
            0.82
          );
        }
      );

      // === MOBILE: самостоятельный нативный сценарий БЕЗ фиксации (pin: false) ===
      matchMedia.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          syncStaticSlotPosition();

          const mSection = mobileCinemaRef.current;
          const mMask = mobileCinemaMaskRef.current;
          const mImg = mobileCinemaImgRef.current;
          const mPhrase = mobilePhraseRef.current;
          if (!mSection || !mMask || !mImg || !mPhrase) return;

          gsap.fromTo(
            mMask,
            { clipPath: "inset(8% 5% 0% 5%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: mSection,
                start: "top 92%",
                end: "top 24%",
                scrub: 0.4,
              },
            }
          );

          gsap.fromTo(
            mImg,
            { scale: 1.0, yPercent: -2 },
            {
              scale: 1.06,
              yPercent: 2,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: mSection,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.45,
              },
            }
          );

          gsap.fromTo(
            mPhrase,
            { y: 24, opacity: 0.15 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: mPhrase,
                start: "top 92%",
                end: "top 58%",
                scrub: 0.4,
              },
            }
          );
        }
      );

      const onResize = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          syncStaticSlotPosition();
          ScrollTrigger.refresh();
        }, 160);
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
      syncStaticSlotPosition();
    };
  }, [syncStaticSlotPosition]);

  useEffect(() => {
    if (mobileMenuOpen && headerRef.current) {
      headerRef.current.style.opacity = "1";
      headerRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  }, [mobileMenuOpen]);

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
        {/* === УТВЕРЖДЁННЫЙ HERO + DESKTOP CINEMATIC LUXURY === */}
        <section
          ref={stageRef}
          aria-label="Вариант A — Cinematic Luxury"
          className="hero-shell relative flex w-full flex-col overflow-hidden pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          <div
            ref={mediaStageRef}
            className="cinema-media-stage pointer-events-none absolute inset-0 z-10 overflow-hidden bg-sand"
          >
            <div ref={mediaInnerRef} className="cinema-media-inner relative h-full w-full">
              <HeroPicture />
            </div>

            {/* Благородная многослойная светотеневая вуаль (только в полноэкранной desktop-фазе) */}
            <div
              ref={veilRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,19,17,0.14) 0%, rgba(20,19,17,0.04) 36%, rgba(34,24,18,0.52) 76%, rgba(20,19,17,0.78) 100%)",
              }}
            />

            {/* Мягкий кремовый dissolve у нижней кромки к светлой секции меню */}
            <div
              ref={exitGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] opacity-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(244,240,231,0) 0%, rgba(244,240,231,0.28) 65%, rgba(244,240,231,0.92) 100%)",
              }}
            />
          </div>

          <HeroGridOverlay
            titleBlockRef={titleBlockRef}
            slotRef={slotRef}
            descBlockRef={descBlockRef}
            footerBlockRef={footerBlockRef}
            ctaRef={ctaRef}
            onSelectSection={handleSelectSection}
          />

          {/* Фирменная типографика поверх полноэкранного кадра (Desktop) */}
          <div
            ref={phraseWrapRef}
            className="pointer-events-none invisible absolute inset-0 z-30 hidden flex-col justify-end px-14 pb-20 opacity-0 lg:flex xl:px-20 xl:pb-24"
          >
            <div className="max-w-[820px]">
              <div
                ref={phraseEyebrowRef}
                className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-sand/90"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
                <span className="h-px w-8 bg-sand/55" aria-hidden="true" />
                <span>NOIR COFFEE · Ритуал тишины</span>
              </div>

              <p className="font-serif text-[clamp(3.6rem,5.2vw,5.6rem)] font-normal leading-[1.0] tracking-[-0.022em] text-ivory">
                <span className="noir-mask">
                  <span ref={phraseLine1Ref} className="block">
                    Обычный день.
                  </span>
                </span>
                <span className="noir-mask">
                  <span ref={phraseLine2Ref} className="block italic text-sand">
                    Необыкновенный вкус
                    <span className="not-italic text-mocha">.</span>
                  </span>
                </span>
              </p>

              <span
                ref={phraseRuleRef}
                aria-hidden="true"
                className="mt-7 block h-px w-[220px] bg-ivory/35"
              />

              <div
                ref={phraseMetaRef}
                className="mt-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-ivory/82"
              >
                <span>Далее — карта напитков</span>
              </div>
            </div>
          </div>
        </section>

        {/* === САМОСТОЯТЕЛЬНАЯ МОБИЛЬНАЯ КИНО-ВИТРИНА (естественный скролл без pin, 0 лишних КБ) === */}
        <section
          ref={mobileCinemaRef}
          aria-label="Мобильный кинематографичный переход"
          className="relative border-t border-espresso/12 bg-ivory pt-2 pb-12 lg:hidden"
        >
          <div
            ref={mobileCinemaMaskRef}
            className="relative mx-auto aspect-[4/5] w-full max-w-[680px] overflow-hidden bg-sand"
          >
            <picture className="block h-full w-full">
              <source
                type="image/avif"
                srcSet={`${assetPath("/images/hero-cappuccino-mobile-640.avif")} 640w, ${assetPath("/images/hero-cappuccino-mobile-1080.avif")} 1080w`}
                sizes="100vw"
              />
              <img
                ref={mobileCinemaImgRef}
                src={assetPath("/images/hero-cappuccino-mobile.webp")}
                alt=""
                width={1080}
                height={1860}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </picture>

            {/* Мягкий светотеневой градиент + плавный переход к Ivory снизу */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,19,17,0.06) 0%, rgba(20,19,17,0.16) 45%, rgba(20,19,17,0.74) 84%, rgba(20,19,17,0.86) 100%)",
              }}
            />

            <div
              ref={mobilePhraseRef}
              className="absolute inset-x-0 bottom-0 z-10 px-6 pb-8 sm:px-10 sm:pb-10"
            >
              <div className="mb-3.5 flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.26em] text-sand/90">
                <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
                <span>NOIR COFFEE</span>
              </div>
              <p className="font-serif text-[clamp(2.25rem,8.4vw,3.3rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ivory">
                Обычный день.
                <span className="block italic text-sand">
                  Необыкновенный вкус
                  <span className="not-italic text-mocha">.</span>
                </span>
              </p>
              <div className="mt-4 h-px w-24 bg-ivory/35" aria-hidden="true" />
              <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-ivory/80">
                Далее — карта напитков
              </p>
            </div>
          </div>
        </section>

        {/* Статичный fallback для Desktop + prefers-reduced-motion */}
        <section
          aria-label="Философия вкуса"
          className="hidden border-t border-espresso/12 bg-ivory px-5 py-16 lg:motion-reduce:block lg:px-14 lg:py-24 xl:px-20"
        >
          <p className="font-serif text-[clamp(2.4rem,5vw,4.4rem)] font-normal leading-[1.04] tracking-[-0.02em] text-noir">
            Обычный день.{" "}
            <span className="italic text-espresso">
              Необыкновенный вкус<span className="not-italic text-mocha">.</span>
            </span>
          </p>
        </section>

        <DemoMenuSection currentSlug="cinematic-luxury" menuRef={menuAnchorRef} />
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
