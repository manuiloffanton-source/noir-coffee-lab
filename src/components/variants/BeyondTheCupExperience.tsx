"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  CinematicVideoLayer,
  type CinematicVideoHandle,
} from "@/components/shared/CinematicVideoLayer";
import { DemoMenuSection } from "@/components/shared/DemoMenuSection";
import { Header, type NavItem } from "@/components/shared/Header";
import { HeroGridOverlay } from "@/components/shared/HeroGridOverlay";
import { HeroPicture } from "@/components/shared/HeroPicture";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { StatusToast } from "@/components/shared/StatusToast";
import { assetPath } from "@/lib/assetPath";
import { computeSlotGeometry } from "@/lib/heroGeometry";

/**
 * Концепция 02 — Beyond the Cup.
 * Непрерывный match-cut переход от утверждённой чашки к макросъёмке латте-арта
 * и радиальному погружению в живую текстуру кофейной крема (без ложного вращения перспективы).
 * Включает готовый слой CinematicVideoLayer для drop-in подключения image-to-video ролика.
 */
export function BeyondTheCupExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  // Лениво монтируем макро-слои после первого кадра, чтобы не конкурировать с LCP Hero
  const [macroReady, setMacroReady] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const mediaStageRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const macroLatteLayerRef = useRef<HTMLDivElement | null>(null);
  const macroLatteImgRef = useRef<HTMLDivElement | null>(null);
  const swirlMaskRef = useRef<HTMLDivElement | null>(null);
  const swirlInnerRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const footerBlockRef = useRef<HTMLDivElement | null>(null);
  const phraseWrapRef = useRef<HTMLDivElement | null>(null);
  const phraseLine1Ref = useRef<HTMLSpanElement | null>(null);
  const phraseLine2Ref = useRef<HTMLSpanElement | null>(null);
  const phraseMetaRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<CinematicVideoHandle | null>(null);
  const menuAnchorRef = useRef<HTMLElement | null>(null);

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
    setIsMobileViewport(window.innerWidth < 1024);
    syncStaticSlotPosition();
  }, [syncStaticSlotPosition]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Подгружаем макро-слои строго по первому взаимодействию/скроллу — 0 лишних байт до старта анимации
  useEffect(() => {
    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      setMacroReady(true);
    };

    const opts = { passive: true, once: true } as const;
    window.addEventListener("scroll", activate, opts);
    window.addEventListener("wheel", activate, opts);
    window.addEventListener("touchstart", activate, opts);

    return () => {
      window.removeEventListener("scroll", activate);
      window.removeEventListener("wheel", activate);
      window.removeEventListener("touchstart", activate);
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

      const stageEl = stageRef.current;
      const slotEl = slotRef.current;
      const mediaStageEl = mediaStageRef.current;
      const mediaInnerEl = mediaInnerRef.current;
      const macroLayerEl = macroLatteLayerRef.current;
      const macroImgEl = macroLatteImgRef.current;
      const swirlMaskEl = swirlMaskRef.current;
      const swirlInnerEl = swirlInnerRef.current;
      const veilEl = veilRef.current;
      const titleEl = titleBlockRef.current;
      const descEl = descBlockRef.current;
      const footerEl = footerBlockRef.current;
      const phraseWrapEl = phraseWrapRef.current;
      const phraseL1El = phraseLine1Ref.current;
      const phraseL2El = phraseLine2Ref.current;
      const phraseMetaEl = phraseMetaRef.current;

      if (
        !stageEl ||
        !slotEl ||
        !mediaStageEl ||
        !mediaInnerEl ||
        !macroLayerEl ||
        !macroImgEl ||
        !swirlMaskEl ||
        !swirlInnerEl ||
        !veilEl ||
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
        macroLayerEl.classList.toggle("is-animating-cinema", active);
        swirlMaskEl.classList.toggle("is-animating-cinema", active);
        if (!active) videoRef.current?.pause();
      };

      const buildScene = (isDesktop: boolean) => {
        let geom = computeSlotGeometry(stageEl, slotEl);
        let prevPastCinema = false;

        gsap.set(mediaStageEl, { clipPath: geom.clipInitial });
        gsap.set(mediaInnerEl, {
          x: geom.dx,
          y: geom.dy,
          scale: geom.scaleInitial,
          force3D: true,
        });
        gsap.set(slotEl, { opacity: 1 });
        gsap.set(macroLayerEl, { opacity: 0 });
        gsap.set(macroImgEl, { scale: 1.0, force3D: true });
        gsap.set(swirlMaskEl, {
          clipPath: "circle(0% at 50% 48%)",
          opacity: 0,
        });
        gsap.set(swirlInnerEl, {
          scale: 1.04,
          x: 0,
          y: 0,
          force3D: true,
        });
        gsap.set(veilEl, { opacity: 0 });
        gsap.set(phraseWrapEl, { autoAlpha: 0 });
        gsap.set([phraseL1El, phraseL2El], { yPercent: 105, opacity: 0 });
        if (phraseMetaEl) gsap.set(phraseMetaEl, { y: 10, opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stageEl,
            start: "top top",
            end: isDesktop ? "+=210%" : "+=125%",
            pin: true,
            pinSpacing: true,
            scrub: isDesktop ? 0.55 : 0.42,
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
            onEnter: () => {
              setMacroReady(true);
              toggleWillChange(true);
            },
            onEnterBack: () => toggleWillChange(true),
            onLeave: () => {
              toggleWillChange(false);
              if (!isDesktop && !prevPastCinema) {
                prevPastCinema = true;
                setCtaOutOfView(true);
              }
              if (headerRef.current) {
                gsap.to(headerRef.current, {
                  opacity: 1,
                  y: 0,
                  duration: 0.3,
                  overwrite: "auto",
                });
              }
            },
            onLeaveBack: () => {
              toggleWillChange(false);
              if (!isDesktop && prevPastCinema) {
                prevPastCinema = false;
                setCtaOutOfView(false);
              }
              if (headerRef.current) {
                gsap.to(headerRef.current, {
                  opacity: 1,
                  y: 0,
                  duration: 0.25,
                  overwrite: "auto",
                });
              }
            },
            onUpdate: (self) => {
              if (!isDesktop) {
                const past = self.progress > 0.92;
                if (past !== prevPastCinema) {
                  prevPastCinema = past;
                  setCtaOutOfView(past);
                }
              }
              const videoPhase = Math.max(0, Math.min(1, (self.progress - 0.5) / 0.5));
              videoRef.current?.setProgress(videoPhase);
            },
          },
        });

        // 1. Исчезновение текстов первого экрана
        tl.to(
          [titleEl, descEl, slotEl],
          {
            opacity: 0,
            y: isDesktop ? -22 : -14,
            duration: 0.18,
            ease: "power2.out",
          },
          0
        );

        if (footerEl && isDesktop) {
          tl.to(
            footerEl,
            { opacity: 0, y: 12, duration: 0.16, ease: "power2.out" },
            0
          );
        }

        if (headerRef.current) {
          tl.to(
            headerRef.current,
            { opacity: 0, y: -12, duration: 0.16, ease: "power2.out" },
            0.05
          );
          tl.to(
            headerRef.current,
            { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" },
            0.88
          );
        }

        // 2. Расширение чашки на весь экран и плавное приближение к латте-арту
        tl.fromTo(
          mediaStageEl,
          { clipPath: () => geom.clipInitial },
          {
            clipPath: "inset(0px 0px 0px 0px)",
            duration: 0.34,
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
            duration: 0.34,
            ease: "power2.inOut",
            force3D: true,
          },
          0.02
        );

        // Приближение в центр поверхности капучино перед match-cut
        tl.to(
          mediaInnerEl,
          {
            scale: isDesktop ? 1.32 : 1.18,
            y: isDesktop ? -22 : -12,
            duration: 0.24,
            ease: "power2.in",
            force3D: true,
          },
          0.32
        );

        // 3. Match-cut на согласованный макро-кадр латте-арта из того же 3000×2000 исходника
        tl.to(
          macroLayerEl,
          { opacity: 1, duration: 0.18, ease: "power2.inOut" },
          0.38
        );
        tl.to(
          macroImgEl,
          {
            scale: isDesktop ? 1.24 : 1.14,
            duration: 0.34,
            ease: "power1.inOut",
            force3D: true,
          },
          0.38
        );

        // 4. Радиальная маска погружения в живую текстуру золотой крема (без ложного вращения перспективы)
        tl.to(
          swirlMaskEl,
          {
            opacity: 1,
            clipPath: "circle(85% at 50% 48%)",
            duration: 0.34,
            ease: "power2.inOut",
          },
          0.52
        );

        tl.to(
          swirlInnerEl,
          {
            scale: isDesktop ? 1.18 : 1.12,
            x: isDesktop ? -16 : -8,
            y: isDesktop ? -12 : -6,
            duration: 0.44,
            ease: "power1.inOut",
            force3D: true,
          },
          0.54
        );

        // 5. Кинематографическая вуаль и титр
        tl.to(veilEl, { opacity: 1, duration: 0.22, ease: "power2.out" }, 0.58);
        tl.set(phraseWrapEl, { autoAlpha: 1 }, 0.6);
        tl.to(
          phraseL1El,
          { yPercent: 0, opacity: 1, duration: 0.18, ease: "power3.out" },
          0.64
        );
        tl.to(
          phraseL2El,
          { yPercent: 0, opacity: 1, duration: 0.2, ease: "power3.out" },
          0.71
        );
        if (phraseMetaEl) {
          tl.to(
            phraseMetaEl,
            { y: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
            0.78
          );
        }

        tl.to({}, { duration: 0.1 }, 0.9);
      };

      const matchMedia = gsap.matchMedia();
      mm = matchMedia;

      matchMedia.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => buildScene(true)
      );
      matchMedia.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => buildScene(false)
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
        <section
          ref={stageRef}
          aria-label="02 Beyond the Cup — match-cut погружение в макросъёмку кофе"
          className="hero-shell relative flex w-full flex-col overflow-hidden pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          {/* Многослойная сцена погружения */}
          <div
            ref={mediaStageRef}
            className="cinema-media-stage pointer-events-none absolute inset-0 z-10 overflow-hidden bg-sand"
          >
            {/* Базовый слой 1: Утверждённое фото Hero */}
            <div ref={mediaInnerRef} className="cinema-media-inner relative h-full w-full">
              <HeroPicture />
            </div>

            {/* Слой 2: Согласованный макро-кадр латте-арта (match-cut) */}
            <div
              ref={macroLatteLayerRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden opacity-0"
            >
              <div ref={macroLatteImgRef} className="h-full w-full">
                {macroReady && (
                  <picture className="block h-full w-full">
                    <source
                      type="image/avif"
                      srcSet={assetPath("/images/beyond/macro-latte.avif")}
                    />
                    <img
                      src={assetPath("/images/beyond/macro-latte.webp")}
                      alt=""
                      width={1680}
                      height={1120}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                )}
              </div>
            </div>

            {/* Слой 3: Радиальная маска погружения в живую кофейную крема + готовый видеослой */}
            <div
              ref={swirlMaskRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden opacity-0"
            >
              <div ref={swirlInnerRef} className="relative h-full w-full">
                {macroReady && (
                  <picture className="block h-full w-full">
                    <source
                      media="(min-width: 1024px)"
                      type="image/avif"
                      srcSet={assetPath("/images/beyond/macro-swirl-desktop.avif")}
                    />
                    <source
                      media="(min-width: 1024px)"
                      type="image/webp"
                      srcSet={assetPath("/images/beyond/macro-swirl-desktop.webp")}
                    />
                    <source
                      type="image/avif"
                      srcSet={assetPath("/images/beyond/macro-swirl-mobile.avif")}
                    />
                    <img
                      src={assetPath("/images/beyond/macro-swirl-mobile.webp")}
                      alt=""
                      width={1680}
                      height={1080}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                )}

                <CinematicVideoLayer
                  ref={videoRef}
                  observeTargetRef={stageRef}
                  isMobileViewport={isMobileViewport}
                />
              </div>
            </div>

            {/* Светотеневая вуаль для читаемости титра */}
            <div
              ref={veilRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,19,17,0.22) 0%, rgba(20,19,17,0.12) 44%, rgba(20,19,17,0.72) 100%)",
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

          {/* Титр после погружения в крема */}
          <div
            ref={phraseWrapRef}
            className="pointer-events-none invisible absolute inset-0 z-30 flex flex-col justify-end px-6 pb-[calc(44px+env(safe-area-inset-bottom,0px))] opacity-0 sm:px-10 lg:px-14 lg:pb-16 xl:px-20 xl:pb-20"
          >
            <div className="max-w-[780px]">
              <p className="font-serif text-[clamp(2.35rem,8.4vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ivory lg:text-[clamp(3.4rem,5vw,5.4rem)]">
                <span className="noir-mask">
                  <span ref={phraseLine1Ref} className="block">
                    Внутри каждого глотка.
                  </span>
                </span>
                <span className="noir-mask">
                  <span ref={phraseLine2Ref} className="block italic text-sand">
                    Глубина вкуса
                    <span className="not-italic text-mocha">.</span>
                  </span>
                </span>
              </p>

              <div
                ref={phraseMetaRef}
                className="mt-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-ivory/85 lg:mt-7"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
                <span>Далее — меню</span>
              </div>
            </div>
          </div>
        </section>

        {/* Fallback для prefers-reduced-motion */}
        <section
          aria-label="Макро-эстетика кофе"
          className="hidden border-t border-espresso/12 bg-espresso px-5 py-16 text-ivory motion-reduce:block sm:px-8 lg:px-14 lg:py-24 xl:px-20"
        >
          <p className="font-serif text-[clamp(2.2rem,6vw,4.4rem)] font-normal leading-[1.04] tracking-[-0.02em]">
            Внутри каждого глотка.{" "}
            <span className="italic text-sand">
              Глубина вкуса<span className="not-italic text-mocha">.</span>
            </span>
          </p>
        </section>

        <DemoMenuSection currentSlug="beyond-the-cup" menuRef={menuAnchorRef} />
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
