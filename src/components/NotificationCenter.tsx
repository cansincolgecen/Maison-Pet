import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  Calendar,
  Clock,
  Info,
  Syringe,
  X,
} from "lucide-react";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";
import {
  formatTurkishDateShort,
  formatTurkishDateWithWeekday,
  getIstanbulClock,
} from "../utils/bookingTime";

export type NotificationKind = "asi" | "randevu" | "duyuru" | "ipucu";

export interface InAppNotification {
  id: string;
  kind: NotificationKind;
  text: string;
  dateTimeLabel: string;
  actionLabel?: string;
  href?: string;
  dismissible?: boolean;
}



function getTurkishNumberLocativeSuffix(lastTwoDigits: number): string {
  const ones = lastTwoDigits % 10;
  const tens = Math.floor(lastTwoDigits / 10) % 10;

  if (ones === 0) {
    if (tens === 1 || tens === 3) return "'da"; // on, otuz
    if (tens === 2 || tens === 5 || tens === 7 || tens === 8) return "'de"; // yirmi, elli, yetmiş, seksen
    if (tens === 4 || tens === 6 || tens === 9) return "'ta"; // kırk, altmış, doksan
    return "'da";
  }

  switch (ones) {
    case 1:
    case 2:
    case 7:
    case 8:
      return "'de";
    case 3:
    case 4:
    case 5:
      return "'te";
    case 6:
    case 9:
      return "'da";
    default:
      return "'de";
  }
}

function formatTurkishDateLocative(isoDate: string): string {
  const formatted = formatTurkishDateShort(isoDate);
  const match = /^(\d{4})-/.exec(isoDate);
  if (!match) return formatted;
  const lastTwo = Number(match[1].slice(-2));
  return `${formatted}${getTurkishNumberLocativeSuffix(lastTwo)}`;
}

function formatTurkishTimeLocative(timeStr: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return `${timeStr}'da`;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const valueToCheck = minutes === 0 ? hours : minutes;
  return `${timeStr}${getTurkishNumberLocativeSuffix(valueToCheck)}`;
}

function formatPetPossessive(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLocaleLowerCase("tr-TR");
  const lastChar = lower.slice(-1);
  const endsWithVowel = /[aeıioöuü]/.test(lastChar);
  const vowels = lower.match(/[aeıioöuü]/g);
  const lastVowel = vowels ? vowels[vowels.length - 1] : "a";

  let suffix = "ın";
  if (lastVowel === "e" || lastVowel === "i") suffix = "in";
  else if (lastVowel === "o" || lastVowel === "u") suffix = "un";
  else if (lastVowel === "ö" || lastVowel === "ü") suffix = "ün";

  return `${trimmed}'${endsWithVowel ? "n" : ""}${suffix}`;
}

export function useUserNotifications() {
  const {
    aktifKullanici,
    randevular,
    okunanBildirimIdleri,
    kapatilanBildirimIdleri,
    yeniBildirimDuyurusu,
    bildirimleriOkunduIsaretle,
    bildirimKapat,
  } = useAppState();

  const notifications = useMemo<InAppNotification[]>(() => {
    if (!aktifKullanici) return [];

    const todayIso = getIstanbulClock().todayIso;
    const list: InAppNotification[] = [];

    // 1) Bu oturumda onaylanan randevular (yalnızca giriş yapan kullanıcıya ait)
    const userSessionBookings = randevular.filter(
      (r) => r.kullaniciId === aktifKullanici.id
    );
    for (const r of userSessionBookings) {
      list.push({
        id: `session-booking-${r.referansKodu}`,
        kind: "randevu",
        text: `Randevunuz alındı. Kod: ${r.referansKodu}`,
        dateTimeLabel: `${r.dostAdi} • ${formatTurkishDateWithWeekday(r.tarih)}, ${r.saat}`,
        actionLabel: "Randevuları Gör",
        href: "#/panel",
      });
    }

    // 2) Kullanıcının kendi hayvanlarının "Yaklaşıyor" aşıları
    for (const petId of aktifKullanici.hayvanlar) {
      const pet = MAISON.hayvanlar[petId];
      if (!pet) continue;

      const upcomingVaccines = [...pet.asilar]
        .filter((asi) => asi.durum === "Yaklaşıyor")
        .sort((a, b) => a.tarih.localeCompare(b.tarih));

      for (const asi of upcomingVaccines) {
        const cleanVaccineName = asi.ad.replace(/\s*\(yıllık\)$/i, "");
        const prefillDate = asi.tarih >= todayIso ? asi.tarih : todayIso;
        list.push({
          id: `vaccine-${petId}-${asi.ad}-${asi.tarih}`,
          kind: "asi",
          text: `${pet.ad} için ${cleanVaccineName} ${formatTurkishDateLocative(asi.tarih)}.`,
          dateTimeLabel: formatTurkishDateShort(asi.tarih),
          actionLabel: "Aşı Randevusu Planla",
          href: `#/randevu?hizmet=dahiliye&tarih=${encodeURIComponent(
            prefillDate
          )}&asi=${encodeURIComponent(asi.ad)}&hayvan=${encodeURIComponent(petId)}`,
        });
      }
    }

    // 3) Kullanıcının kendi hayvanlarının kayıtlı randevuları
    for (const petId of aktifKullanici.hayvanlar) {
      const pet = MAISON.hayvanlar[petId];
      if (!pet) continue;

      const sortedAppts = [...pet.randevular].sort(
        (a, b) => a.tarih.localeCompare(b.tarih) || a.saat.localeCompare(b.saat)
      );

      sortedAppts.forEach((item, idx) => {
        list.push({
          id: `registered-booking-${petId}-${item.tarih}-${item.saat}-${idx}`,
          kind: "randevu",
          text: `${formatPetPossessive(pet.ad)} randevusu ${formatTurkishDateWithWeekday(
            item.tarih
          )}, ${formatTurkishTimeLocative(item.saat)}.`,
          dateTimeLabel: item.hizmet,
          actionLabel: "Randevuları Gör",
          href: "#/panel",
        });
      });
    }

    // 4) Sabit klinik duyurusu
    list.push({
      id: "klinik-duyurusu",
      kind: "duyuru",
      text: "Poliklinik her gün 09:00–22:00 açıktır; acil müdahale 7/24.",
      dateTimeLabel: "Klinik duyurusu",
      actionLabel: "İletişim & Konum",
      href: "#/iletisim",
    });

    // 5) Tek mevsimsel ipucu (kapatılabilir)
    list.push({
      id: "mevsimsel-ipucu",
      kind: "ipucu",
      text: "Hava soğudu. Kısa tüylü dostlarınızı dışarıda uzun süre bırakmamak iyi olur.",
      dateTimeLabel: "Mevsimsel ipucu",
      dismissible: true,
    });

    const dismissedSet = new Set(kapatilanBildirimIdleri);
    return list.filter((item) => !dismissedSet.has(item.id));
  }, [aktifKullanici, randevular, kapatilanBildirimIdleri]);

  const readSet = useMemo(
    () => new Set(okunanBildirimIdleri),
    [okunanBildirimIdleri]
  );

  const unreadIds = useMemo(
    () => notifications.filter((n) => !readSet.has(n.id)).map((n) => n.id),
    [notifications, readSet]
  );

  return {
    isAuthenticated: Boolean(aktifKullanici),
    notifications,
    unreadCount: unreadIds.length,
    unreadIds,
    yeniBildirimDuyurusu,
    markAllRead: useCallback(() => {
      bildirimleriOkunduIsaretle(notifications.map((n) => n.id));
    }, [bildirimleriOkunduIsaretle, notifications]),
    dismissNotification: bildirimKapat,
  };
}

interface NotificationBellButtonProps {
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
  unreadCount: number;
  isOpen: boolean;
  controlsId: string;
  mobileAppMode?: boolean;
  onClick: (triggerEl: HTMLButtonElement) => void;
  className?: string;
}

export const NotificationBellButton: React.FC<NotificationBellButtonProps> = ({
  buttonRef,
  unreadCount,
  isOpen,
  controlsId,
  mobileAppMode = false,
  onClick,
  className = "",
}) => {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={(e) => onClick(e.currentTarget)}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      aria-controls={controlsId}
      aria-label={`Bildirimler, ${unreadCount} okunmamış`}
      className={`relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center ${
        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
      } text-[#1E2D24] hover:bg-[#EFECE6] transition-colors cursor-pointer shrink-0 ${className}`}
    >
      <Bell className="w-5 h-5 shrink-0" aria-hidden="true" />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1E2D24] text-[#FAF8F5] text-[11px] font-semibold leading-none inline-flex items-center justify-center tabular-nums"
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </button>
  );
};

const NotificationKindIcon: React.FC<{ kind: NotificationKind }> = ({
  kind,
}) => {
  if (kind === "asi") {
    return (
      <Syringe
        className="w-4 h-4 shrink-0 text-[#1E2D24]"
        aria-hidden="true"
      />
    );
  }
  if (kind === "randevu") {
    return (
      <Calendar
        className="w-4 h-4 shrink-0 text-[#1E2D24]"
        aria-hidden="true"
      />
    );
  }
  if (kind === "duyuru") {
    return (
      <Clock className="w-4 h-4 shrink-0 text-[#55645B]" aria-hidden="true" />
    );
  }
  return <Info className="w-4 h-4 shrink-0 text-[#55645B]" aria-hidden="true" />;
};

interface NotificationCenterDialogProps {
  dialogId: string;
  isOpen: boolean;
  anchorElement: HTMLButtonElement | null;
  notifications: InAppNotification[];
  highlightedUnreadIds: Set<string>;
  mobileAppMode?: boolean;
  onClose: () => void;
  onDismissItem: (id: string) => void;
  onNavigate?: (href: string) => void;
}

export const NotificationCenterDialog: React.FC<
  NotificationCenterDialogProps
> = ({
  dialogId,
  isOpen,
  anchorElement,
  notifications,
  highlightedUnreadIds,
  mobileAppMode = false,
  onClose,
  onDismissItem,
  onNavigate,
}) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [popoverCoords, setPopoverCoords] = useState<{
    top: number;
    right: number;
    width: number;
  } | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);
  const skipRestoreFocusRef = useRef(false);

  const updateAnchorPosition = useCallback(() => {
    if (
      mobileAppMode ||
      typeof window === "undefined" ||
      window.innerWidth < 768 ||
      !anchorElement
    ) {
      setPopoverCoords(null);
      return;
    }

    const rect = anchorElement.getBoundingClientRect();
    const width = Math.min(390, Math.max(280, window.innerWidth - 32));
    const right = Math.max(16, window.innerWidth - rect.right);
    const top = Math.min(rect.bottom + 8, Math.max(16, window.innerHeight - 280));
    setPopoverCoords({ top, right, width });
  }, [anchorElement, mobileAppMode]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (isOpen) {
      updateAnchorPosition();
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
        }, 180);
      }
    }
  }, [isOpen, isMounted, updateAnchorPosition]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener("resize", updateAnchorPosition);
    return () => window.removeEventListener("resize", updateAnchorPosition);
  }, [isOpen, updateAnchorPosition]);

  useEffect(() => {
    if (isOpen && isMounted) {
      wasOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 20);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
          return;
        }

        if (event.key === "Tab") {
          const dialog = dialogRef.current;
          if (!dialog) return;

          const focusable = Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
        anchorElement?.focus();
      }
    }
  }, [isOpen, isMounted, onClose, anchorElement]);

  if (!isMounted || typeof document === "undefined") {
    return null;
  }

  const isDesktopPopover = !mobileAppMode && Boolean(popoverCoords);

  const handleActionClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    skipRestoreFocusRef.current = true;
    if (onNavigate) {
      event.preventDefault();
      onClose();
      onNavigate(href);
    } else {
      onClose();
    }
  };

  return createPortal(
    <>
      {/* Perde */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-[70] transition-opacity duration-150 motion-reduce:transition-none ${
          isDesktopPopover ? "bg-transparent" : "bg-[#1E2D24]/30"
        } ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />

      {/* Geniş ekranda küçük açılır pencere, dar ekranda alttan açılan sayfa */}
      <div
        ref={dialogRef}
        id={dialogId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${dialogId}-title`}
        style={
          isDesktopPopover && popoverCoords
            ? {
                top: `${popoverCoords.top}px`,
                right: `${popoverCoords.right}px`,
                width: `${popoverCoords.width}px`,
              }
            : undefined
        }
        className={`fixed z-[71] flex flex-col bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] shadow-lg transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
          isDesktopPopover
            ? `border rounded-[8px] max-h-[min(75dvh,520px)] ${
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-1.5 pointer-events-none"
              }`
            : `inset-x-0 bottom-0 max-w-[520px] mx-auto border-t border-x rounded-t-2xl max-h-[82dvh] ${
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6 pointer-events-none"
              }`
        }`}
      >
        <div className="px-4 py-3 border-b border-[#E2DDD5] flex items-center justify-between gap-3 shrink-0">
          <h2
            id={`${dialogId}-title`}
            className="font-display text-2xl font-semibold text-[#1E2D24] leading-none"
          >
            Bildirimler
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Kapat, bildirimler penceresi"
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 text-xs font-medium text-[#1E2D24] hover:bg-[#EFECE6] border border-[#E2DDD5] transition-colors cursor-pointer ${
              mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
            }`}
          >
            <span>Kapat</span>
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {notifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#55645B]">
              Yeni bildiriminiz yok.
            </p>
          ) : (
            <ul
              aria-label="Bildirim listesi"
              className={
                mobileAppMode
                  ? "flex flex-col gap-2.5"
                  : "divide-y divide-[#E2DDD5]"
              }
            >
              {notifications.map((item) => {
                const isUnread = highlightedUnreadIds.has(item.id);
                return (
                  <li
                    key={item.id}
                    className={
                      mobileAppMode
                        ? "p-3.5 bg-[#EFECE6]/45 border border-[#E2DDD5] rounded-[12px] flex items-start gap-3"
                        : "py-3.5 first:pt-1 last:pb-1 flex items-start gap-3"
                    }
                  >
                    <div
                      className={`w-8 h-8 ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[6px]"
                      } bg-[#EFECE6] border border-[#E2DDD5] flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      <NotificationKindIcon kind={item.kind} />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <div className="flex items-start gap-2">
                        {isUnread && (
                          <span
                            aria-hidden="true"
                            className="mt-1.5 w-2 h-2 rounded-full bg-[#1E2D24] shrink-0"
                          />
                        )}
                        <p
                          className={`text-sm leading-snug text-[#1E2D24] ${
                            isUnread ? "font-semibold" : "font-normal"
                          }`}
                        >
                          {isUnread && (
                            <span className="sr-only">Okunmamış bildirim: </span>
                          )}
                          {item.text}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-[#3F4D44] lining-nums tabular-nums">
                          {item.dateTimeLabel}
                        </span>

                        {item.actionLabel && item.href && (
                          <a
                            href={item.href}
                            onClick={(e) => handleActionClick(e, item.href!)}
                            className={`min-h-[44px] inline-flex items-center px-3 py-1.5 bg-[#EFECE6]/75 hover:bg-[#EFECE6] border border-[#E2DDD5] text-xs font-medium text-[#1E2D24] whitespace-nowrap transition-colors ${
                              mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                            }`}
                          >
                            {item.actionLabel}
                          </a>
                        )}

                        {item.dismissible && (
                          <button
                            type="button"
                            onClick={() => {
                              onDismissItem(item.id);
                              closeButtonRef.current?.focus();
                            }}
                            aria-label="Kapat, mevsimsel ipucu"
                            className={`min-h-[44px] inline-flex items-center justify-center px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#EFECE6] border border-[#E2DDD5] text-xs font-medium text-[#3F4D44] hover:text-[#1E2D24] whitespace-nowrap transition-colors cursor-pointer ${
                              mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                            }`}
                          >
                            Kapat
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>,
    document.body
  );
};
