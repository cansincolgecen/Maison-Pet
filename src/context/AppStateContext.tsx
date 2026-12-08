import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import MAISON, { HayvanKaydi, KullaniciKaydi } from "../data";

export interface AktifHayvanBilgisi {
  id: string;
  data: HayvanKaydi;
}

export type RandevuHastaKapsami = "kayitli" | "yeni" | "sokak" | "misafir";

export type LogoVaryanti =
  | "gestalt-yuva"
  | "gestalt-monogram"
  | "gestalt-zeytin"
  | "mevcut";

export interface OnayliRandevuKaydi {
  referansKodu: string;
  kullaniciId?: string | null;
  hayvanId?: string | null;
  hizmet: string;
  tur: "Kedi" | "Köpek";
  dostAdi: string;
  hastaKapsami: RandevuHastaKapsami;
  etiket?: "Yeni dost" | "Sokak hayvanı";
  durumNotu?: string;
  hekim: string;
  tarih: string;
  saat: string;
}

interface AppStateContextValue {
  aktifKullanici: KullaniciKaydi | null;
  aktifHayvan: AktifHayvanBilgisi | null;
  randevular: OnayliRandevuKaydi[];
  sonOnaylananReferansKodu: string | null;
  sonOnaylananVurguyuTemizle: () => void;
  tahlilBosDurumGoster: boolean;
  setTahlilBosDurumGoster: (value: boolean) => void;
  bildirimMesaji: string | null;
  bildirimGoster: (mesaj: string) => void;
  bildirimiKapat: () => void;
  aramaKurtarmaGorunur: boolean;
  aramaKurtarmaAnahtari: number;
  aramaKurtarmaKapat: () => void;
  okunanBildirimIdleri: string[];
  kapatilanBildirimIdleri: string[];
  yeniBildirimDuyurusu: string;
  bildirimleriOkunduIsaretle: (ids: string[]) => void;
  bildirimKapat: (id: string) => void;
  girisYap: (kullaniciAdi: string, sifre: string) => KullaniciKaydi | null;
  hayvanSec: (hayvanId: string) => void;
  cikisYap: () => void;
  randevuEkle: (randevu: OnayliRandevuKaydi) => void;
  logoVaryanti: LogoVaryanti;
  setLogoVaryanti: (varyant: LogoVaryanti) => void;
}

const AppStateContext = createContext<AppStateContextValue>({
  aktifKullanici: null,
  aktifHayvan: null,
  randevular: [],
  sonOnaylananReferansKodu: null,
  sonOnaylananVurguyuTemizle: () => {},
  tahlilBosDurumGoster: false,
  setTahlilBosDurumGoster: () => {},
  bildirimMesaji: null,
  bildirimGoster: () => {},
  bildirimiKapat: () => {},
  aramaKurtarmaGorunur: false,
  aramaKurtarmaAnahtari: 0,
  aramaKurtarmaKapat: () => {},
  okunanBildirimIdleri: [],
  kapatilanBildirimIdleri: [],
  yeniBildirimDuyurusu: "",
  bildirimleriOkunduIsaretle: () => {},
  bildirimKapat: () => {},
  girisYap: () => null,
  hayvanSec: () => {},
  cikisYap: () => {},
  randevuEkle: () => {},
  logoVaryanti: "gestalt-yuva",
  setLogoVaryanti: () => {},
});

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [aktifKullaniciId, setAktifKullaniciId] = useState<string | null>(null);
  const [aktifHayvanId, setAktifHayvanId] = useState<string | null>(null);
  const [randevular, setRandevular] = useState<OnayliRandevuKaydi[]>([]);
  const [sonOnaylananReferansKodu, setSonOnaylananReferansKodu] =
    useState<string | null>(null);
  const [tahlilBosDurumGoster, setTahlilBosDurumGoster] =
    useState<boolean>(false);
  const [bildirimMesaji, setBildirimMesaji] = useState<string | null>(null);
  const [aramaKurtarmaGorunur, setAramaKurtarmaGorunur] =
    useState<boolean>(false);
  const [aramaKurtarmaAnahtari, setAramaKurtarmaAnahtari] = useState<number>(0);
  const [okunanBildirimIdleri, setOkunanBildirimIdleri] = useState<string[]>(
    []
  );
  const [kapatilanBildirimIdleri, setKapatilanBildirimIdleri] = useState<
    string[]
  >([]);
  const [yeniBildirimDuyurusu, setYeniBildirimDuyurusu] = useState<string>("");
  const [logoVaryanti, setLogoVaryanti] = useState<LogoVaryanti>("gestalt-yuva");

  const toastTimerRef = useRef<number | null>(null);
  const callDelayTimerRef = useRef<number | null>(null);
  const callDismissTimerRef = useRef<number | null>(null);

  const aramaKurtarmaKapat = useCallback(() => {
    if (callDelayTimerRef.current !== null) {
      window.clearTimeout(callDelayTimerRef.current);
      callDelayTimerRef.current = null;
    }
    if (callDismissTimerRef.current !== null) {
      window.clearTimeout(callDismissTimerRef.current);
      callDismissTimerRef.current = null;
    }
    setAramaKurtarmaGorunur(false);
  }, []);

  const bildirimiKapat = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setBildirimMesaji(null);
  }, []);

  const bildirimGoster = useCallback((mesaj: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    aramaKurtarmaKapat();
    setBildirimMesaji(mesaj);
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setBildirimMesaji(null);
    }, 4000);
  }, [aramaKurtarmaKapat]);

  useEffect(() => {
    const clearCallTimers = () => {
      if (callDelayTimerRef.current !== null) {
        window.clearTimeout(callDelayTimerRef.current);
        callDelayTimerRef.current = null;
      }
      if (callDismissTimerRef.current !== null) {
        window.clearTimeout(callDismissTimerRef.current);
        callDismissTimerRef.current = null;
      }
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const telAnchor = target?.closest?.('a[href^="tel:"]');
      if (!telAnchor) return;

      clearCallTimers();
      callDelayTimerRef.current = window.setTimeout(() => {
        callDelayTimerRef.current = null;
        if (document.visibilityState !== "visible") return;

        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = null;
        }
        setBildirimMesaji(null);
        setAramaKurtarmaAnahtari((prev) => prev + 1);
        setAramaKurtarmaGorunur(true);

        callDismissTimerRef.current = window.setTimeout(() => {
          callDismissTimerRef.current = null;
          setAramaKurtarmaGorunur(false);
        }, 8000);
      }, 1200);
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "hidden" &&
        callDelayTimerRef.current !== null
      ) {
        window.clearTimeout(callDelayTimerRef.current);
        callDelayTimerRef.current = null;
      }
    };

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      clearCallTimers();
    };
  }, []);

  const aktifKullanici = aktifKullaniciId
    ? MAISON.kullanicilar.find((k) => k.id === aktifKullaniciId) ?? null
    : null;

  const resolvedHayvanId =
    aktifKullanici &&
    aktifHayvanId &&
    aktifKullanici.hayvanlar.includes(aktifHayvanId)
      ? aktifHayvanId
      : aktifKullanici?.hayvanlar[0] ?? null;

  const aktifHayvan: AktifHayvanBilgisi | null =
    resolvedHayvanId && MAISON.hayvanlar[resolvedHayvanId]
      ? { id: resolvedHayvanId, data: MAISON.hayvanlar[resolvedHayvanId] }
      : null;

  const bildirimleriOkunduIsaretle = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setOkunanBildirimIdleri((prev) => {
      const nextSet = new Set(prev);
      let changed = false;
      for (const id of ids) {
        if (!nextSet.has(id)) {
          nextSet.add(id);
          changed = true;
        }
      }
      return changed ? Array.from(nextSet) : prev;
    });
  }, []);

  const bildirimKapat = useCallback((id: string) => {
    setKapatilanBildirimIdleri((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  }, []);

  const girisYap = (
    kullaniciAdi: string,
    sifre: string
  ): KullaniciKaydi | null => {
    const normalizedUsername = kullaniciAdi.trim().toLowerCase();
    const matched = MAISON.kullanicilar.find(
      (k) =>
        k.kullaniciAdi.toLowerCase() === normalizedUsername &&
        k.sifre === sifre
    );
    if (!matched) {
      return null;
    }
    setAktifKullaniciId(matched.id);
    setAktifHayvanId(matched.hayvanlar[0] ?? null);
    setOkunanBildirimIdleri([]);
    setKapatilanBildirimIdleri([]);
    setYeniBildirimDuyurusu("");
    return matched;
  };

  const hayvanSec = (hayvanId: string) => {
    if (aktifKullanici && aktifKullanici.hayvanlar.includes(hayvanId)) {
      setAktifHayvanId(hayvanId);
    }
  };

  const cikisYap = () => {
    setAktifKullaniciId(null);
    setAktifHayvanId(null);
    setSonOnaylananReferansKodu(null);
    setOkunanBildirimIdleri([]);
    setKapatilanBildirimIdleri([]);
    setYeniBildirimDuyurusu("");
  };

  const randevuEkle = (randevu: OnayliRandevuKaydi) => {
    setRandevular((prev) => {
      if (prev.some((r) => r.referansKodu === randevu.referansKodu)) {
        return prev;
      }
      return [randevu, ...prev];
    });
    setSonOnaylananReferansKodu(randevu.referansKodu);
    if (randevu.kullaniciId) {
      setYeniBildirimDuyurusu(
        `Yeni bildirim: Randevunuz alındı. Kod: ${randevu.referansKodu}`
      );
    }
  };

  const sonOnaylananVurguyuTemizle = () => {
    setSonOnaylananReferansKodu(null);
  };

  return (
    <AppStateContext.Provider
      value={{
        aktifKullanici,
        aktifHayvan,
        randevular,
        sonOnaylananReferansKodu,
        sonOnaylananVurguyuTemizle,
        tahlilBosDurumGoster,
        setTahlilBosDurumGoster,
        bildirimMesaji,
        bildirimGoster,
        bildirimiKapat,
        aramaKurtarmaGorunur,
        aramaKurtarmaAnahtari,
        aramaKurtarmaKapat,
        okunanBildirimIdleri,
        kapatilanBildirimIdleri,
        yeniBildirimDuyurusu,
        bildirimleriOkunduIsaretle,
        bildirimKapat,
        girisYap,
        hayvanSec,
        cikisYap,
        randevuEkle,
        logoVaryanti,
        setLogoVaryanti,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  return useContext(AppStateContext);
}
