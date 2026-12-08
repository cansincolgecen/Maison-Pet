import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Calendar, Eye, EyeOff } from "lucide-react";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";
import { ForgotPasswordModal } from "./ForgotPasswordModal";
import { SafeImage } from "./SafeImage";
import {
  formatTurkishDateShort,
  formatTurkishDateWithWeekday,
  getIstanbulClock,
} from "../utils/bookingTime";

interface PatientPanelPageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAnnounce: (message: string) => void;
  mobileAppMode?: boolean;
}

type PanelTabId = "asilar" | "gecmis" | "tahliller" | "randevular";

const PANEL_TABS: Array<{ id: PanelTabId; label: string }> = [
  { id: "asilar", label: "Yaklaşan Aşılar & Takvim" },
  { id: "gecmis", label: "Muayene & Tedavi Geçmişi" },
  { id: "tahliller", label: "Geçmiş Tahliller" },
  { id: "randevular", label: "Randevularım" },
];



const SleepingCatIllustration: React.FC = () => (
  <svg
    viewBox="0 0 132 84"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-32 h-20 text-[#1E2D24]"
    aria-hidden="true"
  >
    {/* Tek çizgili uyuyan kedi (nefes alma) */}
    <g className="animate-cat-breathe">
      <path
        d="M22 62C14 62 11 54 15 47C19 40 28 38 35 41L36 28L45 34C48 33 52 33 55 34L64 28L65 41C74 42 84 47 86 55C88 61 84 64 78 64H30C25 64 23 62 22 62Z"
        stroke="#1E2D24"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Kuyruk */}
      <path
        d="M84 59C94 59 102 54 102 47C102 42 97 40 93 43"
        stroke="#1E2D24"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Kapalı gözler */}
      <path
        d="M42 45C43.5 46.8 46.5 46.8 48 45M53 45C54.5 46.8 57.5 46.8 59 45"
        stroke="#1E2D24"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
    {/* Yükselip solan z z harfleri */}
    <text
      x="98"
      y="34"
      fill="#1E2D24"
      fontSize="11"
      fontWeight="600"
      className="animate-cat-zzz-1 select-none"
    >
      z
    </text>
    <text
      x="110"
      y="24"
      fill="#1E2D24"
      fontSize="9"
      fontWeight="600"
      className="animate-cat-zzz-2 select-none"
    >
      z
    </text>
    {/* Zemin çizgisi */}
    <path
      d="M12 68H106"
      stroke="#E2DDD5"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const PetLineIllustration: React.FC<{
  species: "Kedi" | "Köpek";
  className?: string;
}> = ({ species, className = "w-14 h-14 text-[#1E2D24]" }) => {
  if (species === "Kedi") {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M16 25L18 11L28 19C30.6 18.4 33.4 18.4 36 19L46 11L48 25C51.2 28.6 53 33.2 53 38C53 47.9 43.6 54 32 54C20.4 54 11 47.9 11 38C11 33.2 12.8 28.6 16 25Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24.5" cy="34.5" r="1.75" fill="currentColor" />
        <circle cx="39.5" cy="34.5" r="1.75" fill="currentColor" />
        <path
          d="M29.5 40.5L32 43L34.5 40.5H29.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 43V46M27 46.5C28.8 48 30.8 48 32 46C33.2 48 35.2 48 37 46.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 36H17M8 41H16M47 36H56M48 41H56"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21 20C24 17.5 28 16.5 32 16.5C36 16.5 40 17.5 43 20L50 16C52.5 20.5 53.5 26 51.5 31.5L48 30.5V39C48 47.5 40.8 54 32 54C23.2 54 16 47.5 16 39V30.5L12.5 31.5C10.5 26 11.5 20.5 14 16L21 20Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="33" r="1.75" fill="currentColor" />
      <circle cx="39" cy="33" r="1.75" fill="currentColor" />
      <path
        d="M28.5 39.5C28.5 38.4 30 37.5 32 37.5C34 37.5 35.5 38.4 35.5 39.5C35.5 41 33.8 42.5 32 42.5C30.2 42.5 28.5 41 28.5 39.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 42.5V45.5M27 46C28.8 47.8 30.8 47.8 32 45.5C33.2 47.8 35.2 47.8 37 46"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const PanelTabIcon: React.FC<{ tabId: PanelTabId; className?: string }> = ({
  tabId,
  className = "w-5 h-5 shrink-0",
}) => {
  if (tabId === "asilar") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M18 3L21 6M19.5 4.5L16 8M14 6L18 10M8.5 11.5L14 6L18 10L12.5 15.5L8.5 11.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 11.5L6 14C5.4 14.6 5.4 15.4 6 16L8 18C8.6 18.6 9.4 18.6 10 18L12.5 15.5M6 18L3 21"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (tabId === "gecmis") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M6 4V9C6 12.3 8.7 15 12 15C15.3 15 18 12.3 18 9V4M6 4H4M6 4H8M18 4H16M18 4H20"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 15V17.5C12 19.4 13.6 21 15.5 21C17.4 21 19 19.4 19 17.5V15"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle
          cx="19"
          cy="13"
          r="2"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      </svg>
    );
  }

  if (tabId === "tahliller") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M9 3H15M10 3V17C10 18.7 11.3 20 13 20C14.7 20 16 18.7 16 17V3M10 12H16"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3.5"
        y="5"
        width="17"
        height="15.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M8 3V6.5M16 3V6.5M3.5 10H20.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const PatientPanelPage: React.FC<PatientPanelPageProps> = ({
  headingRef,
  onAnnounce,
  mobileAppMode = false,
}) => {
  const {
    aktifKullanici,
    aktifHayvan,
    randevular,
    sonOnaylananReferansKodu,
    sonOnaylananVurguyuTemizle,
    tahlilBosDurumGoster,
    girisYap,
    hayvanSec,
    bildirimGoster,
  } = useAppState();
  const todayIso = getIstanbulClock().todayIso;

  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<PanelTabId>("asilar");

  const isLockedOut = lockoutSeconds > 0;
  const usernameInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const loginTimerRef = useRef<number | null>(null);
  const wasLockedOutRef = useRef<boolean>(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    return () => {
      if (loginTimerRef.current !== null) {
        window.clearTimeout(loginTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isLockedOut) return;

    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [isLockedOut]);

  useEffect(() => {
    if (lockoutSeconds > 0) {
      wasLockedOutRef.current = true;
      return;
    }

    if (wasLockedOutRef.current) {
      wasLockedOutRef.current = false;
      setFailedAttempts(0);
      onAnnounce("Giriş yeniden aktif. Tekrar deneyebilirsiniz.");
    }
  }, [lockoutSeconds, onAnnounce]);

  const handleLoginSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isLoggingIn || isLockedOut) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setLoginError("Lütfen kullanıcı adı ve şifrenizi yazın.");
      if (!trimmedUsername) {
        usernameInputRef.current?.focus();
      } else {
        passwordInputRef.current?.focus();
      }
      return;
    }

    setLoginError(null);
    setIsLoggingIn(true);

    loginTimerRef.current = window.setTimeout(() => {
      loginTimerRef.current = null;
      const matchedUser = girisYap(trimmedUsername, password);
      setIsLoggingIn(false);

      if (!matchedUser) {
        const nextAttempts = failedAttempts + 1;
        setPassword("");

        if (nextAttempts >= 5) {
          setFailedAttempts(nextAttempts);
          setLockoutSeconds(30);
          setLoginError(null);
          onAnnounce("Çok fazla hatalı deneme. 30 saniye sonra tekrar deneyin.");
        } else {
          setFailedAttempts(nextAttempts);
          setLoginError("Kullanıcı adı veya şifre hatalı.");
        }

        requestAnimationFrame(() => {
          passwordInputRef.current?.focus();
        });
        return;
      }

      wasLockedOutRef.current = false;
      setFailedAttempts(0);
      setLockoutSeconds(0);
      setUsername("");
      setPassword("");
      setShowPassword(false);
      setActiveTab("asilar");
      bildirimGoster(`${matchedUser.ad} olarak giriş yapıldı.`);
      onAnnounce(`${matchedUser.ad} olarak giriş yapıldı.`);
      requestAnimationFrame(() => {
        headingRef.current?.focus();
      });
    }, 250);
  };

  const handleOpenForgotPassword = () => {
    setForgotPasswordOpen(true);
    onAnnounce(
      "Şifre sıfırlama kliniğimiz tarafından yapılır. Şifre sıfırlama penceresi açıldı."
    );
  };

  const handleCloseForgotPassword = () => {
    setForgotPasswordOpen(false);
    onAnnounce("Şifre sıfırlama penceresi kapatıldı.");
  };

  const selectTab = (tabId: PanelTabId, focusIndex?: number) => {
    setActiveTab(tabId);
    const matchedTab = PANEL_TABS.find((t) => t.id === tabId);
    if (matchedTab) {
      onAnnounce(`${matchedTab.label} sekmesi açıldı.`);
    }
    if (typeof focusIndex === "number") {
      tabRefs.current[focusIndex]?.focus();
    }
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    const total = PANEL_TABS.length;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % total;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      selectTab(PANEL_TABS[nextIndex].id, nextIndex);
    }
  };

  const currentUserPetEntries = aktifKullanici
    ? aktifKullanici.hayvanlar
        .map((id) => ({ id, data: MAISON.hayvanlar[id] }))
        .filter((item) => Boolean(item.data))
    : [];

  const sortedVaccines = aktifHayvan
    ? [...aktifHayvan.data.asilar].sort((a, b) =>
        a.tarih.localeCompare(b.tarih)
      )
    : [];

  const sortedHistory = aktifHayvan
    ? [...aktifHayvan.data.gecmis].sort((a, b) =>
        b.tarih.localeCompare(a.tarih)
      )
    : [];

  const sortedLabs = aktifHayvan
    ? [...aktifHayvan.data.tahliller].sort((a, b) =>
        b.tarih.localeCompare(a.tarih)
      )
    : [];

  const showLabEmptyState =
    tahlilBosDurumGoster || sortedLabs.length === 0;

  const activePetAppointments =
    aktifKullanici && aktifHayvan
      ? [
          ...aktifHayvan.data.randevular.map((item, idx) => ({
            key: `static-${aktifHayvan.id}-${idx}`,
            tarih: item.tarih,
            saat: item.saat,
            hizmet: item.hizmet,
            hekim: item.hekim,
            referansKodu: undefined as string | undefined,
          })),
          ...randevular
            .filter(
              (r) =>
                r.kullaniciId === aktifKullanici.id &&
                r.hastaKapsami === "kayitli" &&
                (r.hayvanId
                  ? r.hayvanId === aktifHayvan.id
                  : r.dostAdi === aktifHayvan.data.ad &&
                    r.tur === aktifHayvan.data.tur)
            )
            .map((r) => ({
              key: `session-${r.referansKodu}`,
              tarih: r.tarih,
              saat: r.saat,
              hizmet: r.hizmet,
              hekim: r.hekim,
              referansKodu: r.referansKodu,
            })),
        ].sort(
          (a, b) =>
            a.tarih.localeCompare(b.tarih) || a.saat.localeCompare(b.saat)
        )
      : [];

  const otherPetAppointments = aktifKullanici
    ? randevular
        .filter(
          (r) =>
            r.kullaniciId === aktifKullanici.id &&
            (r.hastaKapsami === "yeni" || r.hastaKapsami === "sokak")
        )
        .sort(
          (a, b) =>
            a.tarih.localeCompare(b.tarih) || a.saat.localeCompare(b.saat)
        )
    : [];

  const isHighlightedAppointmentVisible =
    activeTab === "randevular" &&
    Boolean(sonOnaylananReferansKodu) &&
    (activePetAppointments.some(
      (r) => r.referansKodu === sonOnaylananReferansKodu
    ) ||
      otherPetAppointments.some(
        (r) => r.referansKodu === sonOnaylananReferansKodu
      ));

  useEffect(() => {
    if (!isHighlightedAppointmentVisible) return;
    const timer = window.setTimeout(() => {
      sonOnaylananVurguyuTemizle();
    }, 1650);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isHighlightedAppointmentVisible, sonOnaylananVurguyuTemizle]);

  return (
    <div className="flex-1 min-w-0">
      <div
        className={`max-w-[1040px] w-full mx-auto px-4 sm:px-6 flex flex-col ${
          mobileAppMode ? "py-4 gap-6" : "py-8 sm:py-12 gap-8"
        }`}
      >
        {/* Breadcrumb + Başlık */}
        {mobileAppMode ? (
          <h1
            id="panel-heading"
            ref={headingRef}
            tabIndex={-1}
            className="sr-only"
          >
            Hasta Paneli
          </h1>
        ) : (
          <header className="flex flex-col">
            <nav aria-label="Sayfa yolu" className="mb-1">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-[#3F4D44]">
                <li>
                  <a
                    href="#/"
                    className="min-h-[44px] inline-flex items-center hover:text-[#1E2D24] hover:underline rounded-[4px]"
                  >
                    Ana Sayfa
                  </a>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-[#1E2D24] font-medium">
                  Hasta Paneli
                </li>
              </ol>
            </nav>

            <h1
              id="panel-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
            >
              Hasta Paneli
            </h1>
          </header>
        )}

        {/* 1) OTURUM YOKSA: YALNIZCA GİRİŞ FORMU, MİSAFİR DEVAM SEÇENEĞİ VE DAVET LİSTESİ */}
        {!aktifKullanici || !aktifHayvan ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <section
              aria-labelledby="panel-login-heading"
              className="lg:col-span-6 max-w-[520px] w-full p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col gap-6"
            >
            <div className="flex flex-col gap-1.5">
              <h2
                id="panel-login-heading"
                className="font-display text-3xl font-semibold text-[#1E2D24]"
              >
                Giriş Yap
              </h2>
              <p className="text-sm text-[#55645B] leading-relaxed">
                Dostunuzun aşı takvimi, muayene geçmişi ve tahlil kayıtlarını
                görmek için giriş yapın.
              </p>
            </div>

            <form
              onSubmit={handleLoginSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="panel-username"
                  className="text-sm font-medium text-[#1E2D24]"
                >
                  Kullanıcı adı
                </label>
                <input
                  id="panel-username"
                  ref={usernameInputRef}
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  disabled={isLoggingIn}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      passwordInputRef.current?.focus();
                    }
                  }}
                  aria-invalid={Boolean(loginError)}
                  aria-describedby={loginError ? "panel-login-error" : undefined}
                  className="min-h-[44px] w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] text-sm text-[#1E2D24] disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="panel-password"
                  className="text-sm font-medium text-[#1E2D24]"
                >
                  Şifre
                </label>
                <div className="flex items-stretch gap-2">
                  <input
                    id="panel-password"
                    ref={passwordInputRef}
                    type={showPassword ? "text" : "password"}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={8}
                    enterKeyHint="go"
                    autoComplete="current-password"
                    disabled={isLoggingIn}
                    value={password}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 8);
                      setPassword(digitsOnly);
                      if (loginError) setLoginError(null);
                    }}
                    aria-invalid={Boolean(loginError)}
                    aria-describedby={
                      [
                        "panel-password-hint",
                        loginError ? "panel-login-error" : "",
                        isLockedOut ? "panel-lockout-message" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")
                    }
                    className="min-h-[44px] flex-1 min-w-0 px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] text-sm text-[#1E2D24] disabled:opacity-60"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    disabled={isLoggingIn}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 bg-[#EFECE6]/70 hover:bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] text-xs font-medium text-[#1E2D24] whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                    </span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p id="panel-password-hint" className="text-xs text-[#3F4D44]">
                    Şifreniz yalnızca rakamlardan oluşur.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenForgotPassword}
                    className="min-h-[44px] inline-flex items-center px-1 text-xs font-medium text-[#1E2D24] underline hover:text-[#3F4D44] transition-colors cursor-pointer"
                  >
                    Şifremi unuttum
                  </button>
                </div>
              </div>

              {loginError && (
                <p
                  id="panel-login-error"
                  role="alert"
                  className="text-xs font-medium text-[#A33A22]"
                >
                  {loginError}
                </p>
              )}

              {isLockedOut && (
                <p
                  id="panel-lockout-message"
                  className="text-xs font-medium text-[#A33A22] tabular-nums"
                >
                  Çok fazla hatalı deneme. {lockoutSeconds} saniye sonra tekrar
                  deneyin.
                </p>
              )}

              <button
                type="submit"
                disabled={isLoggingIn || isLockedOut}
                aria-disabled={isLoggingIn || isLockedOut}
                className="mt-1 min-h-[56px] w-full px-6 py-3.5 bg-[#1E2D24] hover:bg-[#2B3E32] disabled:opacity-60 disabled:cursor-not-allowed text-[#FAF8F5] text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
              >
                Giriş Yap
              </button>
            </form>

            <div className="pt-4 border-t border-[#E2DDD5] flex flex-col gap-2">
              <a
                href="#/randevu"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium rounded-[4px] transition-colors"
              >
                <span>Giriş yapmadan devam et</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <ForgotPasswordModal
              isOpen={forgotPasswordOpen}
              onClose={handleCloseForgotPassword}
              titleId="panel-forgot-password-title"
              mobileAppMode={mobileAppMode}
            />
            </section>

            <aside
              aria-labelledby="panel-preview-heading"
              className="lg:col-span-6 max-w-[520px] w-full lg:pt-2 flex flex-col gap-3"
            >
              <h2
                id="panel-preview-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2D24]"
              >
                Hasta Paneli&apos;nde neler var?
              </h2>
              <ul className="list-disc pl-5 flex flex-col gap-2 text-sm sm:text-base text-[#1E2D24] leading-relaxed">
                <li>Aşı takvimi ve yaklaşan aşılar</li>
                <li>Muayene ve tahlil geçmişi</li>
                <li>Randevularınız ve tek dokunuşla yeni randevu</li>
              </ul>
              <p className="pt-1 text-sm text-[#55645B]">
                Giriş yapmadan da randevu alabilirsiniz.
              </p>
            </aside>
          </div>
        ) : (
          /* 2) GİRİŞ YAPILMIŞ GÖRÜNÜM */
          <div className="flex flex-col gap-6 min-w-0">
            {/* Hayvan seçici (birden fazla hayvan varsa gösterilir) */}
            {currentUserPetEntries.length > 1 && (
              <section aria-label="Dostunuzu seçin" className="min-w-0">
                <div
                  role="group"
                  aria-label="Kayıtlı dostlar"
                  className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] w-full sm:w-fit"
                >
                  {currentUserPetEntries.map((pet) => {
                    const isSelected = aktifHayvan.id === pet.id;
                    return (
                      <button
                        key={pet.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          if (aktifHayvan.id !== pet.id) {
                            hayvanSec(pet.id);
                            onAnnounce(`${pet.data.ad} seçildi.`);
                          }
                        }}
                        className={`min-h-[48px] flex-1 sm:flex-initial inline-flex items-center justify-center sm:justify-start gap-2.5 px-3 py-1.5 text-sm font-medium rounded-[4px] whitespace-nowrap transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#1E2D24] text-[#FAF8F5]"
                            : "text-[#55645B] hover:text-[#1E2D24] hover:bg-[#FAF8F5]/60"
                        }`}
                      >
                        <SafeImage
                          src={pet.data.foto.url}
                          alt={`${pet.data.ad}, ${pet.data.tur}, ${pet.data.irk}`}
                          slot={pet.data.foto.slot}
                          aspectRatio="1/1"
                          className="w-10 h-10 shrink-0 rounded-[4px]"
                          fallback={
                            <PetLineIllustration
                              species={pet.data.tur}
                              className="w-7 h-7 text-[#1E2D24]"
                            />
                          }
                        />
                        <span>
                          {pet.data.ad} • {pet.data.tur}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <div
              key={aktifHayvan.id}
              className="flex flex-col gap-6 animate-pet-switch"
            >
            {/* Aktif hayvan kartı */}
            <section
              aria-labelledby="active-pet-name"
              className="p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col gap-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                <SafeImage
                  key={aktifHayvan.id}
                  src={aktifHayvan.data.foto.url}
                  alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
                  slot={aktifHayvan.data.foto.slot}
                  aspectRatio="1/1"
                  className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-[6px]"
                  fallback={<PetLineIllustration species={aktifHayvan.data.tur} />}
                />

                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="active-pet-name"
                      className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2D24]"
                    >
                      {aktifHayvan.data.ad}
                    </h2>
                    <span className="px-2.5 py-1 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] text-xs font-medium text-[#1E2D24]">
                      {aktifHayvan.data.tur}
                    </span>
                  </div>

                  {aktifHayvan.data.takip && (
                    <p className="w-fit px-3 py-1 bg-[#EFECE6]/70 border border-[#E2DDD5] rounded-[4px] text-xs font-medium text-[#1E2D24]">
                      {aktifHayvan.data.takip}
                    </p>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-4 border-t border-[#E2DDD5]">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-[#3F4D44]">Yaş</dt>
                  <dd className="text-sm font-medium text-[#1E2D24] lining-nums tabular-nums">
                    {aktifHayvan.data.yas}
                  </dd>
                </div>

                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-[#3F4D44]">Cinsiyet</dt>
                  <dd className="text-sm font-medium text-[#1E2D24]">
                    {aktifHayvan.data.cinsiyet}
                  </dd>
                </div>

                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-[#3F4D44]">Irk</dt>
                  <dd className="text-sm font-medium text-[#1E2D24]">
                    {aktifHayvan.data.irk}
                  </dd>
                </div>

                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-[#3F4D44]">Kilo</dt>
                  <dd className="text-sm font-medium text-[#1E2D24] lining-nums tabular-nums">
                    {aktifHayvan.data.kilo}
                  </dd>
                </div>

                {aktifHayvan.data.cip && (
                  <div className="flex flex-col gap-0.5 col-span-2 sm:col-span-1">
                    <dt className="text-xs text-[#3F4D44]">Çip Numarası</dt>
                    <dd className="text-sm font-medium text-[#1E2D24] lining-nums tabular-nums break-all">
                      {aktifHayvan.data.cip}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {/* 4 sekmeli alan iskeleti */}
            <section
              aria-label="Hasta kayıt bölümleri"
              className="flex flex-col gap-4 min-w-0"
            >
              <div
                role="tablist"
                aria-label="Hasta paneli sekmeleri"
                className={
                  mobileAppMode
                    ? "grid grid-cols-2 gap-2 w-full"
                    : "grid grid-cols-2 lg:inline-flex items-stretch lg:items-center gap-1.5 w-full lg:w-fit p-1 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px]"
                }
              >
                {PANEL_TABS.map((tab, index) => {
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      id={`panel-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`panel-tabpanel-${tab.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => selectTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, index)}
                      className={
                        mobileAppMode
                          ? `min-h-[56px] w-full inline-flex items-center justify-start gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-[12px] border text-left leading-snug transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                                : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                            }`
                          : `min-h-[44px] w-full lg:w-auto inline-flex items-center justify-start gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-[4px] text-left leading-snug lg:whitespace-nowrap transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#1E2D24] text-[#FAF8F5]"
                                : "text-[#55645B] hover:text-[#1E2D24] hover:bg-[#FAF8F5]/60"
                            }`
                      }
                    >
                      <PanelTabIcon tabId={tab.id} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 1) YAKLAŞAN AŞILAR & TAKVİM */}
              <div
                id="panel-tabpanel-asilar"
                role="tabpanel"
                aria-labelledby="panel-tab-asilar"
                hidden={activeTab !== "asilar"}
                className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col gap-6 ${
                  activeTab === "asilar" ? "animate-tab-fade" : ""
                }`}
              >
                <div className="flex items-center gap-4 pb-4 border-b border-[#E2DDD5]">
                  <SafeImage
                    src={aktifHayvan.data.foto.url}
                    alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
                    slot={aktifHayvan.data.foto.slot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-10 h-10 shrink-0"
                    fallback={
                      <PetLineIllustration
                        species={aktifHayvan.data.tur}
                        className="w-6 h-6 text-[#1E2D24]"
                      />
                    }
                  />
                  <h3 className="font-display text-2xl font-semibold text-[#1E2D24]">
                    {aktifHayvan.data.ad} için yaklaşan aşılar
                  </h3>
                </div>

                {sortedVaccines.length === 0 ? (
                  <div className="flex flex-col items-start gap-4">
                    <p className="text-sm sm:text-base text-[#55645B]">
                      Planlanmış aşı görünmüyor.
                    </p>
                    <a
                      href="#/randevu"
                      className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] transition-colors"
                    >
                      Randevu Al
                    </a>
                  </div>
                ) : (
                  <ul
                    aria-label="Yaklaşan aşılar ve takvim"
                    className="divide-y divide-[#E2DDD5]"
                  >
                    {sortedVaccines.map((asi, index) => {
                      const isUpcoming = asi.durum === "Yaklaşıyor";
                      const prefillDate =
                        asi.tarih >= todayIso ? asi.tarih : todayIso;
                      const bookingHref = `#/randevu?hizmet=dahiliye&tarih=${encodeURIComponent(
                        prefillDate
                      )}&asi=${encodeURIComponent(asi.ad)}`;

                      return (
                        <li
                          key={`${asi.ad}-${asi.tarih}-${index}`}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                        >
                          <div className="flex flex-col gap-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <PanelTabIcon
                                tabId="asilar"
                                className="w-4 h-4 shrink-0 text-[#55645B]"
                              />
                              <span className="text-base font-semibold text-[#1E2D24]">
                                {asi.ad}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs rounded-[4px] border ${
                                  isUpcoming
                                    ? "bg-[#EFECE6] text-[#1E2D24] border-[#1E2D24]/40 font-semibold"
                                    : "bg-[#FAF8F5] text-[#3F4D44] border-[#E2DDD5] font-medium"
                                }`}
                              >
                                {isUpcoming && (
                                  <Calendar
                                    className="w-3.5 h-3.5 shrink-0 animate-badge-pulse"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{asi.durum}</span>
                              </span>
                            </div>
                            <span className="text-sm text-[#55645B] lining-nums tabular-nums pl-6.5">
                              {formatTurkishDateShort(asi.tarih)}
                            </span>
                          </div>

                          {isUpcoming && (
                            <a
                              href={bookingHref}
                              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] whitespace-nowrap shrink-0 transition-colors"
                            >
                              Aşı Randevusu Planla
                            </a>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* 2) MUAYENE & TEDAVİ GEÇMİŞİ */}
              <div
                id="panel-tabpanel-gecmis"
                role="tabpanel"
                aria-labelledby="panel-tab-gecmis"
                hidden={activeTab !== "gecmis"}
                className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col gap-6 ${
                  activeTab === "gecmis" ? "animate-tab-fade" : ""
                }`}
              >
                <div className="flex items-center gap-4 pb-4 border-b border-[#E2DDD5]">
                  <SafeImage
                    src={aktifHayvan.data.foto.url}
                    alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
                    slot={aktifHayvan.data.foto.slot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-10 h-10 shrink-0"
                    fallback={
                      <PetLineIllustration
                        species={aktifHayvan.data.tur}
                        className="w-6 h-6 text-[#1E2D24]"
                      />
                    }
                  />
                  <h3 className="font-display text-2xl font-semibold text-[#1E2D24]">
                    {aktifHayvan.data.ad} için muayene ve tedavi geçmişi
                  </h3>
                </div>

                {sortedHistory.length === 0 ? (
                  <p className="text-sm sm:text-base text-[#55645B]">
                    Henüz kayıtlı bir muayene bulunmuyor.
                  </p>
                ) : (
                  <ol
                    aria-label="Muayene ve tedavi geçmişi"
                    className="border-l border-[#E2DDD5] ml-2 pl-5 flex flex-col gap-6"
                  >
                    {sortedHistory.map((item, index) => (
                      <li
                        key={`${item.tarih}-${item.baslik}-${index}`}
                        className="relative flex flex-col gap-1"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-[2px] bg-[#1E2D24]"
                        />
                        <span className="text-xs font-medium text-[#3F4D44] lining-nums tabular-nums">
                          {formatTurkishDateShort(item.tarih)}
                        </span>
                        <h4 className="font-display text-xl sm:text-2xl font-semibold text-[#1E2D24] flex items-center gap-2">
                          <PanelTabIcon
                            tabId="gecmis"
                            className="w-4 h-4 shrink-0 text-[#55645B]"
                          />
                          <span>{item.baslik}</span>
                        </h4>
                        <p className="text-sm text-[#55645B] leading-relaxed">
                          {item.not}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {/* 3) GEÇMİŞ TAHLİLLER */}
              <div
                id="panel-tabpanel-tahliller"
                role="tabpanel"
                aria-labelledby="panel-tab-tahliller"
                hidden={activeTab !== "tahliller"}
                className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col gap-6 ${
                  activeTab === "tahliller" ? "animate-tab-fade" : ""
                }`}
              >
                <div className="flex items-center gap-4 pb-4 border-b border-[#E2DDD5]">
                  <SafeImage
                    src={aktifHayvan.data.foto.url}
                    alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
                    slot={aktifHayvan.data.foto.slot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-10 h-10 shrink-0"
                    fallback={
                      <PetLineIllustration
                        species={aktifHayvan.data.tur}
                        className="w-6 h-6 text-[#1E2D24]"
                      />
                    }
                  />
                  <h3 className="font-display text-2xl font-semibold text-[#1E2D24]">
                    {aktifHayvan.data.ad} için geçmiş tahliller
                  </h3>
                </div>

                {showLabEmptyState ? (
                  <div className="py-4 flex flex-col items-center text-center gap-4 bg-[#FAF8F5]">
                    <SleepingCatIllustration />
                    <div className="flex flex-col gap-1.5 max-w-md">
                      <p className="font-display text-2xl font-semibold text-[#1E2D24]">
                        Henüz kayıtlı bir tahlil sonucu bulunmuyor.
                      </p>
                      <p className="text-sm text-[#55645B]">
                        Tahlil için randevu alabilirsiniz.
                      </p>
                    </div>
                    <a
                      href="#/randevu?hizmet=lab"
                      className="min-h-[48px] inline-flex items-center justify-center px-6 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] whitespace-nowrap transition-colors"
                    >
                      Tahlil İçin Randevu Al
                    </a>
                  </div>
                ) : (
                  <ul
                    aria-label="Geçmiş tahlil sonuçları"
                    className="divide-y divide-[#E2DDD5]"
                  >
                    {sortedLabs.map((tahlil, index) => (
                      <li
                        key={`${tahlil.tarih}-${tahlil.ad}-${index}`}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="text-base font-semibold text-[#1E2D24] flex items-center gap-2">
                            <PanelTabIcon
                              tabId="tahliller"
                              className="w-4 h-4 shrink-0 text-[#55645B]"
                            />
                            <span>{tahlil.ad}</span>
                          </span>
                          <span className="text-xs text-[#3F4D44] lining-nums tabular-nums pl-6">
                            {formatTurkishDateShort(tahlil.tarih)}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-[#1E2D24]">
                          {tahlil.sonuc}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* 4) RANDEVULARIM */}
              <div
                id="panel-tabpanel-randevular"
                role="tabpanel"
                aria-labelledby="panel-tab-randevular"
                hidden={activeTab !== "randevular"}
                className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] flex flex-col gap-6 ${
                  activeTab === "randevular" ? "animate-tab-fade" : ""
                }`}
              >
                <div className="flex items-center gap-4 pb-4 border-b border-[#E2DDD5]">
                  <SafeImage
                    src={aktifHayvan.data.foto.url}
                    alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
                    slot={aktifHayvan.data.foto.slot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-10 h-10 shrink-0"
                    fallback={
                      <PetLineIllustration
                        species={aktifHayvan.data.tur}
                        className="w-6 h-6 text-[#1E2D24]"
                      />
                    }
                  />
                  <h3 className="font-display text-2xl font-semibold text-[#1E2D24]">
                    {aktifHayvan.data.ad} için randevular
                  </h3>
                </div>

                {activePetAppointments.length === 0 &&
                otherPetAppointments.length === 0 ? (
                  <div className="flex flex-col items-start gap-4">
                    <p className="text-sm sm:text-base text-[#55645B]">
                      Henüz randevunuz yok.
                    </p>
                    <a
                      href="#/randevu"
                      className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] transition-colors"
                    >
                      Randevu Al
                    </a>
                  </div>
                ) : (
                  <>
                    {activePetAppointments.length === 0 ? (
                      <div className="flex flex-col items-start gap-3">
                        <p className="text-sm text-[#55645B]">
                          Bu dostunuz için henüz randevunuz yok.
                        </p>
                        <a
                          href="#/randevu"
                          className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] transition-colors"
                        >
                          Randevu Al
                        </a>
                      </div>
                    ) : (
                      <ul
                        aria-label="Aktif dostunuzun randevuları"
                        className="divide-y divide-[#E2DDD5]"
                      >
                        {activePetAppointments.map((randevu) => {
                          const isNewlyConfirmed =
                            Boolean(randevu.referansKodu) &&
                            randevu.referansKodu === sonOnaylananReferansKodu;

                          return (
                            <li
                              key={randevu.key}
                              className={`py-4 first:pt-0 last:pb-0 flex flex-col gap-1.5 ${
                                isNewlyConfirmed
                                  ? "animate-appointment-highlight px-3 -mx-3 rounded-[4px]"
                                  : ""
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-base font-semibold text-[#1E2D24] flex items-center gap-2">
                                  <PanelTabIcon
                                    tabId="randevular"
                                    className="w-4 h-4 shrink-0 text-[#55645B]"
                                  />
                                  <span>{randevu.hizmet}</span>
                                </span>
                                {randevu.referansKodu && (
                                  <span className="px-2.5 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] text-xs font-semibold text-[#1E2D24] lining-nums">
                                    {randevu.referansKodu}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#55645B] lining-nums tabular-nums pl-6">
                                <span>{formatTurkishDateWithWeekday(randevu.tarih)}</span>
                                <span>{randevu.saat}</span>
                                <span>{randevu.hekim}</span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {otherPetAppointments.length > 0 && (
                      <div className="pt-6 border-t border-[#E2DDD5] flex flex-col gap-4">
                        <h4 className="font-display text-2xl font-semibold text-[#1E2D24]">
                          Getirdiğim diğer dostlar
                        </h4>
                        <ul
                          aria-label="Getirdiğim diğer dostlar randevuları"
                          className="divide-y divide-[#E2DDD5]"
                        >
                          {otherPetAppointments.map((randevu) => {
                            const isNewlyConfirmed =
                              randevu.referansKodu === sonOnaylananReferansKodu;

                            return (
                              <li
                                key={randevu.referansKodu}
                                className={`py-4 first:pt-0 last:pb-0 flex flex-col gap-1.5 ${
                                  isNewlyConfirmed
                                    ? "animate-appointment-highlight px-3 -mx-3 rounded-[4px]"
                                    : ""
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <PanelTabIcon
                                      tabId="randevular"
                                      className="w-4 h-4 shrink-0 text-[#55645B]"
                                    />
                                    <span className="text-base font-semibold text-[#1E2D24]">
                                      {randevu.dostAdi} ({randevu.tur})
                                    </span>
                                    {randevu.etiket && (
                                      <span className="px-2.5 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] text-xs font-medium text-[#1E2D24]">
                                        {randevu.etiket}
                                      </span>
                                    )}
                                  </div>
                                  <span className="px-2.5 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[4px] text-xs font-semibold text-[#1E2D24] lining-nums">
                                    {randevu.referansKodu}
                                  </span>
                                </div>
                                <p className="text-sm font-medium text-[#1E2D24] pl-6">
                                  {randevu.hizmet}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#55645B] lining-nums tabular-nums pl-6">
                                  <span>{formatTurkishDateWithWeekday(randevu.tarih)}</span>
                                  <span>{randevu.saat}</span>
                                  <span>{randevu.hekim}</span>
                                </div>
                                {randevu.durumNotu && (
                                  <p className="text-xs text-[#3F4D44] pl-6">
                                    Not: {randevu.durumNotu}
                                  </p>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
