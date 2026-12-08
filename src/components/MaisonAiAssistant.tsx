import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ExternalLink, Phone, Send, X } from "lucide-react";
import { useAccessibility } from "../context/AccessibilityContext";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";
import {
  AiActionLink,
  evaluateMaisonAiMessage,
  PendingAiTopic,
} from "./maisonAiRules";

interface ChatMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  quickReplies?: string[];
  actions?: AiActionLink[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome-1",
  sender: "assistant",
  text: "Merhaba! Teşhis koymam ve ilaç önermem; randevu, aşı takvimi ve kliniğe ulaşım konularında yardımcı olabilirim.",
  quickReplies: [
    "Randevu almak istiyorum",
    "Acil bir durum var",
    "Konumu gönder",
    "Aşı takvimim",
  ],
  actions: [],
};

function renderSafeMessageText(text: string): React.ReactNode {
  const phoneDisplay = MAISON.klinik.telefonGorunen;
  if (!text.includes(phoneDisplay)) {
    return text;
  }

  const parts = text.split(phoneDisplay);
  return parts.map((part, index) => (
    <React.Fragment key={index}>
      {part}
      {index < parts.length - 1 && (
        <a
          href={`tel:${MAISON.klinik.telefon}`}
          className="font-semibold underline underline-offset-2 text-[#1E2D24] hover:text-[#55645B] lining-nums tabular-nums"
        >
          {phoneDisplay}
        </a>
      )}
    </React.Fragment>
  ));
}

const MaisonCatAssistantIcon: React.FC<{ className?: string }> = ({
  className = "w-7 h-7",
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Kulaklık tacı: logo kirişi diliyle uyumlu tek renk silüet yay */}
    <path
      d="M11 36C11 18.5 19.5 10 32 10C44.5 10 53 18.5 53 36"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    {/* Sol ve sağ kulaklık yastıkları */}
    <rect x="6.5" y="31" width="7.5" height="16" rx="3.75" fill="currentColor" />
    <rect x="50" y="31" width="7.5" height="16" rx="3.75" fill="currentColor" />
    {/* Dik kulaklı yalın kedi başı tek renk silüeti (logo diliyle uyumlu) */}
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M18.5 31L21 19L29 26.5C31 26 33 26 35 26.5L43 19L45.5 31C46.7 33.5 47.5 36.4 47.5 39.2C47.5 47.6 40.6 53.5 32 53.5C23.4 53.5 16.5 47.6 16.5 39.2C16.5 36.4 17.3 33.5 18.5 31ZM24 38.5C24 37.1 25.1 36 26.4 36C27.7 36 28.8 37.1 28.8 38.5C28.8 39.9 27.7 41 26.4 41C25.1 41 24 39.9 24 38.5ZM35.2 38.5C35.2 37.1 36.3 36 37.6 36C38.9 36 40 37.1 40 38.5C40 39.9 38.9 41 37.6 41C36.3 41 35.2 39.9 35.2 38.5Z"
      fill="currentColor"
    />
  </svg>
);

interface MaisonAiAssistantProps {
  onAnnounce?: (message: string) => void;
  onNavigateRoute?: (href: string) => void;
  mobileAppMode?: boolean;
  hasBottomActionBar?: boolean;
}

export const MaisonAiAssistant: React.FC<MaisonAiAssistantProps> = ({
  onAnnounce,
  onNavigateRoute,
  mobileAppMode = false,
  hasBottomActionBar = false,
}) => {
  const { settings } = useAccessibility();
  const { aktifKullanici } = useAppState();
  const currentUserId = aktifKullanici?.id ?? null;

  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isCollapsedOnScroll, setIsCollapsedOnScroll] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [pendingTopic, setPendingTopic] = useState<PendingAiTopic | null>(null);
  const [pendingSymptomWord, setPendingSymptomWord] = useState<string | null>(
    null
  );
  const lastScrollYRef = useRef(0);

  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messageLogRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const prevUserIdRef = useRef<string | null>(currentUserId);
  const wasOpenRef = useRef(false);
  const skipRestoreFocusRef = useRef(false);
  const pendingTopicRef = useRef<PendingAiTopic | null>(pendingTopic);
  const pendingSymptomWordRef = useRef<string | null>(pendingSymptomWord);
  const aktifKullaniciRef = useRef(aktifKullanici);

  pendingTopicRef.current = pendingTopic;
  pendingSymptomWordRef.current = pendingSymptomWord;
  aktifKullaniciRef.current = aktifKullanici;

  // Kullanıcı giriş veya çıkış yaptığında sohbet geçmişini ve bekleyen konuyu sıfırla
  useEffect(() => {
    if (prevUserIdRef.current !== currentUserId) {
      prevUserIdRef.current = currentUserId;
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      setMessages([WELCOME_MESSAGE]);
      setInputValue("");
      setIsTyping(false);
      setPendingTopic(null);
      setPendingSymptomWord(null);
    }
  }, [currentUserId]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Sayfa aşağı kaydırılırken küçük yuvarlak ikona küçül; yukarı veya sayfa başında etiketiyle genişle
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncFromTop = () => {
      const y = window.scrollY;
      lastScrollYRef.current = y;
      if (y <= 80) {
        setIsCollapsedOnScroll(false);
      }
    };

    syncFromTop();

    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY <= 80) {
        setIsCollapsedOnScroll(false);
      } else if (currentY - lastScrollYRef.current > 8) {
        setIsCollapsedOnScroll(true);
      } else if (lastScrollYRef.current - currentY > 8) {
        setIsCollapsedOnScroll(false);
      }
      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("hashchange", syncFromTop);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", syncFromTop);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncViewport = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  // Açılış / kapanış 200 ms geçiş yönetimi (reduced-motion açıkken anında)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (isOpen) {
      setIsMounted(true);
      if (prefersReduced) {
        setIsVisible(true);
      } else {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsVisible(true);
          });
        });
      }
    } else if (isMounted) {
      setIsVisible(false);
      if (prefersReduced) {
        setIsMounted(false);
      } else {
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          setIsMounted(false);
        }, 200);
      }
    }
  }, [isOpen, isMounted]);

  // Odak yönetimi (açılınca mesaj kutusuna, kapanınca düğmeye) ve odak tuzağı
  useEffect(() => {
    if (isOpen && isMounted) {
      wasOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 30);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setIsOpen(false);
          return;
        }

        if (event.key === "Tab") {
          const dialog = dialogRef.current;
          if (!dialog) return;

          const focusable = Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          );

          if (focusable.length === 0) return;

          const first = focusable[0];
          const last = focusable[focusable.length - 1];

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
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      if (skipRestoreFocusRef.current) {
        skipRestoreFocusRef.current = false;
      } else {
        triggerButtonRef.current?.focus();
      }
    }
  }, [isOpen, isMounted]);

  // Yeni mesajda veya yazıyor göstergesinde liste aşağı kaysın
  useEffect(() => {
    const logEl = messageLogRef.current;
    if (!logEl) return;
    logEl.scrollTop = logEl.scrollHeight;
  }, [messages, isTyping, isVisible]);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");

    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }

    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      typingTimerRef.current = null;
      const reply = evaluateMaisonAiMessage({
        rawInput: trimmed,
        aktifKullanici: aktifKullaniciRef.current,
        pendingTopic: pendingTopicRef.current,
        pendingSymptomWord: pendingSymptomWordRef.current,
      });

      setIsTyping(false);
      setPendingTopic(reply.nextPendingTopic);
      setPendingSymptomWord(reply.nextPendingSymptomWord);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: "assistant",
          text: reply.text,
          quickReplies: reply.quickReplies,
          actions: reply.actions,
        },
      ]);
      onAnnounce?.(reply.text);
    }, 600);
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendMessage(inputValue);
  };

  const handleTextareaKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(inputValue);
    }
  };

  const isMobileIconOnlyAtLargeFont =
    (mobileAppMode || isMobileViewport) && settings.fontScale >= 130;
  const isIconOnly = isCollapsedOnScroll || isMobileIconOnlyAtLargeFont;

  const triggerBottomOffsetClass = mobileAppMode
    ? hasBottomActionBar
      ? "bottom-[calc(9.5rem+env(safe-area-inset-bottom))]"
      : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]"
    : "bottom-[calc(4.25rem+env(safe-area-inset-bottom))] md:bottom-6";

  const triggerPillClass = `min-h-[48px] min-w-[48px] h-12 max-w-[calc(100vw-32px)] rounded-full bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] border border-[#1E2D24] shadow-md inline-flex items-center justify-center transition-[padding,gap,background-color] duration-200 ease-out motion-reduce:transition-none cursor-pointer ${
    isIconOnly ? "w-12 px-0 gap-0" : "w-auto px-4 gap-2"
  }`;

  const drawerLayoutClass = mobileAppMode
    ? `inset-x-0 bottom-0 h-[85dvh] max-h-[85dvh] max-w-[520px] mx-auto border-t border-x border-[#E2DDD5] rounded-t-2xl ${
        isVisible ? "translate-y-0" : "translate-y-full"
      }`
    : `inset-x-0 bottom-0 h-[85dvh] max-h-[85dvh] md:inset-y-0 md:left-auto md:right-0 md:w-[400px] md:h-full md:max-h-full border-t md:border-t-0 md:border-l border-[#E2DDD5] rounded-t-2xl md:rounded-none ${
        isVisible
          ? "translate-y-0 md:translate-x-0"
          : "translate-y-full md:translate-y-0 md:translate-x-full"
      }`;

  return (
    <>
      {/* 1) Sağ altta kaydırmaya duyarlı yüzen düğme */}
      {mobileAppMode ? (
        <div
          className={`fixed ${triggerBottomOffsetClass} inset-x-0 max-w-[600px] mx-auto px-4 flex justify-end pointer-events-none z-40`}
        >
          <button
            ref={triggerButtonRef}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Maison AI"
            aria-expanded={isOpen}
            aria-controls="maison-ai-drawer"
            className={`pointer-events-auto ${triggerPillClass}`}
          >
            <MaisonCatAssistantIcon className="w-7 h-7 shrink-0" />
            {!isIconOnly && (
              <span className="text-sm font-medium whitespace-nowrap overflow-visible">
                Maison AI
              </span>
            )}
          </button>
        </div>
      ) : (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Maison AI"
          aria-expanded={isOpen}
          aria-controls="maison-ai-drawer"
          className={`fixed ${triggerBottomOffsetClass} right-4 sm:right-6 z-40 ${triggerPillClass}`}
        >
          <MaisonCatAssistantIcon className="w-7 h-7 shrink-0" />
          {!isIconOnly && (
            <span className="text-sm font-medium whitespace-nowrap overflow-visible">
              Maison AI
            </span>
          )}
        </button>
      )}

      {/* 2) Çekmece (masaüstünde sağdan 400 px, dar ekranda / uygulama modunda alttan ~%85) */}
      {isMounted && (
        <div
          className={`fixed inset-0 z-50 transition-opacity duration-200 motion-reduce:transition-none ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
          role="presentation"
        >
          {/* Yarı saydam perde */}
          <div
            className="absolute inset-0 bg-[#1E2D24]/40 backdrop-blur-[2px]"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <div
            ref={dialogRef}
            id="maison-ai-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="maison-ai-title"
            className={`absolute bg-[#FAF8F5] text-[#1E2D24] shadow-xl flex flex-col overflow-hidden transition-transform duration-200 ease-out motion-reduce:transition-none ${drawerLayoutClass}`}
          >
            {/* Başlık alanı */}
            <header className="px-4 sm:px-5 py-3.5 border-b border-[#E2DDD5] bg-[#FAF8F5] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-[#1E2D24] text-[#FAF8F5] flex items-center justify-center shrink-0">
                  <MaisonCatAssistantIcon className="w-6 h-6" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="maison-ai-title"
                    className="font-display text-2xl font-semibold leading-tight text-[#1E2D24]"
                  >
                    Maison AI
                  </h2>
                  <p className="text-xs text-[#3F4D44] leading-snug">
                    Kural tabanlı yönlendirme asistanı
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#E2DDD5] text-sm font-medium shrink-0 transition-colors cursor-pointer ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kapat</span>
              </button>
            </header>

            {/* Sürekli görünen ince acil yönlendirme satırı (terrakotta dolgusuz) */}
            <div className="px-4 sm:px-5 py-2 border-b border-[#E2DDD5] bg-[#EFECE6]/60 text-xs sm:text-sm text-[#1E2D24] flex flex-wrap items-center gap-x-1.5 gap-y-1 shrink-0">
              <Phone className="w-3.5 h-3.5 shrink-0 text-[#1E2D24]" aria-hidden="true" />
              <span>Acil durumda doğrudan arayın:</span>
              <a
                href={`tel:${MAISON.klinik.telefon}`}
                className="min-h-[44px] inline-flex items-center font-semibold text-[#1E2D24] underline underline-offset-2 hover:text-[#55645B] lining-nums tabular-nums"
              >
                {MAISON.klinik.telefonGorunen}
              </a>
            </div>

            {/* 3) Sohbet mesaj listesi */}
            <div
              ref={messageLogRef}
              role="log"
              aria-live="polite"
              aria-busy={isTyping}
              aria-label="Maison AI sohbet geçmişi"
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col gap-4"
            >
              {messages.map((msg, index) => {
                const isAssistant = msg.sender === "assistant";
                const isLatestMessage = index === messages.length - 1;
                const actions = msg.actions ?? [];
                const quickReplies = isLatestMessage ? (msg.quickReplies ?? []) : [];

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-2.5 ${
                      isAssistant ? "items-start" : "items-end"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] px-4 py-3 text-base leading-relaxed whitespace-pre-line ${
                        mobileAppMode ? "rounded-[14px]" : "rounded-[4px]"
                      } ${
                        isAssistant
                          ? "bg-[#EFECE6] text-[#1E2D24] border border-[#E2DDD5]"
                          : "bg-[#1E2D24] text-[#FAF8F5]"
                      }`}
                    >
                      {isAssistant ? renderSafeMessageText(msg.text) : msg.text}
                    </div>

                    {isAssistant &&
                      (actions.length > 0 || quickReplies.length > 0) && (
                        <div
                          className="flex flex-wrap gap-2 w-full"
                          aria-label="Hızlı işlemler ve yanıtlar"
                        >
                          {actions.map((action) => {
                            const isEmergency = action.variant === "emergency";
                            const isPrimary = action.variant === "primary";
                            return (
                              <a
                                key={`${msg.id}-${action.label}`}
                                href={action.href}
                                target={action.external ? "_blank" : undefined}
                                rel={
                                  action.external
                                    ? "noopener noreferrer"
                                    : undefined
                                }
                                onClick={(event) => {
                                  if (!action.external && action.href.startsWith("#/")) {
                                    event.preventDefault();
                                    skipRestoreFocusRef.current = true;
                                    setIsOpen(false);
                                    if (onNavigateRoute) {
                                      onNavigateRoute(action.href);
                                    } else {
                                      window.location.hash = action.href;
                                    }
                                  }
                                }}
                                className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-semibold transition-colors ${
                                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                                } ${
                                  isEmergency
                                    ? "bg-[#A8481F] hover:bg-[#943E1A] text-white"
                                    : isPrimary
                                    ? "bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5]"
                                    : "bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24]/40"
                                }`}
                              >
                                {isEmergency && (
                                  <Phone
                                    className="w-4 h-4 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{action.label}</span>
                                {action.external ? (
                                  <ExternalLink
                                    className="w-3.5 h-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  !isEmergency && (
                                    <ArrowRight
                                      className="w-4 h-4 shrink-0"
                                      aria-hidden="true"
                                    />
                                  )
                                )}
                              </a>
                            );
                          })}

                          {quickReplies.map((label) => (
                            <button
                              key={`${msg.id}-${label}`}
                              type="button"
                              onClick={() => sendMessage(label)}
                              className={`min-h-[44px] px-3.5 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24]/40 text-sm font-medium text-left transition-colors cursor-pointer ${
                                mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-start">
                  <div
                    className={`px-4 py-3 bg-[#EFECE6] border border-[#E2DDD5] inline-flex items-center gap-1.5 ${
                      mobileAppMode ? "rounded-[14px]" : "rounded-[4px]"
                    }`}
                    role="status"
                    aria-label="Maison AI yanıt yazıyor"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#1E2D24] animate-ai-dot-1" aria-hidden="true" />
                    <span className="w-2 h-2 rounded-full bg-[#1E2D24] animate-ai-dot-2" aria-hidden="true" />
                    <span className="w-2 h-2 rounded-full bg-[#1E2D24] animate-ai-dot-3" aria-hidden="true" />
                    <span className="sr-only">Maison AI yanıt yazıyor</span>
                  </div>
                </div>
              )}
            </div>

            {/* Alt alan: mesaj giriş formu */}
            <div className="px-4 sm:px-5 py-3.5 border-t border-[#E2DDD5] bg-[#FAF8F5] flex flex-col gap-3 shrink-0">
              <form onSubmit={handleFormSubmit} className="flex flex-col gap-2">
                <label
                  htmlFor="maison-ai-input"
                  className="text-xs font-medium text-[#3F4D44]"
                >
                  Mesajınızı yazın
                </label>

                <div className="flex items-end gap-2">
                  <textarea
                    ref={textareaRef}
                    id="maison-ai-input"
                    rows={1}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleTextareaKeyDown}
                    placeholder="Mesajınızı yazın"
                    className={`flex-1 min-h-[44px] max-h-28 px-3 py-2.5 bg-[#FAF8F5] border border-[#E2DDD5] focus:border-[#1E2D24] text-base text-[#1E2D24] placeholder:text-[#55645B]/75 resize-none leading-snug ${
                      mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                    }`}
                  />

                  <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className={`min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-1.5 bg-[#1E2D24] hover:bg-[#2B3E32] disabled:opacity-45 disabled:hover:bg-[#1E2D24] text-[#FAF8F5] text-sm font-medium shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                    }`}
                  >
                    <span>Gönder</span>
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
