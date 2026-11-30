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
 * Вариант C — NOIR Signature (/noir-signature/).
 * Самостоятельная цельная гибридная концепция (Cinematic Expansion × Living Editorial):
 *
 * Desktop:
 * 1. Утверждённый первый экран NOIR (scrollY = 0).
 * 2. Фотография чашки плавно расширяется на весь экран, типографика Hero растворяется.
 * 3. Короткая чистая пауза полного кадра (без искусственного зума).
 * 4. Вместо зума фотография чашки трансформируется (clip-path + transform) в левую
 *    асимметричную рамку новой журнальной композиции.
 * 5. Справа через маску раскрывается новая крупная фотография приготовления кофе.
 * 6. Между двумя изображениями проявляется фраза «Обычный день. Необыкновенный вкус.»
 * 7. Палитра сцены плавно переходит от Ivory (#F4F0E7) к глубокому Espresso (#34231C).
 * 8. Следующая светлеющая editorial-полоса естественно открывает меню кофейни (#menu).
 *
 * Mobile:
 * - Самостоятельный вертикальный сценарий БЕЗ длинной фиксации (нативный скролл iOS Safari):
 *   утверждённый Hero → вертикальный журнальный диптих с фразой между кадрами, плавным
 *   переходом Ivory → Espresso → Ivory и быстрым выходом к меню.
 */
export function NoirSignatureExperience() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [secondaryReady, setSecondaryReady] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const espressoBgRef = useRef<HTMLDivElement | null>(null);
  const mediaStageRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const leftCaptionRef = useRef<HTMLDivElement | null>(null);
  const rightFrameRef = useRef<HTMLDivElement | null>(null);
  const rightImgRef = useRef<HTMLDivElement | null>(null);
  const bridgeScrimRef = useRef<HTMLDivElement | null>(null);
  const titleBlockRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const footerBlockRef = useRef<HTMLDivElement | null>(null);
  const phraseWrapRef = useRef<HTMLDivElement | null>(null);
  const phraseEyebrowRef = useRef<HTMLDivElement | null>(null);
  const phraseLine1Ref = useRef<HTMLSpanElement | null>(null);
  const phraseLine2Ref = useRef<HTMLSpanElement | null>(null);
  const phraseMetaRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const menuAnchorRef = useRef<HTMLElement | null>(null);

  // Рефы переходной полосы перед меню (Espresso -> Ivory) и мобильной сцены
  const bridgeBandRef = useRef<HTMLElement | null>(null);
  const mobileStoryRef = useRef<HTMLElement | null>(null);
  const mobileCupMaskRef = useRef<HTMLDivElement | null>(null);
  const mobileBaristaMaskRef = useRef<HTMLDivElement | null>(null);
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

  // Отложенная подгрузка второго крупного кадра приготовления кофе строго при первом жесте/скролле
  useEffect(() => {
    let done = false;
    const activate = () => {
      if (done) return;
      done = true;
      setSecondaryReady(true);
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
      const espressoBgEl = espressoBgRef.current;
      const mediaStageEl = mediaStageRef.current;
      const mediaInnerEl = mediaInnerRef.current;
      const leftCaptionEl = leftCaptionRef.current;
      const rightFrameEl = rightFrameRef.current;
      const rightImgEl = rightImgRef.current;
      const bridgeScrimEl = bridgeScrimRef.current;
      const titleEl = titleBlockRef.current;
      const descEl = descBlockRef.current;
      const footerEl = footerBlockRef.current;
      const phraseWrapEl = phraseWrapRef.current;
      const phraseEyebrowEl = phraseEyebrowRef.current;
      const phraseL1El = phraseLine1Ref.current;
      const phraseL2El = phraseLine2Ref.current;
      const phraseMetaEl = phraseMetaRef.current;
      const bridgeBandEl = bridgeBandRef.current;

      if (
        !stageEl ||
        !slotEl ||
        !espressoBgEl ||
        !mediaStageEl ||
        !mediaInnerEl ||
        !rightFrameEl ||
        !rightImgEl ||
        !bridgeScrimEl ||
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
        rightFrameEl.classList.toggle("is-animating-cinema", active);
      };

      const matchMedia = gsap.matchMedia();
      mm = matchMedia;

      // === DESKTOP: единая гибридная сцена (Hero -> Fullscreen -> Editorial Diptych -> Espresso) ===
      matchMedia.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          let geom = computeSlotGeometry(stageEl, slotEl);

          // Вычисляем геометрию левого асимметричного editorial-кадра на текущем viewport
          const computeLeftEditorial = () => {
            const rect = stageEl.getBoundingClientRect();
            const top = Math.round(rect.height * 0.14);
            const bottom = Math.round(rect.height * 0.14);
            const left = Math.round(rect.width * 0.05);
            const right = Math.round(rect.width * 0.56);
            // Центр левой рамки относительно центра сцены
            const frameW = Math.max(1, rect.width - left - right);
            const frameH = Math.max(1, rect.height - top - bottom);
            const dx = left + frameW / 2 - rect.width / 2;
            const dy = top + frameH / 2 - rect.height / 2;
            const scale = Math.max(frameW / rect.width, frameH / rect.height) * 1.03;
            return {
              clip: `inset(${top}px ${right}px ${bottom}px ${left}px)`,
              dx,
              dy,
              scale: Math.min(1, scale),
            };
          };

          let leftEd = computeLeftEditorial();

          gsap.set(mediaStageEl, { clipPath: geom.clipInitial });
          gsap.set(mediaInnerEl, {
            x: geom.dx,
            y: geom.dy,
            scale: geom.scaleInitial,
            force3D: true,
          });
          gsap.set(slotEl, { opacity: 1 });
          gsap.set(espressoBgEl, { opacity: 0 });
          gsap.set(rightFrameEl, {
            clipPath: "inset(100% 0% 0% 0%)",
            opacity: 0,
          });
          gsap.set(rightImgEl, { scale: 1.09, yPercent: 4, force3D: true });
          gsap.set(bridgeScrimEl, { opacity: 0 });
          if (leftCaptionEl) gsap.set(leftCaptionEl, { opacity: 0, y: 12 });
          gsap.set(phraseWrapEl, { autoAlpha: 0 });
          if (phraseEyebrowEl) gsap.set(phraseEyebrowEl, { y: 12, opacity: 0 });
          gsap.set([phraseL1El, phraseL2El], { yPercent: 108, opacity: 0 });
          if (phraseMetaEl) gsap.set(phraseMetaEl, { y: 10, opacity: 0 });

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: stageEl,
              start: "top top",
              end: "+=230%",
              pin: true,
              pinSpacing: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefreshInit: () => {
                geom = computeSlotGeometry(stageEl, slotEl);
                leftEd = computeLeftEditorial();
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
                setSecondaryReady(true);
                toggleWillChange(true);
              },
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
                    duration: 0.25,
                    ease: "power2.out",
                    overwrite: "auto",
                  });
                }
              },
            },
          });

          // Шаги 1–3: Типографика Hero исчезает, фото чашки плавно расширяется на весь экран
          if (footerEl) {
            tl.to(
              footerEl,
              { opacity: 0, y: 10, duration: 0.12, ease: "power2.out" },
              0
            );
          }
          tl.to(
            descEl,
            { opacity: 0, y: -18, duration: 0.14, ease: "power2.out" },
            0.01
          );
          tl.to(
            [titleEl, slotEl],
            { opacity: 0, y: -24, duration: 0.16, ease: "power2.out" },
            0.03
          );
          if (headerRef.current) {
            tl.to(
              headerRef.current,
              { opacity: 0, y: -10, duration: 0.14, ease: "power2.out" },
              0.04
            );
            tl.to(
              headerRef.current,
              { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" },
              0.88
            );
          }

          tl.fromTo(
            mediaStageEl,
            { clipPath: () => geom.clipInitial },
            {
              clipPath: "inset(0px 0px 0px 0px)",
              duration: 0.26,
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
              duration: 0.26,
              ease: "power2.inOut",
              force3D: true,
            },
            0.02
          );

          // Шаг 4: Короткая выразительная пауза полного кадра (0.28..0.37) — без искусственного зума
          tl.to({}, { duration: 0.09 }, 0.28);

          // Шаг 5 + 8: Трансформация полноэкранного фото в левый editorial-кадр + переход палитры Ivory -> Espresso
          tl.to(
            espressoBgEl,
            { opacity: 1, duration: 0.36, ease: "power2.inOut" },
            0.37
          );

          tl.to(
            mediaStageEl,
            {
              clipPath: () => leftEd.clip,
              duration: 0.3,
              ease: "power2.inOut",
            },
            0.37
          );
          tl.to(
            mediaInnerEl,
            {
              x: () => leftEd.dx,
              y: () => leftEd.dy,
              scale: () => leftEd.scale,
              duration: 0.3,
              ease: "power2.inOut",
              force3D: true,
            },
            0.37
          );

          // Шаг 6: В правой части композиции через маску раскрывается крупная фотография приготовления кофе
          tl.to(
            rightFrameEl,
            {
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.3,
              ease: "power2.inOut",
            },
            0.44
          );
          tl.to(
            rightImgEl,
            {
              scale: 1.0,
              yPercent: -2,
              duration: 0.44,
              ease: "power1.inOut",
              force3D: true,
            },
            0.44
          );

          if (leftCaptionEl) {
            tl.to(
              leftCaptionEl,
              { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" },
              0.64
            );
          }

          // Шаг 7: Между двумя изображениями раскрывается фирменная фраза «Обычный день. Необыкновенный вкус.»
          tl.to(
            bridgeScrimEl,
            { opacity: 1, duration: 0.22, ease: "power2.out" },
            0.54
          );
          tl.set(phraseWrapEl, { autoAlpha: 1 }, 0.56);
          if (phraseEyebrowEl) {
            tl.to(
              phraseEyebrowEl,
              { y: 0, opacity: 1, duration: 0.14, ease: "power2.out" },
              0.58
            );
          }
          tl.to(
            phraseL1El,
            { yPercent: 0, opacity: 1, duration: 0.18, ease: "power3.out" },
            0.61
          );
          tl.to(
            phraseL2El,
            { yPercent: 0, opacity: 1, duration: 0.2, ease: "power3.out" },
            0.67
          );
          if (phraseMetaEl) {
            tl.to(
              phraseMetaEl,
              { y: 0, opacity: 1, duration: 0.14, ease: "power2.out" },
              0.75
            );
          }

          // Короткая пауза перед естественным выходом к переходной полосе и меню
          tl.to({}, { duration: 0.1 }, 0.9);

          // Шаг 9: Плавный переход Espresso -> Ivory в короткой связующей полосе перед #menu
          if (bridgeBandEl) {
            gsap.fromTo(
              bridgeBandEl,
              { backgroundColor: "#34231C", color: "#F4F0E7" },
              {
                backgroundColor: "#F4F0E7",
                color: "#141311",
                ease: "none",
                scrollTrigger: {
                  trigger: bridgeBandEl,
                  start: "top 78%",
                  end: "bottom 55%",
                  scrub: 0.45,
                },
              }
            );
          }
        }
      );

      // === MOBILE: самостоятельный вертикальный гибридный сценарий БЕЗ длинного пина ===
      matchMedia.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          syncStaticSlotPosition();

          const mStory = mobileStoryRef.current;
          const mCup = mobileCupMaskRef.current;
          const mBarista = mobileBaristaMaskRef.current;
          const mPhrase = mobilePhraseRef.current;
          if (!mStory || !mCup || !mBarista || !mPhrase) return;

          // Плавное потемнение от Ivory -> Espresso в журнальной истории
          gsap.fromTo(
            mStory,
            { backgroundColor: "#F4F0E7", color: "#141311" },
            {
              backgroundColor: "#34231C",
              color: "#F4F0E7",
              ease: "none",
              scrollTrigger: {
                trigger: mStory,
                start: "top 85%",
                end: "top 25%",
                scrub: 0.45,
              },
            }
          );

          gsap.fromTo(
            mCup,
            { clipPath: "inset(10% 8% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: mCup,
                start: "top 90%",
                end: "top 35%",
                scrub: 0.4,
              },
            }
          );

          gsap.fromTo(
            mPhrase,
            { y: 24, opacity: 0.2 },
            {
              y: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: mPhrase,
                start: "top 88%",
                end: "top 52%",
                scrub: 0.4,
              },
            }
          );

          gsap.fromTo(
            mBarista,
            { clipPath: "inset(14% 0% 0% 8%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: mBarista,
                start: "top 90%",
                end: "top 34%",
                scrub: 0.4,
              },
            }
          );

          if (bridgeBandEl) {
            gsap.fromTo(
              bridgeBandEl,
              { backgroundColor: "#34231C", color: "#F4F0E7" },
              {
                backgroundColor: "#F4F0E7",
                color: "#141311",
                ease: "none",
                scrollTrigger: {
                  trigger: bridgeBandEl,
                  start: "top 82%",
                  end: "bottom 58%",
                  scrub: 0.45,
                },
              }
            );
          }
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
        {/* === УТВЕРЖДЁННЫЙ HERO + DESKTOP ГИБРИДНАЯ СЦЕНА NOIR SIGNATURE === */}
        <section
          ref={stageRef}
          aria-label="Вариант C — NOIR Signature"
          className="hero-shell relative flex w-full flex-col overflow-hidden bg-ivory pt-[calc(56px+env(safe-area-inset-top,0px))] pb-[env(safe-area-inset-bottom,0px)] lg:pt-[80px] lg:pb-0"
        >
          {/* Слой плавного перехода палитры Ivory -> Espresso */}
          <div
            ref={espressoBgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5] bg-espresso opacity-0"
          />

          {/* Основной медиаслой: стартует в слоте Hero -> занимает весь экран -> сжимается в левый editorial-кадр */}
          <div
            ref={mediaStageRef}
            className="cinema-media-stage pointer-events-none absolute inset-0 z-10 overflow-hidden bg-sand"
          >
            <div ref={mediaInnerRef} className="cinema-media-inner relative h-full w-full">
              <HeroPicture />
            </div>
          </div>

          {/* Правый асимметричный editorial-кадр приготовления кофе (появляется после трансформации чашки влево, Desktop) */}
          <div
            ref={rightFrameRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[10%] right-[5%] bottom-[16%] left-[53%] z-[14] hidden overflow-hidden border border-ivory/16 bg-noir/35 opacity-0 lg:block"
          >
            <div ref={rightImgRef} className="h-full w-full">
              {secondaryReady && (
                <picture className="block h-full w-full">
                  <source
                    type="image/avif"
                    srcSet={assetPath("/images/finalists/barista-desktop.avif")}
                  />
                  <img
                    src={assetPath("/images/finalists/barista-desktop.webp")}
                    alt=""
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

          {/* Подпись под левым трансформированным кадром чашки (Desktop) */}
          <div
            ref={leftCaptionRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[7.5%] left-[5%] z-[18] hidden w-[39%] items-center justify-between border-t border-ivory/16 pt-3 text-[10.5px] uppercase tracking-[0.22em] text-sand/80 opacity-0 lg:flex"
          >
            <span>01 · Подача</span>
            <span>02 · Ритуал пролива</span>
          </div>

          {/* Мягкая центральная светотень для безупречной читаемости фразы между двумя кадрами */}
          <div
            ref={bridgeScrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[22] hidden opacity-0 lg:block"
            style={{
              background:
                "radial-gradient(ellipse 46% 52% at 49% 54%, rgba(28,19,15,0.78) 0%, rgba(28,19,15,0.42) 56%, rgba(28,19,15,0) 100%)",
            }}
          />

          {/* Утверждённая сетка первого экрана */}
          <HeroGridOverlay
            titleBlockRef={titleBlockRef}
            slotRef={slotRef}
            descBlockRef={descBlockRef}
            footerBlockRef={footerBlockRef}
            ctaRef={ctaRef}
            onSelectSection={handleSelectSection}
          />

          {/* Фирменная фраза, раскрывающаяся МЕЖДУ двумя фотографиями (Desktop) */}
          <div
            ref={phraseWrapRef}
            className="pointer-events-none invisible absolute inset-0 z-30 hidden items-center justify-center px-12 opacity-0 lg:flex"
          >
            <div className="max-w-[760px] text-center">
              <div
                ref={phraseEyebrowRef}
                className="mb-4 inline-flex items-center gap-3 text-[10.5px] font-medium uppercase tracking-[0.28em] text-sand/90"
              >
                <span className="h-px w-7 bg-sand/55" aria-hidden="true" />
                <span>NOIR Signature</span>
                <span className="h-px w-7 bg-sand/55" aria-hidden="true" />
              </div>

              <p className="font-serif text-[clamp(3.4rem,4.9vw,5.4rem)] font-normal leading-[1.0] tracking-[-0.022em] text-ivory drop-shadow-[0_6px_26px_rgba(20,19,17,0.55)]">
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
                className="mt-6 inline-flex items-center gap-2.5 text-[10.5px] font-medium uppercase tracking-[0.24em] text-ivory/82"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
                <span>От чашки к ритуалу · Далее меню</span>
              </div>
            </div>
          </div>
        </section>

        {/* === САМОСТОЯТЕЛЬНАЯ МОБИЛЬНАЯ ГИБРИДНАЯ КОМПОЗИЦИЯ (без pin, нативный скролл) === */}
        <section
          ref={mobileStoryRef}
          aria-label="Мобильный переход NOIR Signature"
          className="border-t border-espresso/12 bg-espresso px-5 py-16 text-ivory sm:px-8 lg:hidden"
        >
          <div className="mx-auto max-w-[600px]">
            {/* Верхний асимметричный кадр (продолжение образа чашки) */}
            <div
              ref={mobileCupMaskRef}
              className="w-[82%] overflow-hidden border border-ivory/16 bg-sand/20"
            >
              <picture className="block aspect-[4/3] w-full">
                <source
                  type="image/avif"
                  srcSet={assetPath("/images/hero-cappuccino-mobile-640.avif")}
                />
                <img
                  src={assetPath("/images/hero-cappuccino-mobile-640.webp")}
                  alt=""
                  width={640}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>

            {/* Фирменная фраза МЕЖДУ двумя фотографиями */}
            <div ref={mobilePhraseRef} className="my-10 border-l border-sand/35 pl-5">
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-sand/85">
                NOIR Signature
              </p>
              <p className="mt-3 font-serif text-[clamp(2.25rem,8.8vw,3.3rem)] font-normal leading-[1.02] tracking-[-0.02em]">
                Обычный день.
                <span className="block italic text-sand">
                  Необыкновенный вкус
                  <span className="not-italic text-mocha">.</span>
                </span>
              </p>
            </div>

            {/* Нижний асимметричный кадр приготовления кофе (смещён вправо) */}
            <div
              ref={mobileBaristaMaskRef}
              className="ml-auto w-[86%] overflow-hidden border border-ivory/16 bg-noir/30"
            >
              {secondaryReady && (
                <picture className="block aspect-[4/5] w-full">
                  <source
                    type="image/avif"
                    srcSet={assetPath("/images/finalists/barista-mobile.avif")}
                  />
                  <img
                    src={assetPath("/images/finalists/barista-mobile.webp")}
                    alt="Ручное приготовление кофе в NOIR COFFEE"
                    width={640}
                    height={857}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                </picture>
              )}
            </div>
          </div>
        </section>

        {/* === СВЯЗУЮЩАЯ КОМПОЗИЦИЯ (Espresso → Ivory), естественно раскрывающая меню === */}
        <section
          ref={bridgeBandRef}
          aria-label="Переход к карте напитков"
          className="relative z-20 bg-espresso px-5 py-16 text-ivory sm:px-8 md:px-12 lg:px-14 lg:py-24 xl:px-20"
        >
          <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-6 border-t border-current/15 pt-10 md:flex-row md:items-end">
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.26em] opacity-75">
                От процесса к вкусу
              </p>
              <p className="mt-3 max-w-[26ch] font-serif text-[clamp(1.9rem,4vw,3.2rem)] font-normal leading-[1.08] tracking-[-0.02em]">
                Свежая обжарка, точная экстракция и светлое утро в каждой чашке.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                handleSelectSection({
                  id: "menu",
                  label: "Меню",
                  href: "#menu",
                })
              }
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 self-start border-b border-current/45 pb-1 text-[11px] font-medium uppercase tracking-[0.22em] transition-opacity hover:opacity-70 md:self-auto"
            >
              <span>Перейти к меню</span>
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </section>

        <DemoMenuSection currentSlug="noir-signature" menuRef={menuAnchorRef} />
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
