import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, ExternalLink, LogOut, Menu, MessageSquare, Phone, X } from "lucide-react";
import { useAccessibility } from "../context/AccessibilityContext";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";
import { AccessibilityDrawer, UniversalAccessibilityIcon } from "./AccessibilityDrawer";
import { AccessibleModal } from "./AccessibilityPrimitives";
import { LEGAL_ITEMS, LegalKey, LegalModalBody } from "./LegalStatementContent";
import { MaisonLogo } from "./MaisonLogo";
import { SafeImage } from "./SafeImage";
import { BookingPage } from "./BookingPage";
import { ClinicLocationMapCard } from "./ClinicLocationMapCard";
import { ContactPage } from "./ContactPage";
import { MaisonAiAssistant } from "./MaisonAiAssistant";
import {
  NotificationBellButton,
  NotificationCenterDialog,
  useUserNotifications,
} from "./NotificationCenter";
import { PatientPanelPage } from "./PatientPanelPage";
import { PhoneCallFallbackNotice } from "./PhoneCallFallbackNotice";
import { ReviewsPage } from "./ReviewsPage";
import { ServicesPage } from "./ServicesPage";
import { SocialIconLinks } from "./SocialIconLinks";
import { TeamAndEquipmentPage } from "./TeamAndEquipmentPage";

type WebRoute =
  | "/"
  | "/hizmetler"
  | "/ekip"
  | "/panel"
  | "/iletisim"
  | "/yorumlar"
  | "/randevu";

interface RouteMeta {
  title: string;
  navLabel: string;
}

const ROUTE_META: Record<WebRoute, RouteMeta> = {
  "/": { title: "Ana Sayfa", navLabel: "Ana Sayfa" },
  "/hizmetler": { title: "Hizmetler", navLabel: "Hizmetler" },
  "/ekip": { title: "Ekibimiz & Donanım", navLabel: "Ekibimiz & Donanım" },
  "/panel": { title: "Hasta Paneli", navLabel: "Hasta Paneli" },
  "/iletisim": { title: "İletişim & Konum", navLabel: "İletişim & Konum" },
  "/yorumlar": { title: "Hasta Yorumları", navLabel: "Hasta Yorumları" },
  "/randevu": { title: "Randevu Al", navLabel: "Online Randevu" },
};

const NAV_ITEMS: Array<{ route: WebRoute; label: string; href: string }> = [
  { route: "/", label: "Ana Sayfa", href: "#/" },
  { route: "/hizmetler", label: "Hizmetler", href: "#/hizmetler" },
  { route: "/ekip", label: "Ekibimiz & Donanım", href: "#/ekip" },
  { route: "/panel", label: "Hasta Paneli", href: "#/panel" },
  { route: "/iletisim", label: "İletişim & Konum", href: "#/iletisim" },
];

const ENTRY_CARDS: Array<{
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}> = [
  {
    title: "Hizmetler",
    description:
      "Kedi ve köpekler için 7/24 acil müdahale, dahiliye, cerrahi, tanı ve bakım birimleri.",
    href: "#/hizmetler",
    ctaLabel: "Hizmetleri İncele",
  },
  {
    title: "Ekibimiz & Donanım",
    description:
      "Veteriner hekimlerimiz, sağlık teknikerlerimiz ve klinik içi görüntüleme altyapımız.",
    href: "#/ekip",
    ctaLabel: "Ekibi ve Donanımı Gör",
  },
  {
    title: "Hasta Paneli",
    description:
      "Kedi ve köpeklerinizin aşı takvimi, tahlil sonuçları ve geçmiş muayene kayıtları.",
    href: "#/panel",
    ctaLabel: "Panele Git",
  },
  {
    title: "Randevu Al",
    description:
      "Poliklinik muayene ve bakım saatlerini inceleyerek çevrimiçi randevu oluşturun.",
    href: "#/randevu",
    ctaLabel: "Randevu Oluştur",
  },
];

const EMERGENCY_WHATSAPP_URL = `${MAISON.klinik.whatsapp}?text=${encodeURIComponent(
  "Acil durum var, arayamıyorum. Konum: "
)}`;

function parseHash(hash: string): { route: WebRoute; params: URLSearchParams } {
  const raw = hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const normalizedPath = pathPart || "/";
  const route: WebRoute =
    normalizedPath in ROUTE_META ? (normalizedPath as WebRoute) : "/";
  return { route, params: new URLSearchParams(queryPart) };
}

const MiniPersonFallback: React.FC = () => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-6 h-6 text-[#1E2D24]"
    aria-hidden="true"
  >
    <circle cx="20" cy="14.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M10 32C10 26.5 14.5 23 20 23C25.5 23 30 26.5 30 32"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const MiniPetFallback: React.FC<{ species: "Kedi" | "Köpek" }> = ({ species }) => {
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

const BookingCalendarBadge: React.FC = () => (
  <div
    aria-hidden="true"
    className="w-20 h-20 rounded-full bg-[#EFECE6] border border-[#E2DDD5] flex items-center justify-center shrink-0"
  >
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-14 h-14"
      aria-hidden="true"
    >
      <rect
        x="11"
        y="14"
        width="34"
        height="30"
        rx="3.5"
        stroke="#1E2D24"
        strokeWidth="2"
      />
      <path
        d="M20 10V17M36 10V17M11 23H45"
        stroke="#1E2D24"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M21.5 32.5L26 37L34.5 28.5"
        stroke="#1E2D24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

interface WebVersionAppProps {
  onAnnounce: (message: string) => void;
}

export const WebVersionApp: React.FC<WebVersionAppProps> = ({ onAnnounce }) => {
  const { openDrawer, settings } = useAccessibility();
  const {
    aktifKullanici,
    aktifHayvan,
    bildirimMesaji,
    bildirimGoster,
    bildirimiKapat,
    cikisYap,
  } = useAppState();
  const [locationState, setLocationState] = useState<{
    route: WebRoute;
    params: URLSearchParams;
  }>(() =>
    typeof window !== "undefined"
      ? parseHash(window.location.hash)
      : { route: "/", params: new URLSearchParams() }
  );
  const { route, params: routeParams } = locationState;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hideMobileMenuBar, setHideMobileMenuBar] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<LegalKey | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifAnchor, setNotifAnchor] = useState<HTMLButtonElement | null>(null);
  const [openedUnreadIds, setOpenedUnreadIds] = useState<Set<string>>(
    () => new Set()
  );
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [headerLayout, setHeaderLayout] = useState<{
    desktopNavFits: boolean;
    compactActionsFit: boolean;
    avatarNameFits: boolean;
    compactRowFits: boolean;
  }>({
    desktopNavFits: true,
    compactActionsFit: true,
    avatarNameFits: true,
    compactRowFits: true,
  });

  const {
    notifications,
    unreadCount,
    unreadIds,
    yeniBildirimDuyurusu,
    markAllRead,
    dismissNotification,
  } = useUserNotifications();

  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const headerInnerRef = useRef<HTMLDivElement>(null);
  const probeFullRef = useRef<HTMLDivElement>(null);
  const probeCompactActionsRef = useRef<HTMLDivElement>(null);
  const probeCompactNoNameRef = useRef<HTMLDivElement>(null);
  const probeCompactIconsOnlyRef = useRef<HTMLDivElement>(null);
  const isInitialMountRef = useRef(true);
  const lastScrollYRef = useRef(0);
  const avatarMenuWrapperRef = useRef<HTMLDivElement>(null);
  const avatarButtonRef = useRef<HTMLButtonElement>(null);
  const hamburgerMenuButtonRef = useRef<HTMLButtonElement>(null);
  const avatarMenuItemRefs = useRef<Array<HTMLElement | null>>([]);
  const wasAvatarMenuOpenRef = useRef(false);
  const skipAvatarFocusRestoreRef = useRef(false);

  useEffect(() => {
    if (!aktifKullanici) {
      setNotifOpen(false);
      setAvatarMenuOpen(false);
    }
  }, [aktifKullanici]);

  useEffect(() => {
    const handleHashChange = () => {
      const nextLocation = parseHash(window.location.hash);
      setLocationState(nextLocation);
      setMobileMenuOpen(false);
      setAvatarMenuOpen(false);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    if (typeof document !== "undefined") {
      document.title = `${meta.title} | ${MAISON.klinik.ad}`;
    }

    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }

    onAnnounce(`${meta.title} sayfası açıldı.`);

    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => {
      pageHeadingRef.current?.focus({ preventScroll: true });
    });
  }, [route, onAnnounce]);

  const handleAssistantNavigate = (href: string) => {
    const nextLocation = parseHash(href);
    const isSameRoute = nextLocation.route === route;
    if (window.location.hash !== href) {
      window.location.hash = href;
    }
    setLocationState(nextLocation);
    setMobileMenuOpen(false);

    if (isSameRoute) {
      const meta = ROUTE_META[nextLocation.route];
      onAnnounce(`${meta.title} sayfası açıldı.`);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      requestAnimationFrame(() => {
        pageHeadingRef.current?.focus({ preventScroll: true });
      });
    }
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (avatarMenuOpen) {
      wasAvatarMenuOpenRef.current = true;
      const focusTimer = window.setTimeout(() => {
        avatarMenuItemRefs.current[0]?.focus();
      }, 20);

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          skipAvatarFocusRestoreRef.current = false;
          setAvatarMenuOpen(false);
        }
      };

      const handlePointerDown = (event: MouseEvent) => {
        const wrapper = avatarMenuWrapperRef.current;
        if (wrapper && !wrapper.contains(event.target as Node)) {
          skipAvatarFocusRestoreRef.current = true;
          setAvatarMenuOpen(false);
        }
      };

      const handleFocusIn = (event: FocusEvent) => {
        const wrapper = avatarMenuWrapperRef.current;
        if (wrapper && !wrapper.contains(event.target as Node)) {
          skipAvatarFocusRestoreRef.current = true;
          setAvatarMenuOpen(false);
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
    } else if (wasAvatarMenuOpenRef.current) {
      wasAvatarMenuOpenRef.current = false;
      if (skipAvatarFocusRestoreRef.current) {
        skipAvatarFocusRestoreRef.current = false;
      } else {
        avatarButtonRef.current?.focus();
      }
    }
  }, [avatarMenuOpen]);

  useEffect(() => {
    lastScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const isNarrow = window.innerWidth < 768;

      if (!isNarrow || mobileMenuOpen) {
        setHideMobileMenuBar(false);
        lastScrollYRef.current = currentY;
        return;
      }

      if (currentY <= 80) {
        setHideMobileMenuBar(false);
      } else if (currentY - lastScrollYRef.current > 8) {
        setHideMobileMenuBar(true);
      } else if (lastScrollYRef.current - currentY > 8) {
        setHideMobileMenuBar(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [mobileMenuOpen]);

  useLayoutEffect(() => {
    const measureHeaderFit = () => {
      const containerEl = headerInnerRef.current;
      if (!containerEl) return;
      const availableWidth = containerEl.getBoundingClientRect().width;
      if (availableWidth <= 0) return;

      const fullWidth = probeFullRef.current?.getBoundingClientRect().width ?? 0;
      const compactActionsWidth =
        probeCompactActionsRef.current?.getBoundingClientRect().width ?? 0;
      const compactNoNameWidth =
        probeCompactNoNameRef.current?.getBoundingClientRect().width ?? 0;
      const compactIconsOnlyWidth =
        probeCompactIconsOnlyRef.current?.getBoundingClientRect().width ?? 0;

      const buffer = 4;
      const desktopNavFits = fullWidth > 0 && fullWidth <= availableWidth - buffer;
      const compactActionsFit =
        compactActionsWidth > 0 && compactActionsWidth <= availableWidth - buffer;
      const avatarNameFits =
        compactActionsFit ||
        (compactNoNameWidth > 0 && compactNoNameWidth <= availableWidth - buffer);
      const compactRowFits =
        compactIconsOnlyWidth <= availableWidth - buffer;

      setHeaderLayout((prev) => {
        if (
          prev.desktopNavFits === desktopNavFits &&
          prev.compactActionsFit === compactActionsFit &&
          prev.avatarNameFits === avatarNameFits &&
          prev.compactRowFits === compactRowFits
        ) {
          return prev;
        }
        return {
          desktopNavFits,
          compactActionsFit,
          avatarNameFits,
          compactRowFits,
        };
      });
    };

    measureHeaderFit();

    const rafId = window.requestAnimationFrame(measureHeaderFit);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measureHeaderFit);
      if (headerInnerRef.current) ro.observe(headerInnerRef.current);
      ro.observe(document.documentElement);
    }

    window.addEventListener("resize", measureHeaderFit);
    const fontsReady = (document as Document & { fonts?: { ready?: Promise<unknown> } })
      .fonts?.ready;
    let cancelled = false;
    fontsReady?.then(() => {
      if (!cancelled) measureHeaderFit();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", measureHeaderFit);
    };
  }, [
    settings.fontScale,
    settings.readingMode,
    aktifKullanici?.id,
    aktifKullanici?.ad,
    aktifHayvan?.id,
    route,
  ]);

  const handleGlobalLogout = () => {
    skipAvatarFocusRestoreRef.current = true;
    setAvatarMenuOpen(false);
    setNotifOpen(false);
    cikisYap();
    setMobileMenuOpen(false);
    bildirimGoster("Çıkış yapıldı.");
    onAnnounce("Çıkış yapıldı.");
  };

  const handleToggleNotifications = (triggerEl: HTMLButtonElement) => {
    skipAvatarFocusRestoreRef.current = true;
    setAvatarMenuOpen(false);
    if (notifOpen) {
      setNotifOpen(false);
      return;
    }
    setNotifAnchor(triggerEl);
    setOpenedUnreadIds(new Set(unreadIds));
    markAllRead();
    setNotifOpen(true);
  };

  const handleAvatarMenuItemKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    currentIndex: number
  ) => {
    const total = 2;
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % total;
    } else if (event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      avatarMenuItemRefs.current[nextIndex]?.focus();
    }
  };

  const currentRouteMeta = ROUTE_META[route];
  const activeModalData = activeLegalModal ? LEGAL_ITEMS[activeLegalModal] : null;
  const selectedServiceId = route === "/randevu" ? routeParams.get("hizmet") : null;
  const selectedBookingDate = route === "/randevu" ? routeParams.get("tarih") : null;
  const selectedVaccineName = route === "/randevu" ? routeParams.get("asi") : null;
  const selectedPetId = route === "/randevu" ? routeParams.get("hayvan") : null;
  const rawPetTypeParam = route === "/randevu" ? routeParams.get("tur") : null;
  const selectedPetType: "Kedi" | "Köpek" | null =
    rawPetTypeParam === "Kedi" || rawPetTypeParam === "Köpek"
      ? rawPetTypeParam
      : null;
  const selectedBookingNote = route === "/randevu" ? routeParams.get("not") : null;
  const bookingPrefillKey = route === "/randevu" ? routeParams.toString() : "";
  const selectedService = selectedServiceId
    ? MAISON.hizmetler.find((h) => h.id === selectedServiceId)
    : undefined;
  const teamEntryDoctors = MAISON.hekimler.slice(0, 3);
  const panelEntryPets = aktifKullanici
    ? aktifKullanici.hayvanlar
        .map((id) => MAISON.hayvanlar[id])
        .filter((pet): pet is NonNullable<typeof pet> => Boolean(pet))
    : [MAISON.hayvanlar.findik, MAISON.hayvanlar.poyraz].filter(
        (pet): pet is NonNullable<typeof pet> => Boolean(pet)
      );

  return (
    <div className="min-h-screen w-full min-w-0 flex flex-col bg-[#FAF8F5] text-[#1E2D24]">
      {/* 1) Üstte ince terrakotta acil şerit (her zaman görünür, tıklanınca arar) */}
      <div className="sticky top-0 z-[25] bg-[#A8481F] text-white border-b border-[#8F3C19]">
        <a
          href={`tel:${MAISON.klinik.telefon}`}
          className="min-h-[44px] w-full flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide text-white hover:bg-[#943E1A] transition-colors tabular-nums"
        >
          <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>7/24 Acil Hat: {MAISON.klinik.telefonGorunen}</span>
        </a>
      </div>

      {/* 2) Yapışkan klinik menü (dar ekranda aşağı kaydırınca gizlenir, yukarı kaydırınca geri gelir) */}
      {(() => {
        const showDesktopNav =
          settings.fontScale < 130 && headerLayout.desktopNavFits;
        const showHeaderActions =
          showDesktopNav || headerLayout.compactActionsFit;
        const showAvatarName = headerLayout.avatarNameFits;
        const isHeaderHidden =
          hideMobileMenuBar && !bildirimMesaji && !mobileMenuOpen;

        return (
          <header
            className={`sticky top-[44px] z-[15] bg-[#FAF8F5]/95 backdrop-blur-[4px] border-b border-[#E2DDD5] transition-[transform,opacity] duration-200 motion-reduce:transition-none md:translate-y-0 md:opacity-100 md:pointer-events-auto ${
              isHeaderHidden
                ? "-translate-y-full opacity-0 pointer-events-none"
                : "translate-y-0 opacity-100"
            }`}
          >
            <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 min-h-[4rem] py-2">
              <div
                ref={headerInnerRef}
                className={`relative w-full flex items-center justify-between gap-2 sm:gap-4 ${
                  !headerLayout.compactRowFits ? "flex-wrap" : "flex-nowrap"
                }`}
              >
                {/* Ölçüm probları (görünmez, gerçek genişliği ResizeObserver için hesaplar) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none invisible absolute left-0 top-0 h-0 overflow-hidden"
                >
                  {/* Tam masaüstü menüsü */}
                  <div
                    ref={probeFullRef}
                    className="inline-flex w-max items-center gap-4 2xl:gap-8 whitespace-nowrap"
                  >
                    <div className="min-h-[44px] inline-flex items-center shrink-0 whitespace-nowrap">
                      <MaisonLogo iconSize={38} showSubtext={false} />
                    </div>
                    <div className="inline-flex items-center gap-4 2xl:gap-6">
                      {NAV_ITEMS.map((item) => (
                        <span
                          key={item.route}
                          className="px-1 text-sm font-medium whitespace-nowrap"
                        >
                          {item.label}
                        </span>
                      ))}
                    </div>
                    <div className="inline-flex items-center gap-2 shrink-0">
                      <span className="min-h-[44px] inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-sm font-medium border border-transparent whitespace-nowrap">
                        <UniversalAccessibilityIcon className="w-4 h-4 shrink-0" />
                        <span>Erişilebilirlik</span>
                      </span>
                      <span className="min-h-[44px] inline-flex items-center px-3.5 lg:px-4 py-2 text-sm font-medium whitespace-nowrap">
                        Online Randevu
                      </span>
                      {aktifKullanici && aktifHayvan && (
                        <>
                          <span className="w-[44px] h-[44px] shrink-0" />
                          <span className="inline-flex items-center gap-2 px-2 py-1 border border-transparent whitespace-nowrap shrink-0">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
                            <span className="text-sm font-medium">
                              {aktifKullanici.ad}
                            </span>
                            <ChevronDown className="w-4 h-4 shrink-0" />
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Hamburger + sağ eylem düğmeleri */}
                  <div
                    ref={probeCompactActionsRef}
                    className="inline-flex w-max items-center gap-3 whitespace-nowrap"
                  >
                    <div className="min-h-[44px] inline-flex items-center shrink-0 whitespace-nowrap">
                      <MaisonLogo iconSize={38} showSubtext={false} />
                    </div>
                    <div className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <span className="min-h-[44px] inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-sm font-medium border border-transparent whitespace-nowrap">
                        <UniversalAccessibilityIcon className="w-4 h-4 shrink-0" />
                        <span>Erişilebilirlik</span>
                      </span>
                      <span className="min-h-[44px] inline-flex items-center px-3.5 lg:px-4 py-2 text-sm font-medium whitespace-nowrap">
                        Online Randevu
                      </span>
                      {aktifKullanici && aktifHayvan && (
                        <>
                          <span className="w-[44px] h-[44px] shrink-0" />
                          <span className="inline-flex items-center gap-2 px-2 py-1 border border-transparent whitespace-nowrap shrink-0">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
                            <span className="text-sm font-medium">
                              {aktifKullanici.ad}
                            </span>
                            <ChevronDown className="w-4 h-4 shrink-0" />
                          </span>
                        </>
                      )}
                      <span className="w-[44px] h-[44px] shrink-0" />
                    </div>
                  </div>

                  {/* Hamburger + ad göstergeli avatar (ikincil düğmeler olmadan) */}
                  <div
                    ref={probeCompactNoNameRef}
                    className="inline-flex w-max items-center gap-3 whitespace-nowrap"
                  >
                    <div className="min-h-[44px] inline-flex items-center shrink-0 whitespace-nowrap">
                      <MaisonLogo iconSize={38} showSubtext={false} />
                    </div>
                    <div className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0">
                      {aktifKullanici && aktifHayvan && (
                        <>
                          <span className="w-[44px] h-[44px] shrink-0" />
                          <span className="inline-flex items-center gap-2 px-2 py-1 border border-transparent whitespace-nowrap shrink-0">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
                            <span className="text-sm font-medium">
                              {aktifKullanici.ad}
                            </span>
                            <ChevronDown className="w-4 h-4 shrink-0" />
                          </span>
                        </>
                      )}
                      <span className="w-[44px] h-[44px] shrink-0" />
                    </div>
                  </div>

                  {/* Hamburger + yalnızca ikon avatar (en dar 320px @ 150% testi) */}
                  <div
                    ref={probeCompactIconsOnlyRef}
                    className="inline-flex w-max items-center gap-2 whitespace-nowrap"
                  >
                    <div className="min-h-[44px] inline-flex items-center shrink-0 whitespace-nowrap">
                      <MaisonLogo iconSize={38} showSubtext={false} />
                    </div>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      {aktifKullanici && aktifHayvan && (
                        <>
                          <span className="w-[44px] h-[44px] shrink-0" />
                          <span className="inline-flex items-center gap-1.5 px-1.5 py-1 border border-transparent shrink-0">
                            <span className="w-8 h-8 shrink-0" />
                            <ChevronDown className="w-4 h-4 shrink-0" />
                          </span>
                        </>
                      )}
                      <span className="w-[44px] h-[44px] shrink-0" />
                    </div>
                  </div>
                </div>

                {/* Sol: 38px logo sembolü ve MAISON PET */}
                <a
                  href="#/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] inline-flex items-center shrink-0 whitespace-nowrap rounded-[4px]"
                  aria-label="MAISON PET Ana Sayfa"
                >
                  <MaisonLogo iconSize={38} showSubtext={false} />
                </a>

                {/* Orta: Masaüstü bağlantıları */}
                {showDesktopNav && (
                  <nav
                    aria-label="Klinik ana menüsü"
                    className="flex items-center gap-4 2xl:gap-6 shrink-0"
                  >
                    {NAV_ITEMS.map((item) => {
                      const isActive = route === item.route;
                      return (
                        <a
                          key={item.route}
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          className={`min-h-[44px] inline-flex items-center px-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                            isActive
                              ? "border-[#1E2D24] text-[#1E2D24]"
                              : "border-transparent text-[#55645B] hover:text-[#1E2D24] hover:border-[#E2DDD5]"
                          }`}
                        >
                          {item.label}
                        </a>
                      );
                    })}
                  </nav>
                )}

                {/* Sağ: Erişilebilirlik, Online Randevu (sığıyorsa), Tek Bildirim Zili, Avatar Menüsü ve Hamburger */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
                  {showHeaderActions && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => openDrawer(e.currentTarget)}
                        aria-haspopup="dialog"
                        aria-controls="a11y-settings-drawer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-2.5 lg:px-3 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#E2DDD5] text-sm font-medium rounded-[4px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      >
                        <UniversalAccessibilityIcon className="w-4 h-4 shrink-0" />
                        <span>Erişilebilirlik</span>
                      </button>

                      <a
                        href="#/randevu"
                        className="inline-flex min-h-[44px] items-center justify-center px-3.5 lg:px-4 py-2 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] whitespace-nowrap shrink-0 transition-colors"
                      >
                        Online Randevu
                      </a>
                    </>
                  )}

                  {aktifKullanici && aktifHayvan && (
                    <NotificationBellButton
                      unreadCount={unreadCount}
                      isOpen={notifOpen}
                      controlsId="web-notification-dialog"
                      onClick={handleToggleNotifications}
                    />
                  )}

                  {aktifKullanici && aktifHayvan && (
                    <div ref={avatarMenuWrapperRef} className="relative">
                      <button
                        ref={avatarButtonRef}
                        type="button"
                        onClick={() => {
                          if (!avatarMenuOpen) {
                            setNotifOpen(false);
                          }
                          skipAvatarFocusRestoreRef.current = false;
                          setAvatarMenuOpen((prev) => !prev);
                        }}
                        aria-haspopup="menu"
                        aria-expanded={avatarMenuOpen}
                        aria-controls="web-avatar-menu"
                        aria-label={`${aktifKullanici.ad}, hesap menüsü`}
                        className="min-h-[44px] inline-flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2 py-1 border border-[#E2DDD5] bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] rounded-[4px] transition-colors cursor-pointer shrink-0"
                      >
                        <SafeImage
                          src={aktifHayvan.data.foto.url}
                          alt=""
                          slot={aktifHayvan.data.foto.slot}
                          aspectRatio="1/1"
                          roundedClassName="rounded-full"
                          className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
                          fallback={<MiniPetFallback species={aktifHayvan.data.tur} />}
                        />
                        {showAvatarName && (
                          <span className="text-sm font-medium text-[#1E2D24] whitespace-nowrap">
                            {aktifKullanici.ad}
                          </span>
                        )}
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-[#55645B] transition-transform ${
                            avatarMenuOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {avatarMenuOpen && (
                        <div
                          id="web-avatar-menu"
                          role="menu"
                          aria-label="Hesap menüsü"
                          className="absolute right-0 top-[calc(100%+6px)] z-40 w-56 max-w-[calc(100vw-1.5rem)] bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] shadow-md py-1.5"
                        >
                          <div
                            role="presentation"
                            className="px-4 py-2 border-b border-[#E2DDD5] text-sm font-semibold text-[#1E2D24] break-words"
                          >
                            {aktifKullanici.ad}
                          </div>
                          <a
                            ref={(el) => {
                              avatarMenuItemRefs.current[0] = el;
                            }}
                            href="#/panel"
                            role="menuitem"
                            onClick={() => {
                              skipAvatarFocusRestoreRef.current = true;
                              setAvatarMenuOpen(false);
                            }}
                            onKeyDown={(e) => handleAvatarMenuItemKeyDown(e, 0)}
                            className="min-h-[44px] w-full px-4 py-2 flex items-center text-sm font-medium text-[#1E2D24] hover:bg-[#EFECE6] focus-visible:bg-[#EFECE6] transition-colors"
                          >
                            Hasta Paneli
                          </a>
                          <button
                            ref={(el) => {
                              avatarMenuItemRefs.current[1] = el;
                            }}
                            type="button"
                            role="menuitem"
                            onClick={handleGlobalLogout}
                            onKeyDown={(e) => handleAvatarMenuItemKeyDown(e, 1)}
                            className="min-h-[44px] w-full px-4 py-2 flex items-center gap-2 text-left text-sm font-medium text-[#1E2D24] hover:bg-[#EFECE6] focus-visible:bg-[#EFECE6] transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Çıkış Yap</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {!showDesktopNav && (
                    <button
                      ref={hamburgerMenuButtonRef}
                      type="button"
                      onClick={() => setMobileMenuOpen((prev) => !prev)}
                      aria-expanded={mobileMenuOpen}
                      aria-controls="web-mobile-nav"
                      aria-label={mobileMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#E2DDD5] bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] rounded-[4px] transition-colors cursor-pointer shrink-0"
                    >
                      {mobileMenuOpen ? (
                        <X className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Menu className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Taşma veya %130+ yazı boyutunda açılır menü */}
            {!showDesktopNav && mobileMenuOpen && (
              <nav
                id="web-mobile-nav"
                aria-label="Mobil klinik menüsü"
                className="border-t border-[#E2DDD5] bg-[#FAF8F5] px-4 py-4 max-h-[75dvh] overflow-y-auto"
              >
                <div className="max-w-[1440px] mx-auto flex flex-col gap-2">
                  {NAV_ITEMS.map((item) => {
                    const isActive = route === item.route;
                    return (
                      <a
                        key={item.route}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`min-h-[44px] flex items-center justify-between px-3 py-2 text-sm font-medium rounded-[4px] transition-colors ${
                          isActive
                            ? "bg-[#EFECE6] text-[#1E2D24]"
                            : "text-[#3F4D44] hover:bg-[#EFECE6]/60 hover:text-[#1E2D24]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </a>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      const fallbackTrigger = hamburgerMenuButtonRef.current;
                      setMobileMenuOpen(false);
                      openDrawer(fallbackTrigger);
                    }}
                    aria-haspopup="dialog"
                    aria-controls="a11y-settings-drawer"
                    className="min-h-[44px] w-full flex items-center justify-between px-3 py-2 border border-[#E2DDD5] bg-[#EFECE6]/50 hover:bg-[#EFECE6] text-[#1E2D24] text-sm font-medium rounded-[4px] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <UniversalAccessibilityIcon className="w-4 h-4 shrink-0" />
                      <span>Erişilebilirlik</span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <div className="mt-2 pt-3 border-t border-[#E2DDD5] grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href={MAISON.klinik.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 border border-[#E2DDD5] bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] text-sm font-medium rounded-[4px] transition-colors"
                    >
                      <span>WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href="#/randevu"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] transition-colors"
                    >
                      Online Randevu
                    </a>
                  </div>
                </div>
              </nav>
            )}

            {/* Sabit başlık hemen altında görünen durum bildirimi */}
            {bildirimMesaji && (
              <div
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="absolute top-[calc(100%+0.5rem)] inset-x-3 sm:inset-x-6 max-w-[1440px] mx-auto z-40 pointer-events-none flex justify-center sm:justify-end"
              >
                <div className="pointer-events-auto w-full sm:w-auto sm:max-w-sm flex items-center justify-between gap-3 px-4 py-2 bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24]/30 rounded-[4px] shadow-md">
                  <span className="text-sm font-medium leading-snug">
                    {bildirimMesaji}
                  </span>
                  <button
                    type="button"
                    onClick={bildirimiKapat}
                    aria-label="Bildirimi kapat"
                    className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center text-[#1E2D24] hover:bg-[#FAF8F5] rounded-[4px] shrink-0 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </header>
        );
      })()}

      {/* Sayfa Gövdesi */}
      <div className="flex-1 min-w-0 flex flex-col">
      {route === "/" ? (
        <div className="flex-1 min-w-0">
          <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6">
            {/* 3) Hero: Asimetrik iki sütun */}
            <section
              aria-labelledby="hero-heading"
              className="py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
            >
              <div className="lg:col-span-6 min-w-0 flex flex-col justify-center gap-6">
                <div className="inline-flex flex-wrap items-center max-w-full w-fit px-3 py-1.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] text-xs font-medium text-[#1E2D24] tabular-nums">
                  Poliklinik: {MAISON.klinik.poliklinik} • Acil Müdahale: {MAISON.klinik.acil} Kesintisiz
                </div>

                <div className="flex flex-col gap-4">
                  <h1
                    id="hero-heading"
                    ref={pageHeadingRef}
                    tabIndex={-1}
                    className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1E2D24] outline-none"
                  >
                    {MAISON.klinik.slogan}
                  </h1>
                  <p className="text-base sm:text-lg text-[#55645B] leading-relaxed">
                    {MAISON.klinik.altSlogan}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <a
                    href={`tel:${MAISON.klinik.telefon}`}
                    className="hidden md:inline-flex min-h-[56px] items-center justify-center gap-2.5 px-6 py-3 bg-[#A8481F] hover:bg-[#943E1A] text-white text-sm font-semibold rounded-[4px] text-center transition-colors"
                  >
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>7/24 Acil Hattı Ara</span>
                  </a>

                  <a
                    href={EMERGENCY_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#A8481F] border border-[#A8481F] text-sm font-semibold rounded-[4px] text-center transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Yazılı acil iletişim: WhatsApp ile yaz</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>

                  <a
                    href="#/randevu"
                    className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] text-center transition-colors"
                  >
                    Randevu Oluştur
                  </a>

                  <a
                    href={MAISON.klinik.yolTarifi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium rounded-[4px] text-center transition-colors"
                  >
                    <span>Haritada Yol Tarifi Aç</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <SafeImage
                  src={MAISON.heroGorsel.url}
                  alt={MAISON.heroGorsel.alt}
                  slot="hero-klinik"
                  aspectRatio="4/3"
                  priority
                  className="w-full lg:h-full"
                />
              </div>
            </section>

            {/* 4) Dört kompakt giriş kartı */}
            <section
              aria-label="Klinik bölümleri"
              className="py-8 border-t border-[#E2DDD5]"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ENTRY_CARDS.map((card) => {
                  const isPanelCard = card.href === "#/panel";
                  const cardTitle =
                    isPanelCard && aktifKullanici ? "Panelim" : card.title;

                  return (
                    <a
                      key={card.href}
                      href={card.href}
                      className="group min-h-[96px] p-4 flex items-center gap-4 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] hover:bg-[#EFECE6]/70 hover:border-[#1E2D24]/40 transition-colors"
                    >
                      <div className="w-[88px] sm:w-[104px] shrink-0 flex items-center justify-center">
                        {card.href === "#/hizmetler" && (
                          <SafeImage
                            src={MAISON.gorseller["hizmet-dahiliye"].url}
                            alt=""
                            slot="hizmet-dahiliye"
                            aspectRatio="1/1"
                            roundedClassName="rounded-[6px]"
                            className="w-20 h-20 shrink-0"
                          />
                        )}

                        {card.href === "#/ekip" && (
                          <div className="flex items-center -space-x-4">
                            {teamEntryDoctors.map((hekim) => (
                              <SafeImage
                                key={hekim.id}
                                src={hekim.gorselUrl}
                                alt=""
                                slot={hekim.gorselSlot}
                                aspectRatio="1/1"
                                roundedClassName="rounded-full"
                                className="w-[44px] h-[44px] shrink-0 ring-2 ring-[#FAF8F5]"
                                fallback={<MiniPersonFallback />}
                              />
                            ))}
                          </div>
                        )}

                        {isPanelCard && (
                          <div className="flex items-center -space-x-3.5">
                            {panelEntryPets.map((pet) => (
                              <SafeImage
                                key={pet.foto.slot}
                                src={pet.foto.url}
                                alt=""
                                slot={pet.foto.slot}
                                aspectRatio="1/1"
                                roundedClassName="rounded-full"
                                className="w-[44px] h-[44px] shrink-0 ring-2 ring-[#FAF8F5]"
                                fallback={<MiniPetFallback species={pet.tur} />}
                              />
                            ))}
                          </div>
                        )}

                        {card.href === "#/randevu" && <BookingCalendarBadge />}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1E2D24] leading-tight">
                          {cardTitle}
                        </h2>
                        {" "}
                        <p className="text-sm text-[#55645B] leading-snug">
                          {card.description}
                        </p>
                        {" "}
                        <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#1E2D24]">
                          <span>{card.ctaLabel}</span>
                          <ArrowRight
                            className="w-4 h-4 shrink-0 transition-transform motion-reduce:transition-none group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* 5) Puan özeti */}
            <section
              aria-label="Hasta sahibi değerlendirmeleri"
              className="py-6 sm:py-8 border-t border-[#E2DDD5]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-4 bg-[#EFECE6]/55 border border-[#E2DDD5] rounded-[4px]">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2D24] tabular-nums">
                    {MAISON.klinik.puan.toFixed(1)} / 5.0
                  </span>
                  <span className="text-sm sm:text-base text-[#55645B] tabular-nums">
                    {MAISON.klinik.yorumSayisi} Foça&apos;lı evcil hayvan sahibi
                  </span>
                </div>

                <a
                  href="#/yorumlar"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 border border-[#1E2D24]/30 bg-[#FAF8F5] hover:bg-[#EFECE6] text-sm font-medium text-[#1E2D24] rounded-[4px] whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>Yorumları Gör</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </section>

            {/* 6) Tıklanabilir uydu haritası, adres ve çalışma saatleri */}
            <section
              aria-labelledby="home-location-heading"
              className="py-6 sm:py-8 border-t border-[#E2DDD5]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,560px)_1fr] gap-6 lg:gap-8 items-start">
                <ClinicLocationMapCard compact />

                <div className="flex flex-col gap-4 pt-1">
                  <h2
                    id="home-location-heading"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2D24]"
                  >
                    Konum &amp; Çalışma Saatleri
                  </h2>
                  <dl className="border-t border-[#E2DDD5] divide-y divide-[#E2DDD5]">
                    <div className="py-3 flex flex-col gap-1">
                      <dt className="text-xs font-medium text-[#55645B]">
                        Adres
                      </dt>
                      <dd className="text-sm sm:text-base text-[#1E2D24] lining-nums">
                        {MAISON.klinik.adres}
                      </dd>
                    </div>
                    <div className="py-3 flex flex-col gap-1">
                      <dt className="text-xs font-medium text-[#55645B]">
                        Çalışma Saatleri
                      </dt>
                      <dd className="flex flex-col gap-1 text-sm sm:text-base text-[#1E2D24] lining-nums tabular-nums">
                        <span>Poliklinik: {MAISON.klinik.poliklinik}</span>
                        <span>Acil Müdahale: {MAISON.klinik.acil} Kesintisiz</span>
                      </dd>
                    </div>
                    <div className="py-3 flex flex-col gap-1">
                      <dt className="text-xs font-medium text-[#55645B]">
                        Telefon
                      </dt>
                      <dd>
                        <a
                          href={`tel:${MAISON.klinik.telefon}`}
                          className="min-h-[44px] inline-flex items-center text-sm sm:text-base font-medium text-[#1E2D24] hover:underline lining-nums tabular-nums rounded-[4px]"
                        >
                          {MAISON.klinik.telefonGorunen}
                        </a>
                      </dd>
                    </div>
                  </dl>
                  <div>
                    <a
                      href="#/iletisim"
                      className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-[#1E2D24] underline underline-offset-4 hover:text-[#3F4D44] rounded-[4px]"
                    >
                      <span>İletişim &amp; Konum sayfasına git</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : route === "/hizmetler" ? (
        <ServicesPage headingRef={pageHeadingRef} onAnnounce={onAnnounce} />
      ) : route === "/ekip" ? (
        <TeamAndEquipmentPage headingRef={pageHeadingRef} onAnnounce={onAnnounce} />
      ) : route === "/yorumlar" ? (
        <ReviewsPage headingRef={pageHeadingRef} onAnnounce={onAnnounce} />
      ) : route === "/iletisim" ? (
        <ContactPage headingRef={pageHeadingRef} />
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
        />
      ) : route === "/panel" ? (
        <PatientPanelPage headingRef={pageHeadingRef} onAnnounce={onAnnounce} />
      ) : (
        /* İç sayfa iskeletleri */
        <div className="flex-1">
          <section
            aria-labelledby="subpage-heading"
            className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-12"
          >
            <div className="p-8 sm:p-12 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col items-start gap-4">
              <h1
                id="subpage-heading"
                ref={pageHeadingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
              >
                {currentRouteMeta.title}
              </h1>
              {selectedService && (
                <p className="text-base font-medium text-[#1E2D24]">
                  Seçilen hizmet: {selectedService.ad}
                </p>
              )}
              <p className="text-base text-[#55645B]">
                Bu sayfa bir sonraki adımda hazırlanacak.
              </p>
              <a
                href="#/"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 border border-[#1E2D24] bg-[#FAF8F5] hover:bg-[#EFECE6] text-sm font-medium text-[#1E2D24] rounded-[4px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ana Sayfaya Dön</span>
              </a>
            </div>
          </section>
        </div>
      )}
      </div>

      {/* 6) Sade altbilgi */}
      <footer className="border-t border-[#E2DDD5] bg-[#EFECE6]/45 mt-auto pb-36 md:pb-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-4 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-display text-lg font-semibold text-[#1E2D24]">
                {MAISON.klinik.ad}
              </span>
              <span className="text-xs text-[#3F4D44]">{MAISON.klinik.adres}</span>
            </div>

            {route !== "/iletisim" && <SocialIconLinks />}
          </div>

          <div className="pt-4 border-t border-[#E2DDD5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {(Object.keys(LEGAL_ITEMS) as LegalKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveLegalModal(key)}
                  className="min-h-[44px] inline-flex items-center px-2.5 text-xs font-medium text-[#3F4D44] hover:text-[#1E2D24] hover:underline rounded-[4px] cursor-pointer"
                >
                  {LEGAL_ITEMS[key].label}
                </button>
              ))}
            </div>

            <p className="text-xs text-[#3F4D44] lining-nums tabular-nums">
              {MAISON.klinik.ad} • {MAISON.klinik.telefonGorunen}
            </p>
          </div>
        </div>
      </footer>

      {/* Yasal bilgilendirme penceresi */}
      <AccessibleModal
        isOpen={Boolean(activeModalData)}
        onClose={() => setActiveLegalModal(null)}
        titleId="legal-modal-title"
        title={activeModalData?.title ?? ""}
      >
        {activeLegalModal && <LegalModalBody legalKey={activeLegalModal} />}
      </AccessibleModal>

      <AccessibilityDrawer />

      <MaisonAiAssistant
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
            dialogId="web-notification-dialog"
            isOpen={notifOpen}
            anchorElement={notifAnchor}
            notifications={notifications}
            highlightedUnreadIds={openedUnreadIds}
            onClose={() => setNotifOpen(false)}
            onDismissItem={dismissNotification}
            onNavigate={handleAssistantNavigate}
          />
        </>
      )}

      {/* Mobil Web sabit alt 7/24 Acil Ara çubuğu (390 px / <768 px) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#A8481F] border-t border-[#8F3C19] pb-[env(safe-area-inset-bottom)]">
        <a
          href={`tel:${MAISON.klinik.telefon}`}
          className="min-h-[48px] w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#A8481F] hover:bg-[#943E1A] text-white text-sm font-semibold whitespace-nowrap transition-colors"
        >
          <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>7/24 Acil Ara</span>
        </a>
      </div>

      <PhoneCallFallbackNotice />
    </div>
  );
};
