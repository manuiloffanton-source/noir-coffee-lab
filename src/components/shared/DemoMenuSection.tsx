"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { assetPath } from "@/lib/assetPath";
import { ARCHIVE_VARIANTS, FINALIST_VARIANTS } from "@/lib/variants";

interface DrinkItem {
  id: string;
  category: string;
  name: string;
  volume: string;
  price: string;
  notes: string;
  image: string;
}

const DEMO_MENU_ITEMS: DrinkItem[] = [
  {
    id: "velvet-cappuccino",
    category: "Молочная классика",
    name: "Velvet Cappuccino",
    volume: "220 мл",
    price: "390 ₽",
    notes: "Шелковистая микропена 62 °C, двойной эспрессо с нотами фундука и карамели.",
    image: assetPath("/images/menu/velvet-cappuccino.webp"),
  },
  {
    id: "flat-white-noir",
    category: "Молочная классика",
    name: "Flat White Noir",
    volume: "180 мл",
    price: "370 ₽",
    notes: "Плотный ристретто, тонкая глянцевая пена, баланс тёмного какао и сливок.",
    image: assetPath("/images/menu/flat-white-noir.webp"),
  },
  {
    id: "v60-filter-origin",
    category: "Ручная экстракция",
    name: "V60 Ethiopia Guji",
    volume: "250 мл",
    price: "420 ₽",
    notes: "Чистый цветочный профиль: жасмин, белый персик и мягкая цитрусовая кислотность.",
    image: assetPath("/images/menu/v60-filter-origin.webp"),
  },
  {
    id: "midnight-espresso",
    category: "Чистый вкус",
    name: "Midnight Espresso",
    volume: "40 мл",
    price: "260 ₽",
    notes: "Двойная экстракция 9 бар. Бархатная крема, горький шоколад и спелая вишня.",
    image: assetPath("/images/menu/midnight-espresso.webp"),
  },
  {
    id: "smoked-cardamom-raf",
    category: "Авторская карта",
    name: "Cardamom Cream Raf",
    volume: "260 мл",
    price: "460 ₽",
    notes: "Сливки, зелёный кардамон, капля тростникового сиропа и нежная ваниль.",
    image: assetPath("/images/menu/smoked-cardamom-raf.webp"),
  },
  {
    id: "espresso-tonic-yuzu",
    category: "Освежающие",
    name: "Espresso Tonic Yuzu",
    volume: "280 мл",
    price: "450 ₽",
    notes: "Светлый эспрессо на кристальном льду с сухим тоником и цедрой юдзу.",
    image: assetPath("/images/menu/espresso-tonic-yuzu.webp"),
  },
];

interface DemoMenuSectionProps {
  currentSlug: string;
  menuRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Единый демонстрационный раздел меню (#menu) и спокойный Footer для всех концепций.
 * Изображения меню загружаются строго при приближении к секции (IntersectionObserver),
 * чтобы не конкурировать с Hero LCP и не раздувать первоначальный вес страницы.
 */
export function DemoMenuSection({ currentSlug, menuRef }: DemoMenuSectionProps) {
  const localSectionRef = useRef<HTMLElement | null>(null);
  const [imagesReady, setImagesReady] = useState(false);

  const isFinalist = FINALIST_VARIANTS.some((v) => v.slug === currentSlug);
  const navVariants = isFinalist ? FINALIST_VARIANTS : ARCHIVE_VARIANTS;
  const currentMeta = [...FINALIST_VARIANTS, ...ARCHIVE_VARIANTS].find(
    (v) => v.slug === currentSlug
  );

  // Отложенная подгрузка 6 фото меню только при приближении пользователя к секции #menu
  useEffect(() => {
    const el = localSectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setImagesReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setImagesReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "420px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const assignSectionRef = (node: HTMLElement | null) => {
    localSectionRef.current = node;
    if (menuRef && "current" in menuRef) {
      menuRef.current = node;
    }
  };

  return (
    <>
      <section
        id="menu"
        ref={assignSectionRef}
        aria-label="Демонстрационная карта напитков NOIR COFFEE"
        className="relative z-20 border-t border-espresso/12 bg-ivory px-5 py-20 sm:px-8 md:px-12 lg:px-14 lg:py-28 xl:px-20"
      >
        <div className="mx-auto max-w-[1380px]">
          <div className="flex flex-col justify-between gap-6 border-b border-espresso/12 pb-10 lg:flex-row lg:items-end">
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-mocha"
                  aria-hidden="true"
                />
                <span
                  className="h-px w-6 bg-mocha/65"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                  Карта напитков
                </span>
              </div>
              <h2 className="font-serif text-[clamp(2.3rem,5.4vw,4.1rem)] font-normal leading-[1.02] tracking-[-0.024em] text-noir">
                Вкус тихого утра<span className="text-mocha">.</span>
              </h2>
            </div>

            <p className="max-w-[38ch] text-[14.5px] leading-[1.64] text-espresso/82 lg:text-right">
              Свежая обжарка малых лотов, точная температура воды и спокойная
              подача. Единый раздел меню для объективного сравнения переходов.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {DEMO_MENU_ITEMS.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col border-b border-espresso/12 pb-7"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border border-espresso/10 bg-sand/55">
                  {imagesReady && (
                    <img
                      src={item.image}
                      alt={item.name}
                      width={640}
                      height={480}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-noir)] group-hover:scale-[1.04]"
                    />
                  )}
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-3">
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-mocha-ink">
                    {item.category}
                  </span>
                  <span className="text-[11px] tracking-[0.08em] text-espresso/65">
                    {item.volume}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-[26px] font-normal leading-[1.12] tracking-[-0.015em] text-noir">
                    {item.name}
                  </h3>
                  <span className="shrink-0 text-[14px] font-medium tracking-[0.04em] text-noir">
                    {item.price}
                  </span>
                </div>

                <p className="mt-2.5 text-[13.5px] leading-[1.58] text-espresso/80">
                  {item.notes}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Спокойный Footer с возвратом в Creative Lab и переключением между версиями */}
      <footer
        id="find-us"
        aria-label="Подвал и навигация по лаборатории концепций"
        className="relative z-20 border-t border-espresso/14 bg-ivory px-5 pt-14 pb-[calc(86px+env(safe-area-inset-bottom,0px))] sm:px-8 md:px-12 lg:px-14 lg:py-16 xl:px-20"
      >
        <div className="mx-auto max-w-[1380px]">
          <div className="flex flex-col justify-between gap-8 border-b border-espresso/12 pb-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-serif text-[32px] font-medium leading-none tracking-[-0.03em] text-noir">
                noir<span className="text-mocha">.</span>
              </p>
              <p className="mt-3 max-w-[46ch] text-[13.5px] leading-[1.6] text-espresso/78">
                {currentMeta
                  ? `Активная концепция: ${currentMeta.index} — ${currentMeta.title}. ${currentMeta.tagline}.`
                  : "NOIR COFFEE — Creative Motion Laboratory."}
              </p>
            </div>

            <Link
              href="/"
              className="noir-cta inline-flex min-h-[48px] items-center justify-center gap-3 self-start bg-noir px-6 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-espresso focus-visible:ring-offset-2 focus-visible:ring-offset-ivory lg:self-auto"
            >
              <span aria-hidden="true">←</span>
              <span>NOIR Creative Lab</span>
            </Link>
          </div>

          <nav
            aria-label="Переключение концепций лаборатории"
            className={`mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
              isFinalist ? "lg:grid-cols-3" : "lg:grid-cols-5"
            }`}
          >
            {navVariants.map((variant) => {
              const isCurrent = variant.slug === currentSlug;
              return (
                <Link
                  key={variant.slug}
                  href={variant.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`flex flex-col justify-between border px-4 py-3.5 transition-colors duration-300 ${
                    isCurrent
                      ? "border-noir bg-noir text-ivory"
                      : "border-espresso/14 bg-ivory text-noir hover:border-espresso/40 hover:bg-sand/35"
                  }`}
                >
                  <span
                    className={`text-[10px] font-medium uppercase tracking-[0.22em] ${
                      isCurrent ? "text-sand/85" : "text-mocha-ink"
                    }`}
                  >
                    {variant.index}
                  </span>
                  <span className="mt-1.5 font-serif text-[19px] leading-tight">
                    {variant.title}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 flex flex-col justify-between gap-3 text-[11px] uppercase tracking-[0.16em] text-espresso/62 sm:flex-row">
            <span>NOIR COFFEE · Edition 02 · Creative Lab: Finalists</span>
            <span>08:00 — 22:00 · Свежая обжарка · Ручная экстракция</span>
          </div>
        </div>
      </footer>
    </>
  );
}
