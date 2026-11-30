"use client";

import type { NavItem } from "./Header";

interface HeroGridOverlayProps {
  titleBlockRef: React.RefObject<HTMLDivElement | null>;
  slotRef: React.RefObject<HTMLDivElement | null>;
  descBlockRef: React.RefObject<HTMLDivElement | null>;
  footerBlockRef: React.RefObject<HTMLDivElement | null>;
  ctaRef: React.RefObject<HTMLButtonElement | null>;
  onSelectSection: (item: NavItem) => void;
  /** Если передан слот-контент (например, для не-пинового Living Editorial), рендерится внутри правого слота */
  slotChildren?: React.ReactNode;
}

/**
 * Утверждённая композиция первого экрана NOIR COFFEE Edition 02.
 * Вынесена в общий компонент, чтобы гарантировать 100% визуальную идентичность
 * на scrollY = 0 во всех пяти экспериментальных версиях.
 */
export function HeroGridOverlay({
  titleBlockRef,
  slotRef,
  descBlockRef,
  footerBlockRef,
  ctaRef,
  onSelectSection,
  slotChildren,
}: HeroGridOverlayProps) {
  return (
    <div className="relative z-20 grid w-full flex-1 grid-cols-1 grid-rows-[auto_minmax(220px,1fr)_auto] lg:min-h-0 lg:grid-cols-[45fr_55fr] lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      {/* 1. Подпись и главный заголовок */}
      <div
        ref={titleBlockRef}
        className="px-5 pt-4 pb-3.5 sm:px-8 md:px-12 md:pt-7 md:pb-5 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:justify-end lg:border-r lg:border-espresso/12 lg:px-10 lg:pt-10 lg:pb-0 xl:px-14 2xl:px-20"
      >
        <div className="noir-fade noir-fade-eyebrow mb-2.5 flex items-center gap-2.5 lg:mb-6">
          <span
            className="h-1.5 w-1.5 rounded-full bg-mocha"
            aria-hidden="true"
          />
          <span
            className="h-px w-5 bg-mocha/65 lg:w-7"
            aria-hidden="true"
          />
          <p className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-mocha-ink lg:text-[11px]">
            Specialty Coffee
          </p>
        </div>

        <h1 className="font-serif text-[clamp(2.2rem,9.2vw,3.15rem)] font-normal leading-[0.98] tracking-[-0.024em] text-noir md:text-[clamp(3.2rem,6.4vw,4.1rem)] lg:text-[clamp(3rem,4.42vw,5.75rem)] lg:leading-[0.96]">
          <span className="noir-mask">
            <span className="noir-reveal-line noir-reveal-line-1 whitespace-nowrap">
              Искусство быть
            </span>
          </span>
          <span className="noir-mask">
            <span className="noir-reveal-line noir-reveal-line-2 italic text-espresso">
              в моменте<span className="not-italic text-mocha">.</span>
            </span>
          </span>
        </h1>
      </div>

      {/* 2. Геометрический слот фотографии (держит точные границы и линии 1px) */}
      <div
        ref={slotRef}
        aria-hidden={slotChildren ? undefined : true}
        className={`relative min-h-[220px] w-full overflow-hidden border-y border-espresso/12 md:mx-12 md:w-auto md:border lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mx-0 lg:h-full lg:min-h-0 lg:w-full lg:border-0 ${
          slotChildren ? "" : "pointer-events-none"
        }`}
      >
        {slotChildren}
      </div>

      {/* 3. Неделимый блок описания и авторской кнопки CTA */}
      <div
        ref={descBlockRef}
        className="px-5 pt-4 pb-6 sm:px-8 md:px-12 md:pt-6 md:pb-9 lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col lg:justify-start lg:border-r lg:border-espresso/12 lg:px-10 lg:pt-7 lg:pb-0 xl:px-14 xl:pt-8 2xl:px-20"
      >
        <p className="noir-fade noir-fade-subtitle max-w-[34ch] text-[14.5px] font-normal leading-[1.52] text-espresso/88 sm:text-[15px] md:text-[16px] lg:max-w-[32ch] lg:text-[15.5px] lg:leading-[1.64] xl:text-[16px]">
          Кофе с характером. Пространство, где можно замедлиться.
        </p>

        <div className="noir-fade noir-fade-cta mt-4 sm:mt-5 lg:mt-9 xl:mt-10">
          <button
            ref={ctaRef}
            type="button"
            data-target="#menu"
            onClick={() =>
              onSelectSection({
                id: "menu",
                label: "Меню",
                href: "#menu",
              })
            }
            className="noir-cta group inline-flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-6 bg-noir px-6 text-[11.5px] font-medium uppercase tracking-[0.2em] text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-espresso focus-visible:ring-offset-2 focus-visible:ring-offset-ivory sm:w-auto sm:min-w-[260px] lg:min-h-[56px] lg:min-w-0 lg:justify-center lg:gap-8 lg:px-9"
          >
            <span>Смотреть меню</span>
            <svg
              width="28"
              height="12"
              viewBox="0 0 28 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="transition-transform duration-500 [transition-timing-function:var(--ease-noir)] group-hover:translate-x-1.5"
            >
              <circle
                cx="2"
                cy="6"
                r="1.2"
                fill="currentColor"
                stroke="none"
              />
              <path d="M5.5 6h20.5" />
              <path d="m21.5 1.75 4.75 4.25-4.75 4.25" />
            </svg>
          </button>
        </div>
      </div>

      {/* 4. Нижний архитектурный регистр Desktop */}
      <div
        ref={footerBlockRef}
        className="hidden border-t border-r border-espresso/12 px-10 py-6 lg:col-start-1 lg:row-start-3 lg:block xl:px-14 2xl:px-20"
      >
        <div className="noir-fade noir-fade-footer flex items-center justify-between gap-4">
          <p className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.14em] text-mocha-ink xl:text-[11px] xl:tracking-[0.18em]">
            Свежая обжарка · Ручная экстракция
          </p>
          <p className="whitespace-nowrap text-[10.5px] tracking-[0.12em] text-espresso/75 xl:text-[11px]">
            08:00 — 22:00
          </p>
        </div>
      </div>
    </div>
  );
}
