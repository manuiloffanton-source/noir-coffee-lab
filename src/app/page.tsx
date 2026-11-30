import Link from "next/link";
import { ARCHIVE_VARIANTS, FINALIST_VARIANTS } from "@/lib/variants";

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
              Creative Lab · Finalists
            </span>
          </div>

          <span className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-espresso/75">
            3 финалиста · Edition 02
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 pt-12 pb-20 sm:px-8 lg:px-14 lg:pt-16 lg:pb-28">
        {/* === ВВОДНЫЙ ЗАГОЛОВОК FINALISTS === */}
        <section
          aria-label="О разделе Finalists"
          className="grid grid-cols-1 gap-8 border-b border-espresso/12 pb-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:pb-14"
        >
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mocha" aria-hidden="true" />
              <span className="h-px w-6 bg-mocha/65" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
                NOIR Creative Lab · Finalists
              </p>
            </div>
            <h1 className="font-serif text-[clamp(2.5rem,7vw,5rem)] font-normal leading-[0.98] tracking-[-0.025em] text-noir">
              Три финальных{" "}
              <span className="italic text-espresso">
                решения<span className="not-italic text-mocha">.</span>
              </span>
            </h1>
          </div>

          <div className="lg:pb-2">
            <p className="max-w-[46ch] text-[15px] leading-[1.65] text-espresso/85">
              На основе двух выбранных направлений (01 Cinematic Expansion и 05
              Living Editorial) созданы три независимые финальные версии. Каждая
              сохраняет утверждённый первый экран NOIR и переходит в единую
              карту напитков.
            </p>
          </div>
        </section>

        {/* === ГЛАВНЫЙ РАЗДЕЛ: FINALISTS (A, B, C) === */}
        <section aria-label="Раздел Finalists" className="mt-12 lg:mt-14">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
            <h2 className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
              Finalists · A / B / C
            </h2>
            <span className="text-[11px] tracking-[0.06em] text-espresso/65">
              Изолированные маршруты и ресурсы
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {FINALIST_VARIANTS.map((variant) => (
              <article
                key={variant.slug}
                className="group flex flex-col justify-between border border-espresso/16 bg-ivory transition-colors duration-300 hover:border-espresso/36"
              >
                <div>
                  <Link
                    href={variant.href}
                    className="relative block aspect-[16/10] w-full overflow-hidden border-b border-espresso/12 bg-sand/50"
                  >
                    <img
                      src={variant.previewImage}
                      alt={`Превью Варианта ${variant.index} — ${variant.title}`}
                      width={800}
                      height={500}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-noir)] group-hover:scale-[1.04]"
                    />
                    <span className="absolute top-3.5 left-3.5 border border-noir/15 bg-noir px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.22em] text-ivory">
                      Вариант {variant.index}
                    </span>
                  </Link>

                  <div className="p-6 lg:p-7">
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-mocha-ink">
                      {variant.tagline}
                    </p>
                    <h3 className="mt-2 font-serif text-[32px] font-normal leading-[1.06] tracking-[-0.02em] text-noir">
                      {variant.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.62] text-espresso/85">
                      {variant.description}
                    </p>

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

                    <ul className="mt-5 space-y-2 border-t border-espresso/10 pt-4 text-[13px] leading-[1.5] text-espresso/82">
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
                  </div>
                </div>

                <div className="border-t border-espresso/12 p-5 lg:px-7">
                  <Link
                    href={variant.href}
                    className="noir-cta group/btn inline-flex min-h-[50px] w-full items-center justify-between bg-noir px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-espresso focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                  >
                    <span>Открыть Вариант {variant.index}</span>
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

        {/* === АРХИВ РАУНДА 1 (01–05): СОХРАНЁН ДЛЯ СРАВНЕНИЯ И ВОССТАНОВЛЕНИЯ === */}
        <section
          aria-label="Архив первых пяти экспериментальных версий"
          className="mt-20 border-t border-espresso/12 pt-12 lg:mt-24"
        >
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.26em] text-mocha-ink">
              Архив раунда 1 · Исходные 5 концепций
            </h2>
            <p className="text-[12.5px] text-espresso/68">
              Сохранены для сравнения и восстановления (01 и 05 легли в основу Finalists)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ARCHIVE_VARIANTS.map((variant) => {
              const selectedBase = variant.index === "01" || variant.index === "05";
              return (
                <Link
                  key={variant.slug}
                  href={variant.href}
                  className={`group flex flex-col justify-between border p-4 transition-colors duration-300 ${
                    selectedBase
                      ? "border-espresso/28 bg-sand/22 hover:border-noir hover:bg-sand/40"
                      : "border-espresso/12 bg-ivory hover:border-espresso/30 hover:bg-sand/20"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-mocha-ink">
                        {variant.index}
                      </span>
                      {selectedBase && (
                        <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-espresso">
                          База финала
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-serif text-[21px] leading-tight text-noir">
                      {variant.title}
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-[1.45] text-espresso/72">
                      {variant.tagline}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-espresso/75 group-hover:text-noir">
                    <span>Открыть</span>
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
