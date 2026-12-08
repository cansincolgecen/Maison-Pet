import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type FontScale = 100 | 115 | 130 | 150;

export const FONT_SCALES: FontScale[] = [100, 115, 130, 150];

export interface AccessibilitySettings {
  fontScale: FontScale;
  highContrast: boolean;
  readingMode: boolean;
  reduceMotion: boolean;
}

interface StoredAccessibilityPayload {
  fontScale: FontScale;
  highContrast: boolean;
  readingMode: boolean;
  reduceMotion: boolean;
  hasExplicitMotionPref: boolean;
}

const STORAGE_KEY = "maisonpet_a11y_settings_v1";

function getSystemReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getDefaultSettings(): AccessibilitySettings {
  return {
    fontScale: 100,
    highContrast: false,
    readingMode: false,
    reduceMotion: getSystemReducedMotion(),
  };
}

function isValidFontScale(value: unknown): value is FontScale {
  return value === 100 || value === 115 || value === 130 || value === 150;
}

function readStoredSettings(): {
  settings: AccessibilitySettings;
  hasExplicitMotionPref: boolean;
} {
  const defaults = getDefaultSettings();
  if (typeof window === "undefined") {
    return { settings: defaults, hasExplicitMotionPref: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { settings: defaults, hasExplicitMotionPref: false };
    }
    const parsed = JSON.parse(raw) as Partial<StoredAccessibilityPayload>;
    const hasExplicitMotion = Boolean(parsed.hasExplicitMotionPref);
    return {
      settings: {
        fontScale: isValidFontScale(parsed.fontScale)
          ? parsed.fontScale
          : 100,
        highContrast: Boolean(parsed.highContrast),
        readingMode: Boolean(parsed.readingMode),
        reduceMotion: hasExplicitMotion
          ? Boolean(parsed.reduceMotion)
          : defaults.reduceMotion,
      },
      hasExplicitMotionPref: hasExplicitMotion,
    };
  } catch {
    return { settings: defaults, hasExplicitMotionPref: false };
  }
}

function writeStoredSettings(
  settings: AccessibilitySettings,
  hasExplicitMotionPref: boolean
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredAccessibilityPayload = {
      ...settings,
      hasExplicitMotionPref,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage erişilemezse oturum boyunca bellekte tutulur
  }
}

function removeStoredSettings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sessizce bellek içi duruma dön
  }
}

function applySettingsToDocument(settings: AccessibilitySettings): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.fontSize = `${settings.fontScale}%`;
  root.classList.toggle("a11y-high-contrast", settings.highContrast);
  root.classList.toggle("a11y-reading-mode", settings.readingMode);
  root.classList.toggle("a11y-reduce-motion", settings.reduceMotion);
}

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  isDrawerOpen: boolean;
  openDrawer: (triggerEl?: HTMLElement | null) => void;
  closeDrawer: () => void;
  lastTriggerRef: React.MutableRefObject<HTMLElement | null>;
  setFontScale: (scale: FontScale) => void;
  decreaseFontScale: () => void;
  increaseFontScale: () => void;
  toggleHighContrast: () => void;
  toggleReadingMode: () => void;
  toggleReduceMotion: () => void;
  resetSettings: () => void;
  announce: (msg: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(
  null
);

export const AccessibilityProvider: React.FC<{
  onAnnounce?: (message: string) => void;
  children: React.ReactNode;
}> = ({ onAnnounce, children }) => {
  const initialRef = useRef<{
    settings: AccessibilitySettings;
    hasExplicitMotionPref: boolean;
  } | null>(null);
  if (initialRef.current === null) {
    initialRef.current = readStoredSettings();
  }

  const [settings, setSettings] = useState<AccessibilitySettings>(
    initialRef.current.settings
  );
  const [hasExplicitMotionPref, setHasExplicitMotionPref] = useState<boolean>(
    initialRef.current.hasExplicitMotionPref
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const announce = useCallback(
    (msg: string) => {
      onAnnounce?.(msg);
    },
    [onAnnounce]
  );

  useEffect(() => {
    applySettingsToDocument(settings);
  }, [settings]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (!hasExplicitMotionPref) {
        setSettings((prev) => ({
          ...prev,
          reduceMotion: event.matches,
        }));
      }
    };
    mq.addEventListener?.("change", handleChange);
    return () => {
      mq.removeEventListener?.("change", handleChange);
    };
  }, [hasExplicitMotionPref]);

  const openDrawer = useCallback((triggerEl?: HTMLElement | null) => {
    if (triggerEl) {
      lastTriggerRef.current = triggerEl;
    } else if (typeof document !== "undefined") {
      lastTriggerRef.current = document.activeElement as HTMLElement | null;
    }
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const updateAndPersist = useCallback(
    (
      updater: (prev: AccessibilitySettings) => AccessibilitySettings,
      explicitMotionOverride?: boolean
    ) => {
      setSettings((prev) => {
        const next = updater(prev);
        const nextMotionPref =
          explicitMotionOverride !== undefined
            ? explicitMotionOverride
            : hasExplicitMotionPref;
        writeStoredSettings(next, nextMotionPref);
        return next;
      });
    },
    [hasExplicitMotionPref]
  );

  const setFontScale = useCallback(
    (scale: FontScale) => {
      updateAndPersist((prev) => ({ ...prev, fontScale: scale }));
      announce(`Yazı boyutu yüzde ${scale} yapıldı.`);
    },
    [updateAndPersist, announce]
  );

  const decreaseFontScale = useCallback(() => {
    const idx = FONT_SCALES.indexOf(settings.fontScale);
    if (idx > 0) {
      const next = FONT_SCALES[idx - 1];
      setFontScale(next);
    }
  }, [settings.fontScale, setFontScale]);

  const increaseFontScale = useCallback(() => {
    const idx = FONT_SCALES.indexOf(settings.fontScale);
    if (idx < FONT_SCALES.length - 1) {
      const next = FONT_SCALES[idx + 1];
      setFontScale(next);
    }
  }, [settings.fontScale, setFontScale]);

  const toggleHighContrast = useCallback(() => {
    const nextVal = !settings.highContrast;
    updateAndPersist((prev) => ({ ...prev, highContrast: nextVal }));
    announce(
      nextVal
        ? "Yüksek kontrast modu açıldı."
        : "Yüksek kontrast modu kapatıldı."
    );
  }, [settings.highContrast, updateAndPersist, announce]);

  const toggleReadingMode = useCallback(() => {
    const nextVal = !settings.readingMode;
    updateAndPersist((prev) => ({ ...prev, readingMode: nextVal }));
    announce(
      nextVal ? "Okuma kolaylığı açıldı." : "Okuma kolaylığı kapatıldı."
    );
  }, [settings.readingMode, updateAndPersist, announce]);

  const toggleReduceMotion = useCallback(() => {
    const nextVal = !settings.reduceMotion;
    setHasExplicitMotionPref(true);
    updateAndPersist((prev) => ({ ...prev, reduceMotion: nextVal }), true);
    announce(
      nextVal ? "Hareketi azalt açıldı." : "Hareketi azalt kapatıldı."
    );
  }, [settings.reduceMotion, updateAndPersist, announce]);

  const resetSettings = useCallback(() => {
    const defaults = getDefaultSettings();
    setHasExplicitMotionPref(false);
    setSettings(defaults);
    removeStoredSettings();
    announce("Erişilebilirlik ayarları sıfırlandı.");
  }, [announce]);

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        isDrawerOpen,
        openDrawer,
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
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error(
      "useAccessibility must be used inside AccessibilityProvider"
    );
  }
  return ctx;
}
