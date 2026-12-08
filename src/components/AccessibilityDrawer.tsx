import React, { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Square, Volume2, X } from "lucide-react";
import { FONT_SCALES, useAccessibility } from "../context/AccessibilityContext";

export const UniversalAccessibilityIcon: React.FC<{ className?: string }> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="7.2" r="1.4" fill="currentColor" />
    <path
      d="M7.5 10.5H16.5M12 10.5V14.2M12 14.2L9.4 18.2M12 14.2L14.6 18.2"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function findTurkishVoice(): SpeechSynthesisVoice | null {
  if (
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    typeof window.speechSynthesis?.getVoices !== "function"
  ) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase() === "tr-tr");
  if (exact) return exact;
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("tr")) ?? null
  );
}

function extractReadableMainText(): string {
  if (typeof document === "undefined") return "";
  const mainEl = document.getElementById("main-content");
  if (!mainEl) return "";

  const clone = mainEl.cloneNode(true) as HTMLElement;
  const selectorsToStrip = [
    "[aria-hidden='true']",
    ".sr-only",
    "[role='dialog']",
    "nav",
    "footer",
    "iframe",
    "svg",
    "div.sticky",
    "header.sticky",
    ".md\\:hidden.fixed",
  ];

  selectorsToStrip.forEach((selector) => {
    clone.querySelectorAll(selector).forEach((el) => el.remove());
  });

  const rawText = (clone.textContent ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return rawText;
}

interface AccessibilityDrawerProps {
  mobileAppMode?: boolean;
}

export const AccessibilityDrawer: React.FC<AccessibilityDrawerProps> = ({
  mobileAppMode = false,
}) => {
  const {
    settings,
    isDrawerOpen,
    closeDrawer,
    lastTriggerRef,
    setFontScale,
    decreaseFontScale,
    increaseFontScale,
    toggleHighContrast,
    toggleReadingMode,
    toggleReduceMotion,
    resetSettings,
    announce,
  } = useAccessibility();

  const [hasTurkishVoice, setHasTurkishVoice] = useState<boolean>(() =>
    Boolean(findTurkishVoice())
  );
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef<boolean>(false);
  const speechSessionRef = useRef<number>(0);

  const stopSpeech = useCallback((shouldAnnounce = false) => {
    speechSessionRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Tarayıcı sentez durdurma hatasını yoksay
      }
    }
    setIsSpeaking(false);
    if (shouldAnnounce) {
      announce("Sesli okuma durduruldu.");
    }
  }, [announce]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      setHasTurkishVoice(false);
      return;
    }

    const syncVoices = () => {
      setHasTurkishVoice(Boolean(findTurkishVoice()));
    };

    syncVoices();
    const synth = window.speechSynthesis;
    synth.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      synth.removeEventListener?.("voiceschanged", syncVoices);
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      if (isSpeaking) {
        stopSpeech(false);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [isSpeaking, stopSpeech]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Yoksay
        }
      }
    };
  }, []);

  useEffect(() => {
    if (isDrawerOpen) {
      wasOpenRef.current = true;
      const container = drawerRef.current;

      const focusTimer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 20);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeDrawer();
          return;
        }

        if (event.key === "Tab" && container) {
          const items = Array.from(
            container.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter(
            (el) =>
              el.offsetParent !== null ||
              el === document.activeElement
          );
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
        window.clearTimeout(focusTimer);
        document.removeEventListener("keydown", handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      requestAnimationFrame(() => {
        lastTriggerRef.current?.focus();
      });
    }
  }, [isDrawerOpen, closeDrawer, lastTriggerRef]);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech(true);
      return;
    }

    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      return;
    }

    const voice = findTurkishVoice();
    if (!voice) {
      setHasTurkishVoice(false);
      return;
    }

    const text = extractReadableMainText();
    if (!text) {
      announce("Okunacak sayfa içeriği bulunamadı.");
      return;
    }

    try {
      window.speechSynthesis.cancel();
    } catch {
      // Yoksay
    }

    const sessionId = speechSessionRef.current + 1;
    speechSessionRef.current = sessionId;

    // Uzun metinleri tarayıcı sınırlarına takılmamak için cümle parçalarına böl
    const chunks =
      text.match(/[^.!?]+[.!?]*\s*/g)?.reduce<string[]>((acc, piece) => {
        const clean = piece.trim();
        if (!clean) return acc;
        const last = acc[acc.length - 1];
        if (last && last.length + clean.length + 1 <= 240) {
          acc[acc.length - 1] = `${last} ${clean}`;
        } else {
          acc.push(clean);
        }
        return acc;
      }, []) ?? [text];

    setIsSpeaking(true);
    announce("Sayfa sesli okunuyor.");

    let index = 0;
    const speakNext = () => {
      if (speechSessionRef.current !== sessionId) return;
      if (index >= chunks.length) {
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = "tr-TR";
      utterance.voice = voice;
      utterance.rate = 1;
      utterance.onend = () => {
        if (speechSessionRef.current !== sessionId) return;
        index += 1;
        speakNext();
      };
      utterance.onerror = () => {
        if (speechSessionRef.current !== sessionId) return;
        setIsSpeaking(false);
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    };

    speakNext();
  };

  const handleReset = () => {
    if (isSpeaking) {
      stopSpeech(false);
    }
    resetSettings();
  };

  if (!isDrawerOpen) return null;

  const canDecrease = settings.fontScale > FONT_SCALES[0];
  const canIncrease = settings.fontScale < FONT_SCALES[FONT_SCALES.length - 1];

  const panelPositionClasses = mobileAppMode
    ? "inset-x-0 bottom-0 max-h-[88dvh] max-w-[600px] mx-auto rounded-t-[16px] border-t border-x"
    : "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-[16px] border-t md:inset-y-0 md:right-0 md:left-auto md:bottom-0 md:w-[400px] md:max-w-full md:max-h-none md:rounded-none md:border-t-0 md:border-l";

  const radiusClass = mobileAppMode ? "rounded-[12px]" : "rounded-[4px]";

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className="absolute inset-0 bg-[#1E2D24]/40 backdrop-blur-[2px]"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <div
        ref={drawerRef}
        id="a11y-settings-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-drawer-title"
        className={`fixed ${panelPositionClasses} z-10 bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] shadow-xl flex flex-col overflow-hidden`}
      >
        <header className="px-4 sm:px-6 py-4 border-b border-[#E2DDD5] flex items-center justify-between gap-3 shrink-0 bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5 min-w-0">
            <UniversalAccessibilityIcon className="w-5 h-5 shrink-0 text-[#1E2D24]" />
            <h2
              id="a11y-drawer-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#1E2D24] truncate"
            >
              Erişilebilirlik
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Kapat, erişilebilirlik menüsü"
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#E2DDD5] text-sm font-medium shrink-0 transition-colors cursor-pointer ${radiusClass}`}
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kapat</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] flex flex-col gap-6">
          {/* 1) Yazı boyutu */}
          <section
            aria-labelledby="a11y-fontsize-heading"
            className="flex flex-col gap-3 pb-5 border-b border-[#E2DDD5]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3
                id="a11y-fontsize-heading"
                className="text-sm font-semibold text-[#1E2D24]"
              >
                Yazı boyutu
              </h3>
              <span className="text-xs font-semibold text-[#3F4D44] lining-nums tabular-nums">
                %{settings.fontScale}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={!canDecrease}
                onClick={decreaseFontScale}
                aria-label="A− yazı boyutunu küçült"
                className={`min-h-[44px] px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] disabled:opacity-45 disabled:hover:bg-[#FAF8F5] text-[#1E2D24] border border-[#1E2D24]/40 text-base font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${radiusClass}`}
              >
                A−
              </button>

              <button
                type="button"
                aria-pressed={settings.fontScale === 100}
                onClick={() => setFontScale(100)}
                aria-label={`A varsayılan yazı boyutu, yüzde ${settings.fontScale}`}
                className={`min-h-[44px] px-3 py-2 border text-base font-semibold transition-colors cursor-pointer ${radiusClass} ${
                  settings.fontScale === 100
                    ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                    : "bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border-[#1E2D24]/40"
                }`}
              >
                A
              </button>

              <button
                type="button"
                disabled={!canIncrease}
                onClick={increaseFontScale}
                aria-label="A+ yazı boyutunu büyüt"
                className={`min-h-[44px] px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] disabled:opacity-45 disabled:hover:bg-[#FAF8F5] text-[#1E2D24] border border-[#1E2D24]/40 text-base font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${radiusClass}`}
              >
                A+
              </button>
            </div>
          </section>

          {/* 2) Anahtarlar: Yüksek kontrast, Okuma kolaylığı, Hareketi azalt */}
          <div className="flex flex-col gap-4 pb-5 border-b border-[#E2DDD5]">
            {/* Yüksek kontrast modu */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span
                  id="a11y-contrast-label"
                  className="text-sm font-semibold text-[#1E2D24]"
                >
                  Yüksek kontrast modu
                </span>
                <span className="text-xs text-[#3F4D44] leading-snug">
                  Beyaz zemin, siyah metin ve belirgin kenarlıklar
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.highContrast}
                aria-labelledby="a11y-contrast-label"
                onClick={toggleHighContrast}
                className={`min-h-[44px] min-w-[64px] px-3 py-2 border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${radiusClass} ${
                  settings.highContrast
                    ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                    : "bg-[#EFECE6] text-[#1E2D24] border-[#1E2D24]/40 hover:bg-[#E2DDD5]"
                }`}
              >
                <span aria-hidden="true">
                  {settings.highContrast ? "Açık" : "Kapalı"}
                </span>
              </button>
            </div>

            {/* Okuma kolaylığı */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span
                  id="a11y-reading-label"
                  className="text-sm font-semibold text-[#1E2D24]"
                >
                  Okuma kolaylığı
                </span>
                <span className="text-xs text-[#3F4D44] leading-snug">
                  Geniş satır ve harf aralığı, düz yazı tipi
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.readingMode}
                aria-labelledby="a11y-reading-label"
                onClick={toggleReadingMode}
                className={`min-h-[44px] min-w-[64px] px-3 py-2 border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${radiusClass} ${
                  settings.readingMode
                    ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                    : "bg-[#EFECE6] text-[#1E2D24] border-[#1E2D24]/40 hover:bg-[#E2DDD5]"
                }`}
              >
                <span aria-hidden="true">
                  {settings.readingMode ? "Açık" : "Kapalı"}
                </span>
              </button>
            </div>

            {/* Hareketi azalt */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span
                  id="a11y-motion-label"
                  className="text-sm font-semibold text-[#1E2D24]"
                >
                  Hareketi azalt
                </span>
                <span className="text-xs text-[#3F4D44] leading-snug">
                  Animasyon ve geçiş efektlerini kapatır
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.reduceMotion}
                aria-labelledby="a11y-motion-label"
                onClick={toggleReduceMotion}
                className={`min-h-[44px] min-w-[64px] px-3 py-2 border text-xs font-semibold shrink-0 transition-colors cursor-pointer ${radiusClass} ${
                  settings.reduceMotion
                    ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                    : "bg-[#EFECE6] text-[#1E2D24] border-[#1E2D24]/40 hover:bg-[#E2DDD5]"
                }`}
              >
                <span aria-hidden="true">
                  {settings.reduceMotion ? "Açık" : "Kapalı"}
                </span>
              </button>
            </div>
          </div>

          {/* 3) Sayfayı sesli oku (yalnızca tarayıcıda Türkçe ses varsa gösterilir) */}
          {hasTurkishVoice && (
            <section
              aria-labelledby="a11y-speech-heading"
              className="flex flex-col gap-2.5 pb-5 border-b border-[#E2DDD5]"
            >
              <h3
                id="a11y-speech-heading"
                className="text-sm font-semibold text-[#1E2D24]"
              >
                Sayfayı sesli oku
              </h3>
              <button
                type="button"
                aria-pressed={isSpeaking}
                onClick={handleToggleSpeech}
                className={`min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border text-sm font-semibold transition-colors cursor-pointer ${radiusClass} ${
                  isSpeaking
                    ? "bg-[#A8481F] hover:bg-[#943E1A] text-white border-[#A8481F]"
                    : "bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] border-[#1E2D24]"
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Durdur</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Oku</span>
                  </>
                )}
              </button>
            </section>
          )}

          {/* 4) Ayarları sıfırla */}
          <div>
            <button
              type="button"
              onClick={handleReset}
              className={`min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24]/40 text-sm font-medium transition-colors cursor-pointer ${radiusClass}`}
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ayarları sıfırla</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
