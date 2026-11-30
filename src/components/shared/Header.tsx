"use client";

import { useEffect, useRef } from "react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: "menu", label: "Меню", href: "#menu" },
  { id: "about", label: "О нас", href: "#about" },
  { id: "space", label: "Пространство", href: "#space" },
  { id: "find", label: "Как нас найти", href: "#find-us" },
];

interface HeaderProps {
  headerRef?: React.RefObject<HTMLElement | null>;
  menuOpen: boolean;
  activeSection: string | null;
  onMenuOpenChange: (open: boolean) => void;
  onSelectSection: (item: NavItem) => void;
}

export function Header({
  headerRef,
  menuOpen,
  activeSection,
  onMenuOpenChange,
  onSelectSection,
}: HeaderProps) {
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);
  const savedScrollYRef = useRef(0);
  const wasOpenRef = useRef(false);

  // Управление фокусом, Escape, блокировкой фоновой прокрутки и её восстановлением
  useEffect(() => {
    if (menuOpen) {
      wasOpenRef.current = true;
      savedScrollYRef.current = window.scrollY;

      document.body.style.position = "fixed";
      document.body.style.top = `-${savedScrollYRef.current}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";

      const focusTimer = window.setTimeout(() => {
        firstItemRef.current?.focus();
      }, 120);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onMenuOpenChange(false);
          return;
        }

        if (event.key === "Tab" && drawerRef.current) {
          const focusables: HTMLElement[] = [];
          if (menuButtonRef.current) focusables.push(menuButtonRef.current);
          drawerRef.current
            .querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")
            .forEach((el) => focusables.push(el));

          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const scrollY = savedScrollYRef.current;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      window.scrollTo(0, scrollY);
      menuButtonRef.current?.focus();
    }
  }, [menuOpen, onMenuOpenChange]);

  const handleNavClick = (item: NavItem) => {
    onMenuOpenChange(false);
    onSelectSection(item);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 border-b border-espresso/12 bg-ivory/94 backdrop-blur-md pt-[env(safe-area-inset-top,0px)]"
      >
        <div className="noir-header-fade flex h-[56px] w-full items-center justify-between px-5 sm:px-8 lg:h-[80px] lg:px-10 xl:px-14 2xl:px-20">
          {/* Минималистичный логотип noir. */}
          <a
            href="#hero"
            aria-label="noir. — на главную"
            onClick={() => onMenuOpenChange(false)}
            className="font-serif text-[29px] font-medium leading-none tracking-[-0.03em] text-noir transition-opacity duration-300 hover:opacity-75 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-espresso/50 lg:text-[33px]"
          >
            noir<span className="text-mocha">.</span>
          </a>

          {/* Навигация Desktop — читаемая, оптически выверенная, с фирменным акцентом точки */}
          <nav
            aria-label="Основная навигация"
            className="hidden items-center gap-9 xl:gap-11 lg:flex"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={isActive ? "true" : "false"}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => handleNavClick(item)}
                  className="noir-nav-link cursor-pointer py-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-espresso transition-colors duration-300 hover:text-noir focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-espresso/50 focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Кнопка мобильного меню (область нажатия 44x44px) с плавным превращением в крестик */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => onMenuOpenChange(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-fullscreen-menu"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-noir transition-opacity active:opacity-65 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-espresso/50 lg:hidden"
          >
            <span className="relative flex h-[13px] w-[22px] flex-col justify-between">
              <span
                className={`block h-[1.25px] w-full bg-noir transition-transform duration-300 [transition-timing-function:var(--ease-noir)] ${
                  menuOpen ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.25px] bg-noir transition-all duration-300 [transition-timing-function:var(--ease-noir)] ${
                  menuOpen
                    ? "w-full -translate-y-[5.75px] -rotate-45"
                    : "ml-auto w-[15px]"
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      {/* Полноэкранное мобильное меню — чистая композиция без лишнего заголовка и цифр */}
      <div
        ref={drawerRef}
        id="mobile-fullscreen-menu"
        role="dialog"
        aria-modal={menuOpen ? "true" : undefined}
        aria-label="Меню сайта"
        aria-hidden={!menuOpen}
        data-open={menuOpen ? "true" : "false"}
        className="mobile-drawer fixed inset-0 z-40 flex flex-col justify-between bg-ivory px-6 pt-[calc(80px+env(safe-area-inset-top,0px))] pb-[calc(32px+env(safe-area-inset-bottom,0px))] lg:hidden"
      >
        <div className="mt-10 mb-auto py-2">
          <nav aria-label="Мобильная навигация" className="flex flex-col border-t border-espresso/14">
            {PRIMARY_NAV_ITEMS.map((item, index) => (
              <button
                key={item.id}
                ref={index === 0 ? firstItemRef : undefined}
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => handleNavClick(item)}
                className="group flex min-h-[68px] w-full items-center justify-between border-b border-espresso/14 py-4 text-left transition-colors active:bg-sand/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-espresso/50"
              >
                <span className="noir-mask">
                  <span
                    className="mobile-drawer-item block font-serif text-[clamp(2rem,8.8vw,2.6rem)] font-normal leading-[1.08] tracking-[-0.02em] text-noir transition-colors group-hover:text-espresso"
                    style={{
                      transitionDelay: menuOpen ? `${80 + index * 45}ms` : "0ms",
                    }}
                  >
                    {item.label}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="mobile-drawer-item ml-4 inline-flex items-center text-mocha-ink transition-transform duration-300 group-hover:translate-x-1"
                  style={{
                    transitionDelay: menuOpen ? `${100 + index * 45}ms` : "0ms",
                  }}
                >
                  <svg
                    width="18"
                    height="10"
                    viewBox="0 0 18 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 5h15" />
                    <path d="m12 1.25 4 3.75-4 3.75" />
                  </svg>
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mobile-drawer-meta flex items-start gap-3 border-t border-espresso/10 pt-5">
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-mocha" aria-hidden="true" />
          <p className="text-[12.5px] leading-[1.55] text-espresso/82">
            Кофе с характером. Пространство, где можно замедлиться.
          </p>
        </div>
      </div>
    </>
  );
}
