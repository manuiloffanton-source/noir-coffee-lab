"use client";

interface StatusToastProps {
  message: string | null;
  hidden?: boolean;
  onClose: () => void;
}

/**
 * Деликатное уведомление в стиле NOIR для якорных ссылок, которые относятся
 * к будущим разделам полной версии сайта.
 */
export function StatusToast({ message, hidden, onClose }: StatusToastProps) {
  const visible = Boolean(message) && !hidden;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-4 bottom-[calc(68px+env(safe-area-inset-bottom,0px))] z-50 flex justify-center transition-all duration-300 [transition-timing-function:var(--ease-noir)] lg:inset-x-auto lg:bottom-8 lg:left-10 xl:left-14 2xl:left-20 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      }`}
    >
      {visible && (
        <div className="pointer-events-auto flex items-center gap-4 border border-espresso/16 bg-ivory/98 px-4 py-3 text-[12.5px] leading-snug text-espresso shadow-[0_14px_40px_rgba(20,19,17,0.08)] backdrop-blur-md">
          <span>{message}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть уведомление"
            className="shrink-0 cursor-pointer text-[10.5px] font-medium uppercase tracking-[0.2em] text-mocha-ink transition-colors hover:text-noir"
          >
            OK
          </button>
        </div>
      )}
    </div>
  );
}
