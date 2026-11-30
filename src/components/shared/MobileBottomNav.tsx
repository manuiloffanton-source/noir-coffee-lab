"use client";

import type { NavItem } from "./Header";

interface MobileBottomNavProps {
  activeSection: string | null;
  visible: boolean;
  onSelectSection: (item: NavItem) => void;
}

const BOTTOM_NAV_ITEMS: (NavItem & { icon: React.ReactNode })[] = [
  {
    id: "menu",
    label: "Меню",
    href: "#menu",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z" />
        <path d="M16 9.5h2a2.25 2.25 0 0 1 0 4.5h-2" />
        <path d="M4 21h13" />
      </svg>
    ),
  },
  {
    id: "about",
    label: "О нас",
    href: "#about",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="8.25" />
        <path d="M12 11v4.2" />
        <circle cx="12" cy="8.2" r="0.55" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "find",
    label: "Адрес",
    href: "#find-us",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20.2s6.2-5.3 6.2-10.4a6.2 6.2 0 1 0-12.4 0c0 5.1 6.2 10.4 6.2 10.4Z" />
        <circle cx="12" cy="9.8" r="2" />
      </svg>
    ),
  },
];

// Вариант B: нижняя панель появляется только после прокрутки, когда основная кнопка CTA скрылась
// за верхним краем viewport, и полностью скрывается при открытии полноэкранного меню.
export function MobileBottomNav({
  activeSection,
  visible,
  onSelectSection,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Быстрая нижняя навигация"
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-espresso/14 bg-ivory/96 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)] transition-all duration-300 [transition-timing-function:var(--ease-noir)] will-change-transform lg:hidden ${
        visible
          ? "visible translate-y-0 opacity-100"
          : "invisible pointer-events-none translate-y-full opacity-0"
      }`}
    >
      <div className="mx-auto grid h-[54px] max-w-[480px] grid-cols-3 divide-x divide-espresso/12">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={() => onSelectSection(item)}
              aria-current={isActive ? "location" : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors active:opacity-65 ${
                isActive ? "text-noir" : "text-espresso/90 hover:text-noir"
              }`}
            >
              <span className={isActive ? "text-noir" : "text-mocha-ink"}>
                {item.icon}
              </span>
              <span className="text-[10px] font-medium uppercase leading-none tracking-[0.16em]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
