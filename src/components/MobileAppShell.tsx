import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ExternalLink,
  Home,
  LogOut,
  MessageSquare,
  MoreHorizontal,
  Phone,
  Stethoscope,
  X,
} from "lucide-react";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";
import { AccessibilityDrawer } from "./AccessibilityDrawer";
import { BookingPage } from "./BookingPage";
import { ContactPage } from "./ContactPage";
import { MaisonAiAssistant } from "./MaisonAiAssistant";
import { MaisonLogo } from "./MaisonLogo";
import {
  MobileAppAuthenticatedHome,
  MobileAppGuestHome,
  MobileAppMorePage,
  MobileAppWelcomeScreen,
} from "./MobileAppViews";
import {
  NotificationBellButton,
  NotificationCenterDialog,
  useUserNotifications,
} from "./NotificationCenter";
import { PhoneCallFallbackNotice } from "./PhoneCallFallbackNotice";
import { ReviewsPage } from "./ReviewsPage";
import { SafeImage } from "./SafeImage";
import { ServicesPage } from "./ServicesPage";
import { TeamAndEquipmentPage } from "./TeamAndEquipmentPage";

type AppRoute =
  | "/"
  | "/hizmetler"
  | "/acil"
  | "/randevu"
  | "/daha"
  | "/ekip"
  | "/yorumlar"
  | "/iletisim";

const ROUTE_TITLES: Record<AppRoute, string> = {
  "/": "Ana Sayfa",
  "/hizmetler": "Hizmetler",
  "/acil": "7/24 Acil Hat",
  "/randevu": "Randevu Al",
  "/daha": "Daha Fazla",
  "/ekip": "Ekibimiz & Donanım",
  "/yorumlar": "Hasta Yorumları",
  "/iletisim": "İletişim & Konum",
};

function parseAppHash(hash: string): {
  route: AppRoute;
  params: URLSearchParams;
} {
  const raw = hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const rawPath = pathPart || "/";
  const normalizedPath = rawPath === "/panel" ? "/" : rawPath;
  const route: AppRoute =
    normalizedPath in ROUTE_TITLES ? (normalizedPath as AppRoute) : "/";
  return { route, params: new URLSearchParams(queryPart) };
}

const MiniPetFallback: React.FC<{ species: "Kedi" | "Köpek" }> = ({
  species,
}) => {
  if (species === "Kedi") {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5 text-[#1E2D24]"
        aria-hidden="true"
      >
        <path
          d="M10 15.5L11.5 7.5L17.5 12C19.1 11.6 20.9 11.6 22.5 12L28.5 7.5L30 15.5C32 17.8 33 20.6 33 23.5C33 29.6 27.2 33.5 20 33.5C12.8 33.5 7 29.6 7 23.5C7 20.6 8 17.8 10 15.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="15.5" cy="21.5" r="1.2" fill="currentColor" />
        <circle cx="24.5" cy="21.5" r="1.2" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-5 h-5 text-[#1E2D24]"
      aria-hidden="true"
    >
      <path
        d="M13 12.5C15 11 17.4 10.5 20 10.5C22.6 10.5 25 11 27 12.5L31.5 10C33 13 33.5 16.5 32.2 19.8L30 19.2V24.5C30 29.8 25.5 33.8 20 33.8C14.5 33.8 10 29.8 10 24.5V19.2L7.8 19.8C6.5 16.5 7 13 8.5 10L13 12.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15.5" cy="21" r="1.2" fill="currentColor" />
      <circle cx="24.5" cy="21" r="1.2" fill="currentColor" />
    </svg>
  );
};

interface MobileAppShellProps {
  onAnnounce: (message: string) => void;
}

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  onAnnounce,
}) => {
  const {
    aktifKullanici,
    aktifHayvan,
    bildirimMesaji,
    bildirimGoster,
    bildirimiKapat,
    hayvanSec,
    cikisYap,
  } = useAppState();
  const [guestEntered, setGuestEntered] = useState<boolean>(false);
  const [petMenuOpen, setPetMenuOpen] = useState<boolean>(false);
  const [locationState, setLocationState] = useState<{
    route: AppRoute;
    params: URLSearchParams;
  }>(() =>
    typeof window !== "undefined"
      ? parseAppHash(window.location.hash)
      : { route: "/", params: new URLSearchParams() }
  );
  const { route, params: routeParams } = locationState;
  const [hasBookingActionBar, setHasBookingActionBar] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifAnchor, setNotifAnchor] = useState<HTMLButtonElement | null>(
    null
  );
  const [openedUnreadIds, setOpenedUnreadIds] = useState<Set<string>>(
    () => new Set()
  );

  const {
    notifications,
    unreadCount,
    unreadIds,
    yeniBildirimDuyurusu,
    markAllRead,
    dismissNotification,
  } = useUserNotifications();

  const hasEnteredApp = Boolean(aktifKullanici) || guestEntered;
  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const welcomeHeadingRef = useRef<HTMLHeadingElement>(null);
  const prevHasEnteredRef = useRef<boolean>(hasEnteredApp);
  const petMenuWrapperRef = useRef<HTMLDivElement>(null);
  const petMenuButtonRef = useRef<HTMLButtonElement>(null);
  const petMenuItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const wasPetMenuOpenRef = useRef<boolean>(false);
  const skipPetFocusRestoreRef = useRef<boolean>(false);

  useEffect(() => {
    if (!aktifKullanici) {
      setNotifOpen(false);
      setPetMenuOpen(false);
    }
  }, [aktifKullanici]);

  useEffect(() => {
    setPetMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (petMenuOpen) {
      wasPetMenuOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        petMenuItemRefs.current[0]?.focus();
      }, 20);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          skipPetFocusRestoreRef.current = false;
          setPetMenuOpen(false);
        }
      };

    const handlePointerDown = (event: MouseEvent) => {
        const wrapper = petMenuWrapperRef.current;
        if (wrapper && !wrapper.contains(event.target as Node)) {
          skipPetFocusRestoreRef.current = true;
          setPetMenuOpen(false);
        }
      };

      const handleFocusIn = (event: FocusEvent) => {
        const wrapper = petMenuWrapperRef.current;
        if (wrapper && !wrapper.contains(event.target as Node)) {
          skipPetFocusRestoreRef.current = true;
          setPetMenuOpen(false);
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      document.addEventListener("mousedown", handlePointerDown);
      document.addEventListener("focusin", handleFocusIn);

      return () => {
        window.clearTimeout(focusTimer);
        document.removeEventListener("keydown", handleKeyDown);
        document.removeEventListener("mousedown", handlePointerDown);
        document.removeEventListener("focusin", handleFocusIn);
      };
    } else if (wasPetMenuOpenRef.current) {
      wasPetMenuOpenRef.current = false;
      if (skipPetFocusRestoreRef.current) {
        skipPetFocusRestoreRef.current = false;
      } else {
        petMenuButtonRef.current?.focus();
      }
    }
  }, [petMenuOpen]);

  useEffect(() => {
    const handleHashChange = () => {
      setLocationState(parseAppHash(window.location.hash));
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const title = !hasEnteredApp ? "Giriş" : ROUTE_TITLES[route];
    if (typeof document !== "undefined") {
      document.title = `${title} | ${MAISON.klinik.ad}`;
    }

    const wasEntered = prevHasEnteredRef.current;
    prevHasEnteredRef.current = hasEnteredApp;

    if (!hasEnteredApp) {
      return;
    }

    if (!wasEntered) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      requestAnimationFrame(() => {
        pageHeadingRef.current?.focus({ preventScroll: true });
      });
      return;
    }

    onAnnounce(`${title} sayfası açıldı.`);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => {
      pageHeadingRef.current?.focus({ preventScroll: true });
    });
  }, [route, hasEnteredApp, onAnnounce]);

  const resetToHomeHash = () => {
    if (typeof window !== "undefined" && window.location.hash !== "#/") {
      window.location.hash = "#/";
    }
    setLocationState({ route: "/", params: new URLSearchParams() });
  };

  const handleLoginSuccess = () => {
    setGuestEntered(false);
    resetToHomeHash();
  };

  const handleContinueAsGuest = () => {
    setGuestEntered(true);
    resetToHomeHash();
    onAnnounce("Misafir olarak devam ediliyor. Ana Sayfa açıldı.");
  };

  const handleRequestLogin = () => {
    setGuestEntered(false);
    resetToHomeHash();
    onAnnounce("Giriş ekranı açıldı.");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => {
      welcomeHeadingRef.current?.focus({ preventScroll: true });
    });
  };

  const handleLogout = () => {
    cikisYap();
    setGuestEntered(false);
    resetToHomeHash();
    bildirimGoster("Çıkış yapıldı.");
    onAnnounce("Çıkış yapıldı. Giriş ekranı açıldı.");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => {
      welcomeHeadingRef.current?.focus({ preventScroll: true });
    });
  };

  const handleToggleNotifications = (triggerEl: HTMLButtonElement) => {
    skipPetFocusRestoreRef.current = true;
    setPetMenuOpen(false);
    if (notifOpen) {
      setNotifOpen(false);
      return;
    }
    setNotifAnchor(triggerEl);
    setOpenedUnreadIds(new Set(unreadIds));
    markAllRead();
    setNotifOpen(true);
  };

  const handleAssistantNavigate = (href: string) => {
    const nextLocation = parseAppHash(href);
    const targetHash = href.startsWith("#/panel") ? "#/" : href;
    const isSameRoute = nextLocation.route === route;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setLocationState(nextLocation);

    if (isSameRoute) {
      onAnnounce(`${ROUTE_TITLES[nextLocation.route]} sayfası açıldı.`);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      requestAnimationFrame(() => {
        pageHeadingRef.current?.focus({ preventScroll: true });
      });
    }
  };

  if (!hasEnteredApp) {
    return (
      <>
        <MobileAppWelcomeScreen
          headingRef={welcomeHeadingRef}
          onAnnounce={onAnnounce}
          onLoginSuccess={handleLoginSuccess}
          onContinueAsGuest={handleContinueAsGuest}
        />

        <PhoneCallFallbackNotice mobileAppMode={false} />

        {bildirimMesaji && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="fixed top-[calc(3.5rem+0.5rem)] left-4 right-4 max-w-[568px] mx-auto z-40 flex items-center justify-between gap-3 px-4 py-2 bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24]/30 rounded-[12px] shadow-md"
          >
            <span className="text-sm font-medium leading-snug">
              {bildirimMesaji}
            </span>
            <button
              type="button"
              onClick={bildirimiKapat}
              aria-label="Bildirimi kapat"
              className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center text-[#1E2D24] hover:bg-[#FAF8F5] rounded-[12px] shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </>
    );
  }

  const selectedServiceId =
    route === "/randevu" ? routeParams.get("hizmet") : null;
  const selectedBookingDate =
    route === "/randevu" ? routeParams.get("tarih") : null;
  const selectedVaccineName =
    route === "/randevu" ? routeParams.get("asi") : null;
  const selectedPetId = route === "/randevu" ? routeParams.get("hayvan") : null;
  const rawPetTypeParam = route === "/randevu" ? routeParams.get("tur") : null;
  const selectedPetType: "Kedi" | "Köpek" | null =
    rawPetTypeParam === "Kedi" || rawPetTypeParam === "Köpek"
      ? rawPetTypeParam
      : null;
  const selectedBookingNote = route === "/randevu" ? routeParams.get("not") : null;
  const bookingPrefillKey = route === "/randevu" ? routeParams.toString() : "";

  const pageTitle = ROUTE_TITLES[route];
  const isBookingActionBarActive =
    route === "/randevu" && hasBookingActionBar;

  return (
    <div className="min-h-screen w-full max-w-[600px] mx-auto min-w-0 flex flex-col bg-[#FAF8F5] text-[#1E2D24] sm:border-x sm:border-[#E2DDD5]">
      {/* Üst uygulama çubuğu */}
      <header className="sticky top-0 z-30 min-h-[3.5rem] py-1.5 px-3 bg-[#FAF8F5]/95 backdrop-blur-[4px] border-b border-[#E2DDD5] flex items-center justify-between gap-2">
        <div className="w-11 shrink-0 flex items-center justify-start">
          {route === "/" ? (
            <a
              href="#/"
              aria-label="Maison Pet Ana Sayfa"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[12px]"
            >
              <MaisonLogo iconSize={34} iconOnly />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => window.history.back()}
              aria-label="Geri dön"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#1E2D24] hover:bg-[#EFECE6] rounded-[12px] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <span className="flex-1 min-w-0 text-center text-sm font-semibold text-[#1E2D24] truncate px-1">
          {pageTitle}
        </span>

        <div className="min-w-[44px] shrink-0 flex items-center justify-end gap-1">
          {aktifKullanici && aktifHayvan ? (
            <>
              <NotificationBellButton
                unreadCount={unreadCount}
                isOpen={notifOpen}
                controlsId="mobile-app-notification-dialog"
                mobileAppMode
                onClick={handleToggleNotifications}
              />
              <div ref={petMenuWrapperRef} className="relative">
                <button
                  ref={petMenuButtonRef}
                  type="button"
                  onClick={() => {
                    if (!petMenuOpen) {
                      setNotifOpen(false);
                    }
                    skipPetFocusRestoreRef.current = false;
                    setPetMenuOpen((prev) => !prev);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={petMenuOpen}
                  aria-controls="mobile-app-profile-menu"
                  aria-label={`${aktifKullanici.ad}, hesap ve dost menüsü`}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1 px-1.5 rounded-[12px] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                >
                  <SafeImage
                    src={aktifHayvan.data.foto.url}
                    alt=""
                    slot={aktifHayvan.data.foto.slot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-8 h-8 shrink-0"
                    fallback={<MiniPetFallback species={aktifHayvan.data.tur} />}
                  />
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#55645B] transition-transform ${
                      petMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {petMenuOpen && (
                  <div
                    id="mobile-app-profile-menu"
                    role="menu"
                    aria-label="Hesap menüsü"
                    className="absolute right-0 top-[calc(100%+6px)] z-40 w-52 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[14px] shadow-md py-1.5"
                  >
                    <div
                      role="presentation"
                      className="px-4 py-2 border-b border-[#E2DDD5] text-sm font-semibold text-[#1E2D24] truncate"
                    >
                      {aktifKullanici.ad}
                    </div>
                    {aktifKullanici.hayvanlar.length > 1 &&
                      aktifKullanici.hayvanlar.map((petId, idx) => {
                        const pet = MAISON.hayvanlar[petId];
                        if (!pet) return null;
                        const isSelected = aktifHayvan.id === petId;
                        return (
                          <button
                            key={petId}
                            ref={(el) => {
                              petMenuItemRefs.current[idx] = el;
                            }}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            onClick={() => {
                              hayvanSec(petId);
                              onAnnounce(`${pet.ad} seçildi.`);
                              skipPetFocusRestoreRef.current = false;
                              setPetMenuOpen(false);
                            }}
                            className={`min-h-[44px] w-full px-4 py-2 flex items-center gap-2.5 text-left text-sm transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#EFECE6] font-semibold text-[#1E2D24]"
                                : "text-[#1E2D24] hover:bg-[#EFECE6]/70"
                            }`}
                          >
                            <SafeImage
                              src={pet.foto.url}
                              alt=""
                              slot={pet.foto.slot}
                              aspectRatio="1/1"
                              roundedClassName="rounded-full"
                              className="w-7 h-7 shrink-0"
                              fallback={<MiniPetFallback species={pet.tur} />}
                            />
                            <span className="truncate flex-1">{pet.ad}</span>
                          </button>
                        );
                      })}
                    <button
                      ref={(el) => {
                        const logoutIndex =
                          aktifKullanici.hayvanlar.length > 1
                            ? aktifKullanici.hayvanlar.length
                            : 0;
                        petMenuItemRefs.current[logoutIndex] = el;
                      }}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        skipPetFocusRestoreRef.current = true;
                        setPetMenuOpen(false);
                        handleLogout();
                      }}
                      className={`min-h-[44px] w-full px-4 py-2 flex items-center gap-2 text-left text-sm font-medium text-[#1E2D24] hover:bg-[#EFECE6] focus-visible:bg-[#EFECE6] transition-colors cursor-pointer ${
                        aktifKullanici.hayvanlar.length > 1
                          ? "mt-1 border-t border-[#E2DDD5]"
                          : ""
                      }`}
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Çıkış Yap</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={handleRequestLogin}
              className="min-h-[44px] inline-flex items-center justify-center px-2.5 text-sm font-medium text-[#1E2D24] hover:underline whitespace-nowrap rounded-[12px] cursor-pointer"
            >
              Giriş
            </button>
          )}
        </div>
        {bildirimMesaji && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="absolute top-[calc(100%+0.5rem)] inset-x-3 z-40 pointer-events-none flex justify-center"
          >
            <div className="pointer-events-auto w-full flex items-center justify-between gap-3 px-4 py-2 bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24]/30 rounded-[12px] shadow-md">
              <span className="text-sm font-medium leading-snug">
                {bildirimMesaji}
              </span>
              <button
                type="button"
                onClick={bildirimiKapat}
                aria-label="Bildirimi kapat"
                className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center text-[#1E2D24] hover:bg-[#FAF8F5] rounded-[12px] shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Ana içerik gövdesi */}
      <div
        className={`flex-1 min-w-0 flex flex-col ${
          isBookingActionBarActive ? "pb-60" : "pb-36"
        }`}
      >
        <div key={route} className="flex-1 min-w-0 flex flex-col animate-tab-fade">
          {route === "/" ? (
            aktifKullanici && aktifHayvan ? (
              <MobileAppAuthenticatedHome
                headingRef={pageHeadingRef}
                onAnnounce={onAnnounce}
              />
            ) : (
              <MobileAppGuestHome
                headingRef={pageHeadingRef}
                onRequestLogin={handleRequestLogin}
              />
            )
          ) : route === "/acil" ? (
            <section
              aria-labelledby="app-emergency-heading"
              className="flex-1 w-full max-w-[600px] mx-auto px-4 pt-6 pb-8 min-h-[calc(100dvh-56px-64px-6rem)] flex flex-col justify-between gap-8"
            >
              <h1
                id="app-emergency-heading"
                ref={pageHeadingRef}
                tabIndex={-1}
                className="font-display text-4xl font-semibold text-[#1E2D24] outline-none"
              >
                7/24 Acil Hat
              </h1>

              <div className="flex flex-col gap-3 mt-auto">
                <a
                  href={`tel:${MAISON.klinik.telefon}`}
                  className="min-h-[64px] w-full px-6 py-4 bg-[#A8481F] hover:bg-[#943E1A] text-white text-base font-semibold rounded-[16px] flex items-center justify-center gap-2.5 text-center transition-colors"
                >
                  <Phone className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Hemen Ara</span>
                </a>

                <a
                  href={`${MAISON.klinik.whatsapp}?text=${encodeURIComponent(
                    "Acil durum var, arayamıyorum. Konum: "
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] w-full px-4 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#A8481F] border border-[#A8481F] text-sm font-semibold rounded-[12px] inline-flex items-center justify-center gap-2 text-center transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Yazılı acil iletişim: WhatsApp ile yaz</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>

                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2.5">
                  <a
                    href={MAISON.klinik.yolTarifi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-xs font-medium rounded-[12px] text-center transition-colors"
                  >
                    <span>Haritada Yol Tarifi Aç</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={MAISON.klinik.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#E2DDD5] text-xs font-medium rounded-[12px] text-center transition-colors"
                  >
                    <span>WhatsApp</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <p className="text-sm text-[#55645B] text-center pt-1">
                  {MAISON.klinik.adres}
                </p>
              </div>
            </section>
          ) : route === "/hizmetler" ? (
            <ServicesPage
              headingRef={pageHeadingRef}
              onAnnounce={onAnnounce}
              mobileAppMode
            />
          ) : route === "/ekip" ? (
            <TeamAndEquipmentPage
              headingRef={pageHeadingRef}
              onAnnounce={onAnnounce}
              mobileAppMode
            />
          ) : route === "/yorumlar" ? (
            <ReviewsPage
              headingRef={pageHeadingRef}
              onAnnounce={onAnnounce}
              mobileAppMode
            />
          ) : route === "/iletisim" ? (
            <ContactPage headingRef={pageHeadingRef} mobileAppMode />
          ) : route === "/randevu" ? (
            <BookingPage
              headingRef={pageHeadingRef}
              initialServiceId={selectedServiceId}
              initialDate={selectedBookingDate}
              initialVaccineName={selectedVaccineName}
              initialPetId={selectedPetId}
              initialPetType={selectedPetType}
              initialNote={selectedBookingNote}
              prefillKey={bookingPrefillKey}
              onAnnounce={onAnnounce}
              mobileAppMode
              onBottomActionBarChange={setHasBookingActionBar}
            />
          ) : (
            <MobileAppMorePage
              headingRef={pageHeadingRef}
              onRequestLogin={handleRequestLogin}
            />
          )}
        </div>
      </div>

      {/* Alt yapışkan 5 sekmeli gezinme çubuğu */}
      <nav
        aria-label="Alt uygulama menüsü"
        className="fixed bottom-0 inset-x-0 max-w-[600px] mx-auto z-30 bg-[#FAF8F5] border-t sm:border-x border-[#E2DDD5] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 min-h-[4rem]">
          <a
            href="#/"
            aria-current={route === "/" ? "page" : undefined}
            className={`relative min-h-[4rem] flex flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors ${
              route === "/"
                ? "text-[#1E2D24] font-semibold"
                : "text-[#3F4D44] hover:text-[#1E2D24] font-medium"
            }`}
          >
            {route === "/" && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-2 h-[2.5px] bg-[#1E2D24]"
              />
            )}
            <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[0.6875rem] leading-tight text-center">
              Ana Sayfa
            </span>
          </a>

          <a
            href="#/hizmetler"
            aria-current={route === "/hizmetler" ? "page" : undefined}
            className={`relative min-h-[4rem] flex flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors ${
              route === "/hizmetler"
                ? "text-[#1E2D24] font-semibold"
                : "text-[#3F4D44] hover:text-[#1E2D24] font-medium"
            }`}
          >
            {route === "/hizmetler" && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-2 h-[2.5px] bg-[#1E2D24]"
              />
            )}
            <Stethoscope className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[0.6875rem] leading-tight text-center">
              Hizmetler
            </span>
          </a>

          <a
            href="#/acil"
            aria-current={route === "/acil" ? "page" : undefined}
            className={`relative min-h-[4rem] flex flex-col items-center justify-center gap-1 px-1 py-1.5 text-white font-semibold transition-colors ${
              route === "/acil"
                ? "bg-[#943E1A] ring-2 ring-inset ring-white/60"
                : "bg-[#A8481F] hover:bg-[#943E1A]"
            }`}
          >
            <Phone className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[0.6875rem] leading-tight tracking-wide text-center">
              ACİL
            </span>
          </a>

          <a
            href="#/randevu"
            aria-current={route === "/randevu" ? "page" : undefined}
            className={`relative min-h-[4rem] flex flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors ${
              route === "/randevu"
                ? "text-[#1E2D24] font-semibold"
                : "text-[#3F4D44] hover:text-[#1E2D24] font-medium"
            }`}
          >
            {route === "/randevu" && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-2 h-[2.5px] bg-[#1E2D24]"
              />
            )}
            <Calendar className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[0.6875rem] leading-tight text-center">
              Randevu
            </span>
          </a>

          <a
            href="#/daha"
            aria-current={route === "/daha" ? "page" : undefined}
            className={`relative min-h-[4rem] flex flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors ${
              route === "/daha"
                ? "text-[#1E2D24] font-semibold"
                : "text-[#3F4D44] hover:text-[#1E2D24] font-medium"
            }`}
          >
            {route === "/daha" && (
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-2 h-[2.5px] bg-[#1E2D24]"
              />
            )}
            <MoreHorizontal className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-[0.6875rem] leading-tight text-center">
              Daha Fazla
            </span>
          </a>
        </div>
      </nav>

      <AccessibilityDrawer mobileAppMode />

      <MaisonAiAssistant
        mobileAppMode
        hasBottomActionBar={isBookingActionBarActive}
        onAnnounce={onAnnounce}
        onNavigateRoute={handleAssistantNavigate}
      />

      {aktifKullanici && (
        <>
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
          >
            {yeniBildirimDuyurusu}
          </div>
          <NotificationCenterDialog
            dialogId="mobile-app-notification-dialog"
            isOpen={notifOpen}
            anchorElement={notifAnchor}
            notifications={notifications}
            highlightedUnreadIds={openedUnreadIds}
            mobileAppMode
            onClose={() => setNotifOpen(false)}
            onDismissItem={dismissNotification}
            onNavigate={handleAssistantNavigate}
          />
        </>
      )}

      <PhoneCallFallbackNotice
        mobileAppMode
        hasBottomActionBar={isBookingActionBarActive}
      />
    </div>
  );
};
