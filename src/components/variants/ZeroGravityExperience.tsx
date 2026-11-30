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
 * Концепция 03 — Zero Gravity.
 * Иллюзия 3D-пространства без WebGL: вырезанная на прозрачном фоне чашка с блюдцем
 * отделяется от стола и парит между слоями типографики с независимой динамической тенью
 * и трансформацией фона Ivory → Sand → Espresso.
 */
export function ZeroGravityExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [cutoutReady, setCutoutReady] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const mediaStageRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const darkBgRef = useRef<HTMLDivElement | null>(null);
  const backTypeRef = useRef<HTMLDivElement | null>(null);
  const floatWrapRef = useRef<HTMLDivElement | null>(null);
  const cupFloatRef = useRef<HTMLDivElement | null>(null);
  const shadowFloatRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const footerBlockRef = useRef<HTMLDivElement | null>(null);
  const phraseWrapRef = useRef<HTMLDivElement | null>(null);
  const phraseLine1Ref = useRef<HTMLSpanElement | null>(null);
  const phraseLine2Ref = useRef<HTMLSpanElement | null>(null);
  const phraseMetaRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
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
    syncStaticSlotPosition();
  }, [syncStaticSlotPosition]);

  // Откладываем подгрузку вырезанной чашки до первого скролла/жеста — 0 влияния на LCP
  useEffect(() => {
    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      setCutoutReady(true);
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
      const darkBgEl = darkBgRef.current;
      const backTypeEl = backTypeRef.current;
      const floatWrapEl = floatWrapRef.current;
      const cupFloatEl = cupFloatRef.current;
      const shadowFloatEl = shadowFloatRef.current;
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
        !darkBgEl ||
        !backTypeEl ||
        !floatWrapEl ||
        !cupFloatEl ||
        !shadowFloatEl ||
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
        cupFloatEl.classList.toggle("is-animating-cinema", active);
        shadowFloatEl.classList.toggle("is-animating-cinema", active);
        backTypeEl.classList.toggle("is-animating-cinema", active);
      };

      const buildScene = (isDesktop: boolean) => {
        let geom = computeSlotGeometry(stageEl, slotEl);
        let prevPastCinema = false;

        gsap.set(mediaStageEl, { clipPath: geom.clipInitial, opacity: 1 });
        gsap.set(mediaInnerEl, {
          x: geom.dx,
          y: geom.dy,
          scale: geom.scaleInitial,
          force3D: true,
        });
        gsap.set(slotEl, { opacity: 1 });
        gsap.set(darkBgEl, { opacity: 0 });
        gsap.set(backTypeEl, { opacity: 0, y: isDesktop ? 70 : 40, force3D: true });
        gsap.set(floatWrapEl, { autoAlpha: 0 });
        gsap.set(cupFloatEl, {
          x: isDesktop ? geom.dx * 0.45 : 0,
          y: isDesktop ? 26 : 16,
          scale: isDesktop ? 0.9 : 0.92,
          rotate: -2.2,
          force3D: true,
        });
        gsap.set(shadowFloatEl, {
          x: isDesktop ? geom.dx * 0.45 : 0,
          y: isDesktop ? 24 : 18,
          scaleX: 0.86,
          scaleY: 0.82,
          opacity: 0.42,
          force3D: true,
        });
        gsap.set(phraseWrapEl, { autoAlpha: 0 });
        gsap.set([phraseL1El, phraseL2El], { yPercent: 105, opacity: 0 });
        if (phraseMetaEl) gsap.set(phraseMetaEl, { y: 10, opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stageEl,
            start: "top top",
            end: isDesktop ? "+=205%" : "+=120%",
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
                gsap.set(mediaStageEl, { clipPath: geom.clipInitial, opacity: 1 });
                gsap.set(mediaInnerEl, {
                  x: geom.dx,
                  y: geom.dy,
                  scale: geom.scaleInitial,
                });
              }
            },
            onEnter: () => {
              setCutoutReady(true);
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
            },
          },
        });

        // 1. Исчезновение текстов первого экрана и хедера
        tl.to(
          [titleEl, descEl, slotEl],
          {
            opacity: 0,
            y: isDesktop ? -24 : -14,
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

        // 2. Плавное центрирование фото и растворение стола (объект «отрывается» от фона)
        tl.fromTo(
          mediaStageEl,
          { clipPath: () => geom.clipInitial },
          {
            clipPath: "inset(0px 0px 0px 0px)",
            duration: 0.28,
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
            duration: 0.28,
            ease: "power2.inOut",
            force3D: true,
          },
          0.02
        );

        // Появление вырезанной чашки и одновременное растворение исходного стола
        tl.to(floatWrapEl, { autoAlpha: 1, duration: 0.18, ease: "power2.out" }, 0.18);
        tl.to(mediaStageEl, { opacity: 0, duration: 0.22, ease: "power2.inOut" }, 0.22);

        // 3. Трансформация фона сцены: Ivory → тёплый Espresso (создаёт глубокое 3D-пространство)
        tl.to(darkBgEl, { opacity: 1, duration: 0.44, ease: "power2.inOut" }, 0.26);

        // 4. Гигантская фоновая типографика позади парящей чашки (медленный параллакс глубины)
        tl.to(
          backTypeEl,
          {
            opacity: 1,
            y: isDesktop ? -55 : -30,
            duration: 0.64,
            ease: "power1.inOut",
            force3D: true,
          },
          0.26
        );

        // 5. Левитация самой чашки (подъём, мягкий масштаб, деликатный наклон в невесомости)
        tl.to(
          cupFloatEl,
          {
            x: 0,
            y: isDesktop ? -14 : -10,
            scale: isDesktop ? 1.03 : 1.0,
            rotate: 2.2,
            duration: 0.56,
            ease: "power2.inOut",
            force3D: true,
          },
          0.24
        );

        // Лёгкое «дыхание» в верхней точке левитации (чашка остаётся целиком в кадре)
        tl.to(
          cupFloatEl,
          {
            y: isDesktop ? -20 : -14,
            rotate: 1.1,
            duration: 0.2,
            ease: "power1.out",
            force3D: true,
          },
          0.8
        );

        // 6. Независимая динамическая тень: по мере взлёта чашки тень уходит вниз, расширяется и рассеивается
        tl.to(
          shadowFloatEl,
          {
            x: isDesktop ? 22 : 12,
            y: isDesktop ? 68 : 42,
            scaleX: 1.28,
            scaleY: 1.18,
            opacity: 0.18,
            duration: 0.62,
            ease: "power2.inOut",
            force3D: true,
          },
          0.24
        );

        // 7. Контрастная фраза на переднем плане поверх парящей сцены
        tl.set(phraseWrapEl, { autoAlpha: 1 }, 0.54);
        tl.to(
          phraseL1El,
          { yPercent: 0, opacity: 1, duration: 0.18, ease: "power3.out" },
          0.58
        );
        tl.to(
          phraseL2El,
          { yPercent: 0, opacity: 1, duration: 0.2, ease: "power3.out" },
          0.65
        );
        if (phraseMetaEl) {
          tl.to(
            phraseMetaEl,
            { y: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
            0.73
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
          aria-label="03 Zero Gravity — левитация объекта между слоями типографики"
          className="hero-shell relative flex w-full flex-col overflow-hidden bg-ivory pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          {/* Слой трансформации фона (Ivory -> глубокий Espresso с тёплым радиальным светом) */}
          <div
            ref={darkBgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5] opacity-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 65% at 50% 44%, #573C2D 0%, #34231C 52%, #1B1613 100%)",
            }}
          />

          {/* Базовый слой Hero-фотографии (растворяется, освобождая чашку от стола) */}
          <div
            ref={mediaStageRef}
            className="cinema-media-stage pointer-events-none absolute inset-0 z-10 overflow-hidden bg-sand"
          >
            <div ref={mediaInnerRef} className="cinema-media-inner relative h-full w-full">
              <HeroPicture />
            </div>
          </div>

          {/* Задний слой крупной типографики (позади парящей чашки) */}
          <div
            ref={backTypeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[15] flex flex-col items-center justify-center overflow-hidden px-4 text-center opacity-0 select-none"
          >
            <span className="font-serif text-[clamp(4.8rem,17vw,14.5rem)] font-normal leading-[0.86] tracking-[-0.03em] text-ivory/14">
              NOIR
            </span>
            <span className="font-serif text-[clamp(3.6rem,13vw,11rem)] italic font-normal leading-[0.88] tracking-[-0.02em] text-sand/16">
              zero gravity
            </span>
          </div>

          {/* Слой левитации: независимая тень + вырезанная чашка с прозрачным фоном */}
          <div
            ref={floatWrapRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute inset-0 z-[22] flex items-center justify-center opacity-0"
          >
            <div className="relative flex items-center justify-center">
              {/* Независимая динамическая тень под чашкой */}
              <div
                ref={shadowFloatRef}
                className="pointer-events-none absolute top-[54%] h-[90px] w-[260px] rounded-full sm:h-[110px] sm:w-[360px] lg:h-[145px] lg:w-[480px]"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(14,10,8,0.78) 0%, rgba(14,10,8,0.34) 48%, rgba(14,10,8,0) 76%)",
                  filter: "blur(22px)",
                }}
              />

              {/* Вырезанная на прозрачном фоне чашка с блюдцем */}
              <div
                ref={cupFloatRef}
                className="relative w-[min(74vw,330px)] sm:w-[min(58vw,400px)] lg:w-[min(36vw,460px)]"
              >
                {cutoutReady && (
                  <picture className="block w-full">
                    <source
                      media="(min-width: 1024px)"
                      type="image/webp"
                      srcSet={assetPath("/images/zero-gravity/cup-cutout.webp")}
                    />
                    <img
                      src={assetPath("/images/zero-gravity/cup-cutout-mobile.webp")}
                      alt=""
                      width={1040}
                      height={900}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full select-none drop-shadow-[0_18px_36px_rgba(20,19,17,0.28)]"
                    />
                  </picture>
                )}
              </div>
            </div>
          </div>

          {/* Сетка утверждённого первого экрана */}
          <HeroGridOverlay
            titleBlockRef={titleBlockRef}
            slotRef={slotRef}
            descBlockRef={descBlockRef}
            footerBlockRef={footerBlockRef}
            ctaRef={ctaRef}
            onSelectSection={handleSelectSection}
          />

          {/* Передний слой типографики поверх парящей чашки */}
          <div
            ref={phraseWrapRef}
            className="pointer-events-none invisible absolute inset-0 z-30 flex flex-col justify-end px-6 pb-[calc(44px+env(safe-area-inset-bottom,0px))] opacity-0 sm:px-10 lg:px-14 lg:pb-16 xl:px-20 xl:pb-20"
          >
            <div className="max-w-[780px]">
              <p className="font-serif text-[clamp(2.35rem,8.4vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ivory lg:text-[clamp(3.4rem,5vw,5.4rem)]">
                <span className="noir-mask">
                  <span ref={phraseLine1Ref} className="block">
                    Лёгкость формы.
                  </span>
                </span>
                <span className="noir-mask">
                  <span ref={phraseLine2Ref} className="block italic text-sand">
                    Глубина аромата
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
          aria-label="Невесомость вкуса"
          className="hidden border-t border-espresso/12 bg-espresso px-5 py-16 text-ivory motion-reduce:block sm:px-8 lg:px-14 lg:py-24 xl:px-20"
        >
          <p className="font-serif text-[clamp(2.2rem,6vw,4.4rem)] font-normal leading-[1.04] tracking-[-0.02em]">
            Лёгкость формы.{" "}
            <span className="italic text-sand">
              Глубина аромата<span className="not-italic text-mocha">.</span>
            </span>
          </p>
        </section>

        <DemoMenuSection currentSlug="zero-gravity" menuRef={menuAnchorRef} />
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
