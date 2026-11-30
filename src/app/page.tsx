import Link from "next/link";
import { LAB_VARIANTS } from "@/lib/variants";

export default function CreativeLabHomePage() {
  return (
    <div className="min-h-svh bg-ivory text-noir">
      {/* Шапка лаборатории в дизайн-системе NOIR Edition 02 */}
      <header className="sticky top-0 z-40 border-b border-espresso/12 bg-ivory/94 backdrop-blur-md pt-[env(safe-area-inset-top,0px)]">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-[80px] lg:px-14">
          <div className="flex items-baseline gap-3.5">
            <span className="font-serif text-[30px] font-medium leading-none tracking-[-0.03em] text-noir lg:text-[34px]">
              noir<span className="text-mocha">.</span>
            </span>
            <span className="hidden h-4 w-px bg-espresso/18 sm:inline-block" aria-hidden="true" />
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-mocha-ink sm:inline">
              Creative Motion Laboratory
            </span>
          </div>

          <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-espresso/75">
            5 концепций · Edition 02
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 pt-12 pb-20 sm:px-8 lg:px-14 lg:pt-16 lg:pb-28">
        {/* Вводный editorial-заголовок */}
        <section
          aria-label="О лаборатории"
          className="grid grid-cols-1 gap-8 border-b border-espresso/12 pb-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:pb-14"
        >
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
              <span className="h-px w-6 bg-mocha/65" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                NOIR Creative Lab
              </p>
            </div>
            <h1 className="font-serif text-[clamp(2.5rem,7vw,5rem)] font-normal leading-[0.98] tracking-[-0.025em] text-noir">
              Пять сценариев{" "}
              <span className="italic text-espresso">
                движения<span className="not-italic text-mocha">.</span>
              </span>
            </h1>
          </div>

          <div className="lg:pb-2">
            <p className="max-w-[46ch] text-[15px] leading-[1.65] text-espresso/85">
              Каждая демонстрация стартует с абсолютно идентичного утверждённого
              первого экрана NOIR COFFEE Edition 02 и завершается единой картой
              напитков. Все пять версий изолированы по коду и ресурсам, чтобы вы
              могли честно сравнить эстетику, плавность и вес на desktop и
              mobile.
            </p>
          </div>
        </section>

        {/* Сетка 5 независимых концепций */}
        <section aria-label="Каталог пяти концепций" className="mt-12 lg:mt-14">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {LAB_VARIANTS.map((variant) => (
              <article
                key={variant.slug}
                className="group flex flex-col justify-between border border-espresso/14 bg-ivory transition-colors duration-300 hover:border-espresso/32"
              >
                <div>
                  {/* Превью-блок концепции */}
                  <Link
                    href={variant.href}
                    className="relative block aspect-[16/10] w-full overflow-hidden border-b border-espresso/12 bg-sand/50"
                  >
                    <img
                      src={variant.previewImage}
                      alt={`Превью концепции ${variant.index} — ${variant.title}`}
                      width={800}
                      height={500}
                      loading={variant.index === "01" || variant.index === "02" ? "eager" : "lazy"}
                      decoding="async"
                      className={`h-full w-full transition-transform duration-700 [transition-timing-function:var(--ease-noir)] group-hover:scale-[1.04] ${
                        variant.slug === "zero-gravity"
                          ? "bg-gradient-to-b from-ivory via-sand/55 to-espresso/15 object-contain p-5"
                          : "object-cover"
                      }`}
                    />
                    <span className="absolute top-3.5 left-3.5 border border-espresso/15 bg-ivory/94 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.22em] text-noir backdrop-blur-sm">
                      {variant.index}
                    </span>
                  </Link>

                  <div className="p-6 lg:p-7">
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-mocha-ink">
                      {variant.tagline}
                    </p>
                    <h2 className="mt-2 font-serif text-[32px] font-normal leading-[1.06] tracking-[-0.02em] text-noir">
                      {variant.title}
                    </h2>
                    <p className="mt-3 text-[14px] leading-[1.6] text-espresso/85">
                      {variant.description}
                    </p>

                    {/* Технологии */}
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {variant.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="border border-espresso/14 bg-sand/30 px-2.5 py-1 text-[10.5px] tracking-[0.04em] text-espresso"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Особенности анимации */}
                    <ul className="mt-5 space-y-2 border-t border-espresso/10 pt-4 text-[13px] leading-[1.48] text-espresso/82">
                      {variant.motionFeatures.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <span
                            className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mocha"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Измеренные метрики */}
                    <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-espresso/10 pt-4 text-left">
                      <div>
                        <dt className="text-[9.5px] font-medium uppercase tracking-[0.16em] text-mocha-ink">
                          LH Desk / Mob
                        </dt>
                        <dd className="mt-0.5 text-[13px] font-medium text-noir">
                          {variant.metrics.desktopScore} / {variant.metrics.mobileScore}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9.5px] font-medium uppercase tracking-[0.16em] text-mocha-ink">
                          LCP Mob
                        </dt>
                        <dd className="mt-0.5 text-[13px] font-medium text-noir">
                          {variant.metrics.lcpMobile}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9.5px] font-medium uppercase tracking-[0.16em] text-mocha-ink">
                          First Load
                        </dt>
                        <dd className="mt-0.5 text-[13px] font-medium text-noir">
                          {variant.metrics.initialKb}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-4 text-[11.5px] leading-[1.48] text-espresso/68">
                      {variant.statusNote}
                    </p>
                  </div>
                </div>

                <div className="border-t border-espresso/12 p-5 lg:px-7">
                  <Link
                    href={variant.href}
                    className="noir-cta group/btn inline-flex min-h-[48px] w-full items-center justify-between bg-noir px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-espresso focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                  >
                    <span>Открыть концепцию</span>
                    <svg
                      width="24"
                      height="10"
                      viewBox="0 0 28 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="transition-transform duration-500 [transition-timing-function:var(--ease-noir)] group-hover/btn:translate-x-1.5"
                    >
                      <circle cx="2" cy="6" r="1.2" fill="currentColor" stroke="none" />
                      <path d="M5.5 6h20.5" />
                      <path d="m21.5 1.75 4.75 4.25-4.75 4.25" />
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Инженерные принципы лаборатории */}
        <section
          aria-label="Условия чистоты эксперимента"
          className="mt-16 grid grid-cols-1 gap-6 border-t border-espresso/12 pt-10 md:grid-cols-3"
        >
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-mocha-ink">
              Изоляция ресурсов
            </p>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-espresso/82">
              Каждый маршрут подключает свой модуль анимации динамически. При
              открытии одной концепции код и медиа остальных четырёх не
              загружаются.
            </p>
          </div>
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-mocha-ink">
              Быстрый доступ к меню
            </p>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-espresso/82">
              Кнопка «Смотреть меню» на каждом экране позволяет сразу перейти к
              карте напитков, минуя декоративный сценарий.
            </p>
          </div>
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-mocha-ink">
              Мобильная дисциплина
            </p>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-espresso/82">
              У каждого варианта самостоятельная мобильная адаптация с учётом
              безопасных зон, сокращённой дистанции скролла и{" "}
              <code className="text-[12px]">prefers-reduced-motion</code>.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
