import React, { useEffect, useRef } from "react";

export const SkipToContent: React.FC<{ targetId?: string }> = ({
  targetId = "main-content",
}) => {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 inline-flex items-center justify-center min-h-[44px] px-4 py-2 bg-[#1E2D24] text-[#FAF8F5] text-sm font-medium rounded-[4px] border border-[#1E2D24]"
    >
      İçeriğe atla
    </a>
  );
};

interface LiveAnnouncerProps {
  message: string;
  politeness?: "polite" | "assertive";
}

export const LiveAnnouncer: React.FC<LiveAnnouncerProps> = ({
  message,
  politeness = "polite",
}) => {
  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
};

interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  title: string;
  mobileAppMode?: boolean;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const AccessibleModal: React.FC<AccessibleModalProps> = ({
  isOpen,
  onClose,
  titleId,
  title,
  mobileAppMode = false,
  maxWidthClass = "max-w-lg",
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const container = containerRef.current;

    const getFocusable = () => {
      if (!container) return [];
      return Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusable = getFocusable();
    if (focusable.length > 0) {
      focusable[0].focus();
    } else {
      container?.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab") {
        const items = getFocusable();
        if (items.length === 0) return;

        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2D24]/40 backdrop-blur-[2px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`w-full ${maxWidthClass} max-h-[85dvh] overflow-y-auto bg-[#FAF8F5] border border-[#E2DDD5] p-6 text-[#1E2D24] ${
          mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
        }`}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2DDD5]">
          <h2 id={titleId} className="font-display text-2xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className={`touch-target inline-flex items-center justify-center px-3 text-sm font-medium text-[#1E2D24] border border-[#E2DDD5] hover:bg-[#EFECE6] transition-colors cursor-pointer ${
              mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
            }`}
          >
            Kapat
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
};

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: (inputProps: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  error,
  required = false,
  children,
}) => {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[#1E2D24]">
        {label}
        {required && (
          <span className="ml-1 text-[#A8481F]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#A8481F]">
          {error}
        </p>
      )}
    </div>
  );
};
