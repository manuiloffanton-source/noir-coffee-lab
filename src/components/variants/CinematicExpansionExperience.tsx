"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DemoMenuSection } from "@/components/shared/DemoMenuSection";
import { Header, type NavItem } from "@/components/shared/Header";
import { HeroGridOverlay } from "@/components/shared/HeroGridOverlay";
import { HeroPicture } from "@/components/shared/HeroPicture";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { StatusToast } from "@/components/shared/StatusToast";
import { computeSlotGeometry } from "@/lib/heroGeometry";

/**
 * Концепция 01 — Cinematic Expansion.
 * Эталонный минимализм и производительность: чистый GPU-переход (clip-path + transform)
 * без видео, Canvas и тяжёлых слоёв.
 */
export function CinematicExpansionExperience() {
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
        gsap.set(veilEl, { opacity: 0 });
        gsap.set(phraseWrapEl, { autoAlpha: 0 });
        gsap.set([phraseL1El, phraseL2El], { yPercent: 105, opacity: 0 });
        if (phraseMetaEl) gsap.set(phraseMetaEl, { y: 10, opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stageEl,
            start: "top top",
            end: isDesktop ? "+=165%" : "+=100%",
            pin: true,
            pinSpacing: true,
            scrub: isDesktop ? 0.55 : 0.4,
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

        // 1. Текст, кнопка и вспомогательные линии мягко исчезают
        tl.to(
          [titleEl, descEl, slotEl],
          {
            opacity: 0,
            y: isDesktop ? -24 : -14,
            duration: 0.22,
            ease: "power2.out",
          },
          0
        );

        if (footerEl && isDesktop) {
          tl.to(
            footerEl,
            { opacity: 0, y: 12, duration: 0.18, ease: "power2.out" },
            0
          );
        }

        if (headerRef.current) {
          tl.to(
            headerRef.current,
            { opacity: 0, y: -12, duration: 0.2, ease: "power2.out" },
            0.06
          );
          tl.to(
            headerRef.current,
            { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" },
            0.86
          );
        }

        // 2. Расширение фотографии из слота на весь экран на чистом GPU
        tl.fromTo(
          mediaStageEl,
          { clipPath: () => geom.clipInitial },
          {
            clipPath: "inset(0px 0px 0px 0px)",
            duration: 0.46,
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
            duration: 0.48,
            ease: "power2.inOut",
            force3D: true,
          },
          0.02
        );

        // 3. Деликатное приближение к чашке и латте-арту
        tl.to(
          mediaInnerEl,
          {
            scale: isDesktop ? 1.13 : 1.07,
            y: isDesktop ? -14 : -8,
            duration: 0.5,
            ease: "power1.inOut",
            force3D: true,
          },
          0.5
        );

        // 4. Светотеневая вуаль для читаемости фразы
        tl.to(veilEl, { opacity: 1, duration: 0.26, ease: "power2.out" }, 0.44);

        // 5. Построчное раскрытие фразы через маску
        tl.set(phraseWrapEl, { autoAlpha: 1 }, 0.46);
        tl.to(
          phraseL1El,
          { yPercent: 0, opacity: 1, duration: 0.22, ease: "power3.out" },
          0.5
        );
        tl.to(
          phraseL2El,
          { yPercent: 0, opacity: 1, duration: 0.24, ease: "power3.out" },
          0.58
        );
        if (phraseMetaEl) {
          tl.to(
            phraseMetaEl,
            { y: 0, opacity: 1, duration: 0.18, ease: "power2.out" },
            0.66
          );
        }

        tl.to({}, { duration: 0.14 }, 0.86);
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
          aria-label="01 Cinematic Expansion — первый экран и кинематографичное расширение"
          className="hero-shell relative flex w-full flex-col overflow-hidden pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          {/* Полноэкранная GPU-сцена с clip-path + transform */}
          <div
            ref={mediaStageRef}
            className="cinema-media-stage pointer-events-none absolute inset-0 z-10 overflow-hidden bg-sand"
          >
            <div ref={mediaInnerRef} className="cinema-media-inner relative h-full w-full">
              <HeroPicture />
            </div>

            <div
              ref={veilRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,19,17,0.18) 0%, rgba(20,19,17,0.06) 40%, rgba(20,19,17,0.68) 100%)",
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

          {/* Кинематографичная фраза поверх полноэкранного кадра */}
          <div
            ref={phraseWrapRef}
            className="pointer-events-none invisible absolute inset-0 z-30 flex flex-col justify-end px-6 pb-[calc(44px+env(safe-area-inset-bottom,0px))] opacity-0 sm:px-10 lg:px-14 lg:pb-16 xl:px-20 xl:pb-20"
          >
            <div className="max-w-[780px]">
              <p className="font-serif text-[clamp(2.35rem,8.4vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ivory lg:text-[clamp(3.4rem,5vw,5.4rem)]">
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

        {/* Статичный fallback для prefers-reduced-motion */}
        <section
          aria-label="Философия вкуса"
          className="hidden border-t border-espresso/12 bg-ivory px-5 py-16 motion-reduce:block sm:px-8 lg:px-14 lg:py-24 xl:px-20"
        >
          <p className="font-serif text-[clamp(2.2rem,6vw,4.4rem)] font-normal leading-[1.04] tracking-[-0.02em] text-noir">
            Обычный день.{" "}
            <span className="italic text-espresso">
              Необыкновенный вкус<span className="not-italic text-mocha">.</span>
            </span>
          </p>
        </section>

        <DemoMenuSection currentSlug="cinematic-expansion" menuRef={menuAnchorRef} />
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
