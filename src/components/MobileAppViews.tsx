import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Eye,
  EyeOff,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { useAccessibility } from "../context/AccessibilityContext";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";
import { UniversalAccessibilityIcon } from "./AccessibilityDrawer";
import { AccessibleModal } from "./AccessibilityPrimitives";
import { ForgotPasswordModal } from "./ForgotPasswordModal";
import { LEGAL_ITEMS, LegalKey, LegalModalBody } from "./LegalStatementContent";
import { MaisonLogo } from "./MaisonLogo";
import { SafeImage } from "./SafeImage";
import { SocialIconLinks } from "./SocialIconLinks";
import {
  formatTurkishDateShort,
  formatTurkishDateWithWeekday,
  getIstanbulClock,
} from "../utils/bookingTime";

type PanelTabId = "asilar" | "gecmis" | "tahliller" | "randevular";

const PANEL_TABS: Array<{ id: PanelTabId; label: string }> = [
  { id: "asilar", label: "Yaklaşan Aşılar & Takvim" },
  { id: "gecmis", label: "Muayene & Tedavi Geçmişi" },
  { id: "tahliller", label: "Geçmiş Tahliller" },
  { id: "randevular", label: "Randevularım" },
];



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

const SleepingCatIllustration: React.FC = () => (
  <svg
    viewBox="0 0 132 84"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-32 h-20 text-[#1E2D24]"
    aria-hidden="true"
  >
    <g className="animate-cat-breathe">
      <path
        d="M22 62C14 62 11 54 15 47C19 40 28 38 35 41L36 28L45 34C48 33 52 33 55 34L64 28L65 41C74 42 84 47 86 55C88 61 84 64 78 64H30C25 64 23 62 22 62Z"
        stroke="#1E2D24"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 59C94 59 102 54 102 47C102 42 97 40 93 43"
        stroke="#1E2D24"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42 45C43.5 46.8 46.5 46.8 48 45M53 45C54.5 46.8 57.5 46.8 59 45"
        stroke="#1E2D24"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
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

/* -------------------------------------------------------------------------- */
/* 1) KARŞILAMA / GİRİŞ EKRANI                                                */
/* -------------------------------------------------------------------------- */

interface MobileAppWelcomeScreenProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAnnounce: (message: string) => void;
  onLoginSuccess: () => void;
  onContinueAsGuest: () => void;
}

export const MobileAppWelcomeScreen: React.FC<MobileAppWelcomeScreenProps> = ({
  headingRef,
  onAnnounce,
  onLoginSuccess,
  onContinueAsGuest,
}) => {
  const { girisYap, bildirimGoster } = useAppState();

  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState<boolean>(false);

  const isLockedOut = lockoutSeconds > 0;
  const usernameInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const loginTimerRef = useRef<number | null>(null);
  const wasLockedOutRef = useRef<boolean>(false);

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
          onAnnounce(
            "Çok fazla hatalı deneme. 30 saniye sonra tekrar deneyin."
          );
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
      bildirimGoster(`${matchedUser.ad} olarak giriş yapıldı.`);
      onAnnounce(`${matchedUser.ad} olarak giriş yapıldı.`);
      onLoginSuccess();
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

  return (
    <div className="min-h-screen w-full max-w-[600px] mx-auto flex flex-col bg-[#FAF8F5] text-[#1E2D24] sm:border-x sm:border-[#E2DDD5]">
      {/* Tam genişlik, 56 px acil çubuk */}
      <a
        href={`tel:${MAISON.klinik.telefon}`}
        className="min-h-[56px] w-full px-4 py-3 bg-[#A8481F] hover:bg-[#943E1A] text-white flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors shrink-0"
      >
        <Phone className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>7/24 Acil Hat: Hemen Ara</span>
      </a>

      <div className="w-full max-w-[600px] mx-auto px-4 pt-6 pb-8 flex flex-col gap-6">
        {/* Logo sembolü, MAISON PET ve slogan */}
        <header className="flex flex-col items-center text-center gap-2">
          <MaisonLogo iconSize={52} iconOnly />
          <h1
            id="app-welcome-heading"
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-2xl font-semibold tracking-[0.14em] text-[#1E2D24] outline-none"
          >
            MAISON PET
          </h1>
          <p className="font-display text-lg text-[#55645B] leading-snug">
            {MAISON.klinik.slogan}
          </p>
        </header>

        {/* Giriş formu */}
        <section
          aria-label="Hasta Paneli Girişi"
          className="p-6 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] flex flex-col gap-4"
        >
          <form
            onSubmit={handleLoginSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="app-login-username"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Kullanıcı adı
              </label>
              <input
                id="app-login-username"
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
                aria-describedby={
                  loginError ? "app-login-error" : undefined
                }
                className="min-h-[44px] w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[12px] text-sm text-[#1E2D24] disabled:opacity-60"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="app-login-password"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Şifre
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id="app-login-password"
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
                    const digitsOnly = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 8);
                    setPassword(digitsOnly);
                    if (loginError) setLoginError(null);
                  }}
                  aria-invalid={Boolean(loginError)}
                  aria-describedby={
                    [
                      "app-login-password-hint",
                      loginError ? "app-login-error" : "",
                      isLockedOut ? "app-login-lockout" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")
                  }
                  className="min-h-[44px] flex-1 min-w-0 px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[12px] text-sm text-[#1E2D24] disabled:opacity-60"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  disabled={isLoggingIn}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 bg-[#EFECE6]/70 hover:bg-[#EFECE6] border border-[#E2DDD5] rounded-[12px] text-xs font-medium text-[#1E2D24] whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60"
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
                <p
                  id="app-login-password-hint"
                  className="text-xs text-[#3F4D44]"
                >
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
                id="app-login-error"
                role="alert"
                className="text-xs font-medium text-[#A33A22]"
              >
                {loginError}
              </p>
            )}

            {isLockedOut && (
              <p
                id="app-login-lockout"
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
              className="mt-1 min-h-[56px] w-full px-6 py-3.5 bg-[#1E2D24] hover:bg-[#2B3E32] disabled:opacity-60 disabled:cursor-not-allowed text-[#FAF8F5] text-sm font-semibold rounded-[12px] transition-colors cursor-pointer"
            >
              Giriş Yap
            </button>
          </form>

          <ForgotPasswordModal
            isOpen={forgotPasswordOpen}
            onClose={handleCloseForgotPassword}
            titleId="app-forgot-password-title"
            mobileAppMode
          />
        </section>

        {/* İkincil büyük çerçeveli düğme */}
        <button
          type="button"
          onClick={onContinueAsGuest}
          className="min-h-[56px] w-full px-5 py-3.5 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-semibold rounded-[12px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Giriş yapmadan devam et</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {/* Hasta Paneli'nde neler var? */}
        <section
          aria-labelledby="app-panel-preview-heading"
          className="p-6 bg-[#EFECE6]/55 border border-[#E2DDD5] rounded-[16px] flex flex-col gap-2"
        >
          <h2
            id="app-panel-preview-heading"
            className="font-display text-xl font-semibold text-[#1E2D24]"
          >
            Hasta Paneli&apos;nde neler var?
          </h2>
          <ul className="list-disc pl-5 flex flex-col gap-1.5 text-sm text-[#1E2D24] leading-relaxed">
            <li>Aşı takvimi ve yaklaşan aşılar</li>
            <li>Muayene ve tahlil geçmişi</li>
            <li>Randevularınız ve tek dokunuşla yeni randevu</li>
          </ul>
          <p className="pt-1 text-xs font-medium text-[#3F4D44]">
            Giriş yapmadan da randevu alabilirsiniz.
          </p>
        </section>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3) ANA SAYFA — GİRİŞ YAPMIŞ KULLANICI                                      */
/* -------------------------------------------------------------------------- */

interface MobileAppAuthenticatedHomeProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAnnounce: (message: string) => void;
}

export const MobileAppAuthenticatedHome: React.FC<
  MobileAppAuthenticatedHomeProps
> = ({ headingRef, onAnnounce }) => {
  const {
    aktifKullanici,
    aktifHayvan,
    randevular,
    sonOnaylananReferansKodu,
    sonOnaylananVurguyuTemizle,
    tahlilBosDurumGoster,
    hayvanSec,
  } = useAppState();
  const todayIso = getIstanbulClock().todayIso;
  const [activeTab, setActiveTab] = useState<PanelTabId>(() =>
    sonOnaylananReferansKodu ? "randevular" : "asilar"
  );
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (sonOnaylananReferansKodu) {
      setActiveTab("randevular");
    }
  }, [sonOnaylananReferansKodu]);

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

  if (!aktifKullanici || !aktifHayvan) {
    return null;
  }

  const nearestUpcomingVaccine =
    sortedVaccines.find((asi) => asi.durum === "Yaklaşıyor") ?? null;

  const nearestAppointment =
    activePetAppointments.find((r) => r.tarih >= todayIso) ??
    activePetAppointments[0] ??
    null;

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

  return (
    <div className="w-full max-w-[600px] mx-auto px-4 py-4 flex flex-col gap-6">
      {/* 1) Karşılama */}
      <h1
        id="app-home-heading"
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-2xl leading-snug font-semibold text-[#1E2D24] outline-none"
      >
        Merhaba, {aktifKullanici.ad.split(" ")[0]}
      </h1>

      {/* 2) Birleşik dost seçici ve kompakt hayvan kartı (yalın ortak bölge) */}
      <section
        aria-labelledby="app-active-pet-name"
        className="p-4 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] flex flex-col gap-4"
      >
        {currentUserPetEntries.length > 1 && (
          <div
            role="group"
            aria-label="Kayıtlı dostlar"
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFECE6] border border-[#E2DDD5] rounded-[12px] w-full"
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
                  className={`min-h-[44px] inline-flex items-center justify-start gap-2 px-2.5 py-1.5 text-sm font-medium rounded-[10px] transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#1E2D24] text-[#FAF8F5]"
                      : "text-[#3F4D44] hover:text-[#1E2D24] hover:bg-[#FAF8F5]/70"
                  }`}
                >
                  <SafeImage
                    src={pet.data.foto.url}
                    alt=""
                    slot={pet.data.foto.slot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-7 h-7 shrink-0"
                    fallback={
                      <PetLineIllustration
                        species={pet.data.tur}
                        className="w-5 h-5 text-[#1E2D24]"
                      />
                    }
                  />
                  <span className="flex flex-col items-start text-left leading-tight min-w-0">
                    <span className="break-words">{pet.data.ad}</span>
                    {" "}
                    <span
                      className={`text-xs font-normal ${
                        isSelected ? "text-[#FAF8F5]/80" : "text-[#55645B]"
                      }`}
                    >
                      {pet.data.tur}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div
          key={aktifHayvan.id}
          className="flex flex-col gap-4 animate-pet-switch"
        >
          <div className="flex items-center gap-4">
            <SafeImage
              src={aktifHayvan.data.foto.url}
              alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
              slot={aktifHayvan.data.foto.slot}
              aspectRatio="1/1"
              className="w-20 h-20 shrink-0 rounded-[12px]"
              fallback={<PetLineIllustration species={aktifHayvan.data.tur} />}
            />

            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="app-active-pet-name"
                  className="font-display text-2xl font-semibold text-[#1E2D24] leading-tight"
                >
                  {aktifHayvan.data.ad}
                </h2>
                <span className="px-2 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[8px] text-xs font-medium text-[#1E2D24]">
                  {aktifHayvan.data.tur}
                </span>
              </div>

              {aktifHayvan.data.takip && (
                <p className="w-fit px-2.5 py-0.5 bg-[#EFECE6]/70 border border-[#E2DDD5] rounded-[8px] text-xs font-medium text-[#1E2D24]">
                  {aktifHayvan.data.takip}
                </p>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-[#E2DDD5]">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-[#3F4D44]">Yaş</dt>
              <dd className="text-sm font-medium text-[#1E2D24] lining-nums tabular-nums">
                {aktifHayvan.data.yas}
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
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs text-[#3F4D44]">Çip Numarası</dt>
                <dd className="text-sm font-medium text-[#1E2D24] lining-nums tabular-nums break-all">
                  {aktifHayvan.data.cip}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      <div
        key={`panel-${aktifHayvan.id}`}
        className="flex flex-col gap-4 animate-pet-switch"
      >
        {/* 3) Sıradaki Hatırlatma kartı */}
        {nearestUpcomingVaccine ? (
          <section
            aria-labelledby="app-next-reminder-heading"
            className="p-4 bg-[#EFECE6]/75 border border-[#E2DDD5] rounded-[16px] flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[12px] bg-[#FAF8F5] border border-[#E2DDD5] flex items-center justify-center shrink-0 text-[#1E2D24]">
                <PanelTabIcon tabId="asilar" className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h2
                  id="app-next-reminder-heading"
                  className="text-xs font-semibold tracking-wide text-[#3F4D44]"
                >
                  Sıradaki Hatırlatma
                </h2>
                <p className="text-base font-semibold text-[#1E2D24] leading-snug lining-nums">
                  {aktifHayvan.data.ad} için{" "}
                  {nearestUpcomingVaccine.ad.replace(/\s*\(yıllık\)$/i, "")},{" "}
                  {formatTurkishDateShort(nearestUpcomingVaccine.tarih)}
                </p>
              </div>
            </div>
            <a
              href={`#/randevu?hizmet=dahiliye&tarih=${encodeURIComponent(
                nearestUpcomingVaccine.tarih >= todayIso
                  ? nearestUpcomingVaccine.tarih
                  : todayIso
              )}&asi=${encodeURIComponent(
                nearestUpcomingVaccine.ad
              )}&hayvan=${encodeURIComponent(aktifHayvan.id)}`}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] transition-colors"
            >
              <span>Aşı Randevusu Planla</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </section>
        ) : nearestAppointment ? (
          <section
            aria-labelledby="app-next-reminder-heading"
            className="p-4 bg-[#EFECE6]/75 border border-[#E2DDD5] rounded-[16px] flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[12px] bg-[#FAF8F5] border border-[#E2DDD5] flex items-center justify-center shrink-0 text-[#1E2D24]">
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h2
                  id="app-next-reminder-heading"
                  className="text-xs font-semibold tracking-wide text-[#3F4D44]"
                >
                  Sıradaki Hatırlatma
                </h2>
                <p className="text-base font-semibold text-[#1E2D24] leading-snug lining-nums tabular-nums">
                  {aktifHayvan.data.ad} için {nearestAppointment.hizmet},{" "}
                  {formatTurkishDateWithWeekday(nearestAppointment.tarih)},{" "}
                  {nearestAppointment.saat}
                </p>
                <p className="text-xs text-[#3F4D44]">
                  Hekim: {nearestAppointment.hekim}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => selectTab("randevular")}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium rounded-[12px] transition-colors cursor-pointer"
            >
              <span>Randevularımı Gör</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </section>
        ) : null}

        {/* 4) Kompakt 2x2 Panel sekmeleri ve içerik (büyüklük hiyerarşisi içerikte) */}
        <section
          aria-label="Hasta kayıt bölümleri"
          className="flex flex-col gap-3 min-w-0"
        >
          <div
            role="tablist"
            aria-label="Hasta paneli sekmeleri"
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFECE6] border border-[#E2DDD5] rounded-[14px] w-full"
          >
            {PANEL_TABS.map((tab, index) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`app-panel-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`app-panel-tabpanel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`min-h-[44px] w-full inline-flex items-center justify-start gap-2 px-2.5 py-2 text-xs font-semibold rounded-[10px] text-left leading-tight transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#1E2D24] text-[#FAF8F5]"
                      : "text-[#3F4D44] hover:text-[#1E2D24] hover:bg-[#FAF8F5]/70"
                  }`}
                >
                  <PanelTabIcon tabId={tab.id} className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* YAKLAŞAN AŞILAR & TAKVİM */}
          <div
            id="app-panel-tabpanel-asilar"
            role="tabpanel"
            aria-labelledby="app-panel-tab-asilar"
            hidden={activeTab !== "asilar"}
            className={`p-4 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] flex flex-col gap-4 ${
              activeTab === "asilar" ? "animate-tab-fade" : ""
            }`}
          >
            <h3 className="sr-only">
              {aktifHayvan.data.ad} için yaklaşan aşılar
            </h3>

            {sortedVaccines.length === 0 ? (
              <div className="flex flex-col items-start gap-4">
                <p className="text-sm text-[#55645B]">
                  Planlanmış aşı görünmüyor.
                </p>
                <a
                  href="#/randevu"
                  className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] transition-colors"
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
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <PanelTabIcon
                            tabId="asilar"
                            className="w-4 h-4 shrink-0 text-[#55645B]"
                          />
                          <span className="text-sm font-semibold text-[#1E2D24]">
                            {asi.ad}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs rounded-[8px] border ${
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
                        <span className="text-xs text-[#3F4D44] lining-nums tabular-nums pl-6">
                          {formatTurkishDateShort(asi.tarih)}
                        </span>
                      </div>

                      {isUpcoming && (
                        <a
                          href={bookingHref}
                          className="min-h-[44px] w-full inline-flex items-center justify-center px-4 py-2 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] whitespace-nowrap transition-colors"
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

          {/* MUAYENE & TEDAVİ GEÇMİŞİ */}
          <div
            id="app-panel-tabpanel-gecmis"
            role="tabpanel"
            aria-labelledby="app-panel-tab-gecmis"
            hidden={activeTab !== "gecmis"}
            className={`p-4 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] flex flex-col gap-4 ${
              activeTab === "gecmis" ? "animate-tab-fade" : ""
            }`}
          >
            <h3 className="sr-only">
              {aktifHayvan.data.ad} için muayene ve tedavi geçmişi
            </h3>

            {sortedHistory.length === 0 ? (
              <p className="text-sm text-[#3F4D44]">
                Henüz kayıtlı bir muayene bulunmuyor.
              </p>
            ) : (
              <ol
                aria-label="Muayene ve tedavi geçmişi"
                className="border-l border-[#E2DDD5] ml-2 pl-5 flex flex-col gap-4"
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
                    <h4 className="font-display text-lg font-semibold text-[#1E2D24] flex items-center gap-2">
                      <PanelTabIcon
                        tabId="gecmis"
                        className="w-4 h-4 shrink-0 text-[#3F4D44]"
                      />
                      <span>{item.baslik}</span>
                    </h4>
                    <p className="text-sm text-[#3F4D44] leading-relaxed">
                      {item.not}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* GEÇMİŞ TAHLİLLER */}
          <div
            id="app-panel-tabpanel-tahliller"
            role="tabpanel"
            aria-labelledby="app-panel-tab-tahliller"
            hidden={activeTab !== "tahliller"}
            className={`p-4 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] flex flex-col gap-4 ${
              activeTab === "tahliller" ? "animate-tab-fade" : ""
            }`}
          >
            <h3 className="sr-only">
              {aktifHayvan.data.ad} için geçmiş tahliller
            </h3>

            {showLabEmptyState ? (
              <div className="py-4 flex flex-col items-center text-center gap-4 bg-[#FAF8F5]">
                <SleepingCatIllustration />
                <div className="flex flex-col gap-1.5 max-w-md">
                  <p className="font-display text-xl font-semibold text-[#1E2D24]">
                    Henüz kayıtlı bir tahlil sonucu bulunmuyor.
                  </p>
                  <p className="text-sm text-[#3F4D44]">
                    Tahlil için randevu alabilirsiniz.
                  </p>
                </div>
                <a
                  href="#/randevu?hizmet=lab"
                  className="min-h-[48px] inline-flex items-center justify-center px-6 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] whitespace-nowrap transition-colors"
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
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col gap-1"
                  >
                    <span className="text-sm font-semibold text-[#1E2D24] flex items-center gap-2">
                      <PanelTabIcon
                        tabId="tahliller"
                        className="w-4 h-4 shrink-0 text-[#3F4D44]"
                      />
                      <span>{tahlil.ad}</span>
                    </span>
                    <span className="text-xs text-[#3F4D44] lining-nums tabular-nums pl-6">
                      {formatTurkishDateShort(tahlil.tarih)}
                    </span>
                    <span className="text-sm font-medium text-[#1E2D24] pl-6">
                      {tahlil.sonuc}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* RANDEVULARIM */}
          <div
            id="app-panel-tabpanel-randevular"
            role="tabpanel"
            aria-labelledby="app-panel-tab-randevular"
            hidden={activeTab !== "randevular"}
            className={`p-4 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] flex flex-col gap-4 ${
              activeTab === "randevular" ? "animate-tab-fade" : ""
            }`}
          >
            <h3 className="sr-only">
              {aktifHayvan.data.ad} için randevular
            </h3>

            {activePetAppointments.length === 0 &&
            otherPetAppointments.length === 0 ? (
              <div className="flex flex-col items-start gap-4">
                <p className="text-sm text-[#55645B]">Henüz randevunuz yok.</p>
                <a
                  href="#/randevu"
                  className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] transition-colors"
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
                      className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] transition-colors"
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
                          className={`py-3.5 first:pt-0 last:pb-0 flex flex-col gap-1.5 ${
                            isNewlyConfirmed
                              ? "animate-appointment-highlight px-3 -mx-3 rounded-[12px]"
                              : ""
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#1E2D24] flex items-center gap-2">
                              <PanelTabIcon
                                tabId="randevular"
                                className="w-4 h-4 shrink-0 text-[#55645B]"
                              />
                              <span>{randevu.hizmet}</span>
                            </span>
                            {randevu.referansKodu && (
                              <span className="px-2 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[8px] text-xs font-semibold text-[#1E2D24] lining-nums">
                                {randevu.referansKodu}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#3F4D44] lining-nums tabular-nums pl-6">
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
                  <div className="pt-4 border-t border-[#E2DDD5] flex flex-col gap-3">
                    <h4 className="font-display text-lg font-semibold text-[#1E2D24]">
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
                            className={`py-3.5 first:pt-0 last:pb-0 flex flex-col gap-1.5 ${
                              isNewlyConfirmed
                                ? "animate-appointment-highlight px-3 -mx-3 rounded-[12px]"
                                : ""
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <PanelTabIcon
                                  tabId="randevular"
                                  className="w-4 h-4 shrink-0 text-[#3F4D44]"
                                />
                                <span className="text-sm font-semibold text-[#1E2D24]">
                                  {randevu.dostAdi} ({randevu.tur})
                                </span>
                                {randevu.etiket && (
                                  <span className="px-2 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[8px] text-xs font-medium text-[#1E2D24]">
                                    {randevu.etiket}
                                  </span>
                                )}
                              </div>
                              <span className="px-2 py-0.5 bg-[#EFECE6] border border-[#E2DDD5] rounded-[8px] text-xs font-semibold text-[#1E2D24] lining-nums">
                                {randevu.referansKodu}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-[#1E2D24] pl-6">
                              {randevu.hizmet}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#3F4D44] lining-nums tabular-nums pl-6">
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
  );
};

/* -------------------------------------------------------------------------- */
/* 4) ANA SAYFA — MİSAFİR                                                     */
/* -------------------------------------------------------------------------- */

interface MobileAppGuestHomeProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRequestLogin: () => void;
}

export const MobileAppGuestHome: React.FC<MobileAppGuestHomeProps> = ({
  headingRef,
  onRequestLogin,
}) => {
  const teamEntryDoctors = MAISON.hekimler.slice(0, 3);

  return (
    <div className="w-full max-w-[600px] mx-auto px-4 py-4 flex flex-col gap-6">
      <section aria-labelledby="app-home-heading" className="flex flex-col gap-4">
        <h1
          id="app-home-heading"
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-2xl leading-snug font-semibold text-[#1E2D24] outline-none"
        >
          Maison Pet&apos;e hoş geldiniz
        </h1>

        <button
          type="button"
          onClick={onRequestLogin}
          className="min-h-[52px] w-full px-5 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-semibold rounded-[12px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Giriş Yap</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </section>

      {/* 2 sütunlu simetrik kart ızgarası */}
      <section aria-label="Klinik bölümleri">
        <div className="grid grid-cols-2 gap-4">
          {/* Ekibimiz & Donanım */}
          <a
            href="#/ekip"
            className="min-h-[128px] p-4 bg-[#FAF8F5] hover:bg-[#EFECE6]/70 border border-[#E2DDD5] hover:border-[#1E2D24]/40 rounded-[20px] flex flex-col items-center justify-center gap-3 text-center transition-colors"
          >
            <div className="w-16 h-16 rounded-full bg-[#EFECE6] border border-[#E2DDD5] flex items-center justify-center shrink-0">
              <div className="flex items-center -space-x-2.5">
                {teamEntryDoctors.map((hekim) => (
                  <SafeImage
                    key={hekim.id}
                    src={hekim.gorselUrl}
                    alt={hekim.gorselAlt}
                    slot={hekim.gorselSlot}
                    aspectRatio="1/1"
                    roundedClassName="rounded-full"
                    className="w-7 h-7 shrink-0 ring-1 ring-[#FAF8F5]"
                    fallback={<MiniPersonFallback />}
                  />
                ))}
              </div>
            </div>
            <span className="text-base font-semibold text-[#1E2D24] leading-snug">
              Ekibimiz &amp; Donanım
            </span>
          </a>

          {/* Yorumlar */}
          <a
            href="#/yorumlar"
            className="min-h-[128px] p-4 bg-[#FAF8F5] hover:bg-[#EFECE6]/70 border border-[#E2DDD5] hover:border-[#1E2D24]/40 rounded-[20px] flex flex-col items-center justify-center gap-3 text-center transition-colors"
          >
            <div className="w-16 h-16 rounded-full bg-[#EFECE6] border border-[#E2DDD5] flex flex-col items-center justify-center shrink-0 text-[#1E2D24]">
              <span className="font-display text-2xl font-semibold leading-none tabular-nums">
                {MAISON.klinik.puan.toFixed(1)}
              </span>
              <Star
                className="w-3.5 h-3.5 mt-0.5 fill-[#1E2D24] text-[#1E2D24]"
                aria-hidden="true"
              />
            </div>
            {" "}
            <span className="text-base font-semibold text-[#1E2D24] leading-snug">
              Hasta Yorumları
            </span>
          </a>

          {/* İletişim & Konum — alt satırı tam simetriyle doldurur */}
          <a
            href="#/iletisim"
            className="col-span-2 min-h-[104px] px-5 py-4 bg-[#FAF8F5] hover:bg-[#EFECE6]/70 border border-[#E2DDD5] hover:border-[#1E2D24]/40 rounded-[20px] flex items-center justify-center gap-4 text-left transition-colors"
          >
            <div className="w-16 h-16 rounded-full bg-[#EFECE6] border border-[#E2DDD5] flex items-center justify-center shrink-0 text-[#1E2D24]">
              <MapPin className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-base font-semibold text-[#1E2D24] leading-snug">
                İletişim &amp; Konum
              </span>
              {" "}
              <span className="text-xs text-[#3F4D44] leading-snug">
                Foça klinik adresi, çalışma saatleri ve harita
              </span>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5) DAHA FAZLA (#/daha)                                                     */
/* -------------------------------------------------------------------------- */

interface MobileAppMorePageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRequestLogin: () => void;
}

export const MobileAppMorePage: React.FC<MobileAppMorePageProps> = ({
  headingRef,
  onRequestLogin,
}) => {
  const { openDrawer } = useAccessibility();
  const { aktifKullanici, aktifHayvan } = useAppState();
  const [activeLegalModal, setActiveLegalModal] = useState<LegalKey | null>(
    null
  );

  const activeModalData = activeLegalModal
    ? LEGAL_ITEMS[activeLegalModal]
    : null;

  return (
    <div className="w-full max-w-[600px] mx-auto px-4 py-4 flex flex-col gap-6">
      <h1
        id="app-more-heading"
        ref={headingRef}
        tabIndex={-1}
        className="sr-only"
      >
        Daha Fazla
      </h1>

      {/* Giriş yapılmışsa üstte kullanıcı adı ve fotoğraflı satır; misafirde Giriş Yap satırı */}
      {aktifKullanici && aktifHayvan ? (
        <div className="p-4 bg-[#EFECE6]/60 border border-[#E2DDD5] rounded-[16px] flex items-center gap-3.5">
          <SafeImage
            src={aktifHayvan.data.foto.url}
            alt={`${aktifHayvan.data.ad}, ${aktifHayvan.data.tur}, ${aktifHayvan.data.irk}`}
            slot={aktifHayvan.data.foto.slot}
            aspectRatio="1/1"
            roundedClassName="rounded-full"
            className="w-12 h-12 shrink-0"
            fallback={
              <PetLineIllustration
                species={aktifHayvan.data.tur}
                className="w-7 h-7 text-[#1E2D24]"
              />
            }
          />
          <div className="flex flex-col min-w-0">
            <span className="text-base font-semibold text-[#1E2D24] truncate">
              {aktifKullanici.ad}
            </span>
            <span className="text-xs text-[#3F4D44] truncate">
              {aktifHayvan.data.ad} • {aktifHayvan.data.tur}
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] overflow-hidden">
          <button
            type="button"
            onClick={onRequestLogin}
            className="min-h-[56px] w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-base font-semibold text-[#1E2D24] hover:bg-[#EFECE6]/70 transition-colors cursor-pointer"
          >
            <span>Giriş Yap</span>
            <ChevronRight
              className="w-5 h-5 text-[#3F4D44] shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>
      )}

      {/* Erişilebilirlik menüsü girişi */}
      <div className="bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] overflow-hidden">
        <button
          type="button"
          onClick={(e) => openDrawer(e.currentTarget)}
          aria-haspopup="dialog"
          aria-controls="a11y-settings-drawer"
          className="min-h-[56px] w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#1E2D24] hover:bg-[#EFECE6]/70 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <UniversalAccessibilityIcon className="w-5 h-5 shrink-0 text-[#1E2D24]" />
            <span>Erişilebilirlik</span>
          </span>
          <ChevronRight
            className="w-5 h-5 text-[#3F4D44] shrink-0"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Klinik sayfaları grubu */}
      <nav aria-label="Klinik bölümleri">
        <ul className="bg-[#FAF8F5] border border-[#E2DDD5] rounded-[16px] divide-y divide-[#E2DDD5] overflow-hidden">
          <li>
            <a
              href="#/ekip"
              className="min-h-[56px] w-full px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[#1E2D24] hover:bg-[#EFECE6]/70 transition-colors"
            >
              <span>Ekibimiz &amp; Donanım</span>
              <ChevronRight
                className="w-5 h-5 text-[#3F4D44] shrink-0"
                aria-hidden="true"
              />
            </a>
          </li>
          <li>
            <a
              href="#/yorumlar"
              className="min-h-[56px] w-full px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[#1E2D24] hover:bg-[#EFECE6]/70 transition-colors"
            >
              <span>Hasta Yorumları</span>
              <ChevronRight
                className="w-5 h-5 text-[#3F4D44] shrink-0"
                aria-hidden="true"
              />
            </a>
          </li>
          <li>
            <a
              href="#/iletisim"
              className="min-h-[56px] w-full px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[#1E2D24] hover:bg-[#EFECE6]/70 transition-colors"
            >
              <span>İletişim &amp; Konum</span>
              <ChevronRight
                className="w-5 h-5 text-[#3F4D44] shrink-0"
                aria-hidden="true"
              />
            </a>
          </li>
        </ul>
      </nav>

      {/* Yasal metinler grubu */}
      <section aria-labelledby="app-legal-group-heading" className="flex flex-col gap-2">
        <h2
          id="app-legal-group-heading"
          className="px-1 text-xs font-semibold tracking-wide text-[#3F4D44]"
        >
          Yasal
        </h2>
        <ul className="bg-[#EFECE6]/45 border border-[#E2DDD5] rounded-[16px] divide-y divide-[#E2DDD5] overflow-hidden">
          {(Object.keys(LEGAL_ITEMS) as LegalKey[]).map((key) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => setActiveLegalModal(key)}
                className="min-h-[48px] w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left text-xs font-medium text-[#3F4D44] hover:text-[#1E2D24] hover:bg-[#EFECE6] transition-colors cursor-pointer"
              >
                <span>{LEGAL_ITEMS[key].mobileLabel}</span>
                <ChevronRight
                  className="w-4 h-4 text-[#3F4D44] shrink-0"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* En altta sosyal medya ikonları (yalnızca ikon) */}
      <div className="pt-2 flex justify-center">
        <SocialIconLinks />
      </div>

      {/* Yasal bilgilendirme penceresi */}
      <AccessibleModal
        isOpen={Boolean(activeModalData)}
        onClose={() => setActiveLegalModal(null)}
        titleId="legal-modal-title"
        title={activeModalData?.title ?? ""}
        mobileAppMode
      >
        {activeLegalModal && <LegalModalBody legalKey={activeLegalModal} />}
      </AccessibleModal>
    </div>
  );
};
