"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DemoMenuSection } from "@/components/shared/DemoMenuSection";
import { Header, type NavItem } from "@/components/shared/Header";
import { HeroGridOverlay } from "@/components/shared/HeroGridOverlay";
import { HeroPicture } from "@/components/shared/HeroPicture";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { StatusToast } from "@/components/shared/StatusToast";
import { assetPath } from "@/lib/assetPath";
import { FrameSequenceCache } from "@/lib/frameSequenceCache";
import { computeSlotGeometry } from "@/lib/heroGeometry";

const TOTAL_FRAMES = 24;

interface IngredientCallout {
  index: string;
  label: string;
  detail: string;
}

const CALLOUTS: IngredientCallout[] = [
  {
    index: "01",
    label: "Эспрессо · 9 бар",
    detail: "Свежая обжарка, 93 °C, плотное тело с нотами какао.",
  },
  {
    index: "02",
    label: "Золотая экстракция",
    detail: "Баланс сладости и бархатной крема в первые 28 секунд.",
  },
  {
    index: "03",
    label: "Микропена · 62 °C",
    detail: "Глянцевая текстура молока, раскрывающая вкус чашки.",
  },
];

/** Рисует изображение в Canvas 2D в режиме object-fit: cover без искажения пропорций */
function drawCover(
  ctx: CanvasRenderingContext2D,
  source: ImageBitmap | HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const srcW =
    "naturalWidth" in source ? source.naturalWidth : source.width;
  const srcH =
    "naturalHeight" in source ? source.naturalHeight : source.height;
  if (!srcW || !srcH || !canvasWidth || !canvasHeight) return;

  const scale = Math.max(canvasWidth / srcW, canvasHeight / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const offsetX = (canvasWidth - drawW) / 2;
  const offsetY = (canvasHeight - drawH) / 2;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
}

/**
 * Концепция 04 — Hyperreal CGI.
 * Рекламная покадровая трансформация напитка через Canvas 2D + 24-кадровую серию WebP
 * с управляемым LRU-кэшем (<= 16 декодированных ImageBitmap, bitmap.close()),
 * скользящим окном предзагрузки (±5 кадров) и аннотациями ингредиентов.
 */
export function HyperrealCgiExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [activeCalloutIndex, setActiveCalloutIndex] = useState<number>(-1);
  const [frameReadout, setFrameReadout] = useState<number>(1);

  const headerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const mediaStageRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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

  const cacheRef = useRef<FrameSequenceCache | null>(null);
  const currentFrameRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);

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

  const renderFrameToCanvas = useCallback((frameIdx: number, force = false) => {
    const canvas = canvasRef.current;
    const cache = cacheRef.current;
    if (!canvas || !cache) return;

    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIdx)));
    const source = cache.getNearest(clamped);
    if (!source) return;

    const exactHit = cache.get(clamped);
    if (!force && exactHit && lastDrawnFrameRef.current === clamped) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    drawCover(ctx, source, canvas.width, canvas.height);
    if (exactHit) {
      lastDrawnFrameRef.current = clamped;
    }
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.max(1, Math.round(rect.width * dpr));
    const nextH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      lastDrawnFrameRef.current = -1;
      renderFrameToCanvas(currentFrameRef.current, true);
    }
  }, [renderFrameToCanvas]);

  useLayoutEffect(() => {
    syncStaticSlotPosition();
    resizeCanvas();
  }, [syncStaticSlotPosition, resizeCanvas]);

  // Инициализация LRU-кэша (раздельные серии desktop и mobile, без мгновенной загрузки всех кадров)
  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    const folder = isMobile ? "cgi-mobile" : "cgi-desktop";

    const cache = new FrameSequenceCache({
      totalFrames: TOTAL_FRAMES,
      maxCachedFrames: isMobile ? 12 : 16,
      windowRadius: isMobile ? 4 : 5,
      getFrameUrl: (idx) => {
        const num = String(idx + 1).padStart(2, "0");
        return assetPath(`/sequences/${folder}/frame_${num}.webp`);
      },
    });
    cacheRef.current = cache;

    let started = false;
    const warmFirstWindow = () => {
      if (started) return;
      started = true;
      cache.preloadWindow(0, (loadedIdx) => {
        if (
          loadedIdx === currentFrameRef.current ||
          lastDrawnFrameRef.current === -1
        ) {
          renderFrameToCanvas(currentFrameRef.current, true);
        }
      });
    };

    // Запускаем предзагрузку первого окна строго по первому скроллу/жесту (не мешая LCP и Slow 4G)
    const opts = { passive: true, once: true } as const;
    window.addEventListener("scroll", warmFirstWindow, opts);
    window.addEventListener("wheel", warmFirstWindow, opts);
    window.addEventListener("touchstart", warmFirstWindow, opts);

    return () => {
      window.removeEventListener("scroll", warmFirstWindow);
      window.removeEventListener("wheel", warmFirstWindow);
      window.removeEventListener("touchstart", warmFirstWindow);
      cache.dispose();
      cacheRef.current = null;
      lastDrawnFrameRef.current = -1;
    };
  }, [renderFrameToCanvas]);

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
      const canvasWrapEl = canvasWrapRef.current;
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
        !canvasWrapEl ||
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
        canvasWrapEl.classList.toggle("is-animating-cinema", active);
      };

      const buildScene = (isDesktop: boolean) => {
        let geom = computeSlotGeometry(stageEl, slotEl);
        let prevPastCinema = false;
        let prevCallout = -1;
        let prevFrameDisplay = 1;

        gsap.set(mediaStageEl, { clipPath: geom.clipInitial });
        gsap.set(mediaInnerEl, {
          x: geom.dx,
          y: geom.dy,
          scale: geom.scaleInitial,
          force3D: true,
        });
        gsap.set(slotEl, { opacity: 1 });
        gsap.set(canvasWrapEl, { opacity: 0 });
        gsap.set(veilEl, { opacity: 0 });
        gsap.set(phraseWrapEl, { autoAlpha: 0 });
        gsap.set([phraseL1El, phraseL2El], { yPercent: 105, opacity: 0 });
        if (phraseMetaEl) gsap.set(phraseMetaEl, { y: 10, opacity: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stageEl,
            start: "top top",
            end: isDesktop ? "+=230%" : "+=140%",
            pin: true,
            pinSpacing: true,
            scrub: isDesktop ? 0.5 : 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              geom = computeSlotGeometry(stageEl, slotEl);
              resizeCanvas();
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
              toggleWillChange(true);
              cacheRef.current?.preloadWindow(0, () => {
                renderFrameToCanvas(currentFrameRef.current, true);
              });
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
              if (prevCallout !== -1) {
                prevCallout = -1;
                setActiveCalloutIndex(-1);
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
              const p = self.progress;

              if (!isDesktop) {
                const past = p > 0.92;
                if (past !== prevPastCinema) {
                  prevPastCinema = past;
                  setCtaOutOfView(past);
                }
              }

              // Преобразуем прогресс скролла (0.24..0.90) в индекс кадра (0..23)
              const seqProgress = Math.max(0, Math.min(1, (p - 0.24) / 0.66));
              const targetIdx = Math.round(seqProgress * (TOTAL_FRAMES - 1));
              currentFrameRef.current = targetIdx;

              const cache = cacheRef.current;
              if (cache && p > 0.08) {
                cache.preloadWindow(targetIdx, (loadedIdx) => {
                  if (Math.abs(loadedIdx - currentFrameRef.current) <= 1) {
                    renderFrameToCanvas(currentFrameRef.current);
                  }
                });
                renderFrameToCanvas(targetIdx);
              }

              if (targetIdx + 1 !== prevFrameDisplay) {
                prevFrameDisplay = targetIdx + 1;
                setFrameReadout(targetIdx + 1);
              }

              // Смена аннотаций ингредиентов по фазам трансформации
              let nextCallout = -1;
              if (p >= 0.3 && p < 0.49) nextCallout = 0;
              else if (p >= 0.49 && p < 0.67) nextCallout = 1;
              else if (p >= 0.67 && p < 0.84) nextCallout = 2;

              if (nextCallout !== prevCallout) {
                prevCallout = nextCallout;
                setActiveCalloutIndex(nextCallout);
              }
            },
          },
        });

        // 1. Исчезновение текстов первого экрана
        tl.to(
          [titleEl, descEl, slotEl],
          {
            opacity: 0,
            y: isDesktop ? -24 : -14,
            duration: 0.16,
            ease: "power2.out",
          },
          0
        );
        if (footerEl && isDesktop) {
          tl.to(
            footerEl,
            { opacity: 0, y: 12, duration: 0.14, ease: "power2.out" },
            0
          );
        }
        if (headerRef.current) {
          tl.to(
            headerRef.current,
            { opacity: 0, y: -12, duration: 0.14, ease: "power2.out" },
            0.04
          );
          tl.to(
            headerRef.current,
            { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" },
            0.88
          );
        }

        // 2. Расширение базового Hero на весь экран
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

        // 3. Бесшовное проявление Canvas 2D поверх Hero (исключает пустой кадр)
        tl.to(
          canvasWrapEl,
          { opacity: 1, duration: 0.12, ease: "power2.inOut" },
          0.22
        );

        // 4. Вуаль и финальная фраза на завершающей стадии трансформации
        tl.to(veilEl, { opacity: 1, duration: 0.2, ease: "power2.out" }, 0.66);
        tl.set(phraseWrapEl, { autoAlpha: 1 }, 0.72);
        tl.to(
          phraseL1El,
          { yPercent: 0, opacity: 1, duration: 0.14, ease: "power3.out" },
          0.74
        );
        tl.to(
          phraseL2El,
          { yPercent: 0, opacity: 1, duration: 0.14, ease: "power3.out" },
          0.79
        );
        if (phraseMetaEl) {
          tl.to(
            phraseMetaEl,
            { y: 0, opacity: 1, duration: 0.12, ease: "power2.out" },
            0.84
          );
        }

        tl.to({}, { duration: 0.08 }, 0.92);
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
        resizeTimer = window.setTimeout(() => {
          resizeCanvas();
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
  }, [syncStaticSlotPosition, resizeCanvas, renderFrameToCanvas]);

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
  const activeCallout =
    activeCalloutIndex >= 0 ? CALLOUTS[activeCalloutIndex] : null;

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
          aria-label="04 Hyperreal CGI — покадровая Canvas 2D трансформация напитка"
          className="hero-shell relative flex w-full flex-col overflow-hidden pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          {/* Слой медиа: HeroPicture + Canvas 2D поверх */}
          <div
            ref={mediaStageRef}
            className="cinema-media-stage pointer-events-none absolute inset-0 z-10 overflow-hidden bg-sand"
          >
            <div ref={mediaInnerRef} className="cinema-media-inner relative h-full w-full">
              <HeroPicture />
            </div>

            {/* Canvas 2D с 24-кадровой последовательностью и LRU-кэшем */}
            <div
              ref={canvasWrapRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0"
            >
              <canvas
                ref={canvasRef}
                className="block h-full w-full"
              />
            </div>

            <div
              ref={veilRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(20,19,17,0.22) 0%, rgba(20,19,17,0.12) 45%, rgba(20,19,17,0.74) 100%)",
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

          {/* Деликатные аннотации ингредиентов во время покадровой трансформации */}
          <div
            aria-live="polite"
            className={`pointer-events-none absolute inset-x-5 top-[calc(72px+env(safe-area-inset-top,0px))] z-30 flex items-start justify-between transition-all duration-500 [transition-timing-function:var(--ease-noir)] sm:inset-x-10 lg:inset-x-14 lg:top-24 xl:inset-x-20 ${
              activeCallout
                ? "translate-y-0 opacity-100"
                : "-translate-y-2 opacity-0"
            }`}
          >
            {activeCallout && (
              <div className="max-w-[360px] border-l border-ivory/45 bg-noir/42 px-4 py-3 text-ivory backdrop-blur-md">
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-sand">
                  {activeCallout.index} · {activeCallout.label}
                </p>
                <p className="mt-1.5 text-[13px] leading-[1.48] text-ivory/92">
                  {activeCallout.detail}
                </p>
              </div>
            )}

            <div className="hidden border border-ivory/25 bg-noir/42 px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-ivory/85 backdrop-blur-md sm:block">
              Кадр {String(frameReadout).padStart(2, "0")} / {TOTAL_FRAMES}
            </div>
          </div>

          {/* Финальная фраза на завершающей стадии Canvas-последовательности */}
          <div
            ref={phraseWrapRef}
            className="pointer-events-none invisible absolute inset-0 z-30 flex flex-col justify-end px-6 pb-[calc(44px+env(safe-area-inset-bottom,0px))] opacity-0 sm:px-10 lg:px-14 lg:pb-16 xl:px-20 xl:pb-20"
          >
            <div className="max-w-[780px]">
              <p className="font-serif text-[clamp(2.35rem,8.4vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ivory lg:text-[clamp(3.4rem,5vw,5.4rem)]">
                <span className="noir-mask">
                  <span ref={phraseLine1Ref} className="block">
                    Точность ритуала.
                  </span>
                </span>
                <span className="noir-mask">
                  <span ref={phraseLine2Ref} className="block italic text-sand">
                    Чистая экстракция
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
          aria-label="Анатомия напитка"
          className="hidden border-t border-espresso/12 bg-espresso px-5 py-16 text-ivory motion-reduce:block sm:px-8 lg:px-14 lg:py-24 xl:px-20"
        >
          <p className="font-serif text-[clamp(2.2rem,6vw,4.4rem)] font-normal leading-[1.04] tracking-[-0.02em]">
            Точность ритуала.{" "}
            <span className="italic text-sand">
              Чистая экстракция<span className="not-italic text-mocha">.</span>
            </span>
          </p>
        </section>

        <DemoMenuSection currentSlug="hyperreal-cgi" menuRef={menuAnchorRef} />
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
