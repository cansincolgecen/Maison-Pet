import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Phone,
} from "lucide-react";
import {
  OnayliRandevuKaydi,
  RandevuHastaKapsami,
  useAppState,
} from "../context/AppStateContext";
import MAISON from "../data";
import {
  formatTurkishBookingDateTime,
  formatTurkishDateWithWeekday,
  getIstanbulClock,
  getSlotAvailability,
  hasAvailableSlotForDate,
} from "../utils/bookingTime";

interface BookingPageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  initialServiceId: string | null;
  initialDate?: string | null;
  initialVaccineName?: string | null;
  initialPetId?: string | null;
  initialPetType?: "Kedi" | "Köpek" | null;
  initialNote?: string | null;
  prefillKey?: string;
  onAnnounce: (message: string) => void;
  mobileAppMode?: boolean;
  onBottomActionBarChange?: (visible: boolean) => void;
}

type BookingStep = 1 | 2 | 3;

interface Step1Errors {
  service?: string;
  petType?: string;
}

interface Step2Errors {
  date?: string;
  time?: string;
}

interface Step3Errors {
  ownerName?: string;
  ownerPhone?: string;
  petName?: string;
}

const STEP_LABELS: Record<BookingStep, string> = {
  1: "Hizmet & Dost",
  2: "Hekim & Saat",
  3: "Onay",
};



function generateUniqueReferenceCode(existing: OnayliRandevuKaydi[]): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const existingSet = new Set(existing.map((r) => r.referansKodu));
  for (let attempt = 0; attempt < 100; attempt++) {
    let suffix = "";
    for (let i = 0; i < 3; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `MP-${suffix}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }
  return `MP-${Date.now().toString(36).slice(-3).toUpperCase()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function foldIcsLine(line: string): string {
  const maxLen = 72;
  if (line.length <= maxLen) return line;
  const parts: string[] = [];
  for (let i = 0; i < line.length; i += maxLen) {
    parts.push(i === 0 ? line.slice(i, i + maxLen) : ` ${line.slice(i, i + maxLen)}`);
  }
  return parts.join("\r\n");
}

function formatUtcIcs(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function buildBookingIcsContent(booking: OnayliRandevuKaydi): string {
  const [year, month, day] = booking.tarih.split("-").map(Number);
  const [hour, minute] = booking.saat.split(":").map(Number);

  // Türkiye saat dilimi (UTC+03:00) üzerinden evrensel UTC zaman damgası
  const startUtc = new Date(Date.UTC(year, month - 1, day, hour - 3, minute, 0));
  const endUtc = new Date(startUtc.getTime() + 30 * 60 * 1000);
  const dtStamp = formatUtcIcs(new Date());
  const dtStart = formatUtcIcs(startUtc);
  const dtEnd = formatUtcIcs(endUtc);

  const summary = `${MAISON.klinik.ad} • ${booking.dostAdi} (${booking.hizmet})`;
  const description = [
    `Referans Kodu: ${booking.referansKodu}`,
    `Hizmet: ${booking.hizmet}`,
    `Dostumuz: ${booking.dostAdi} (${booking.tur})`,
    `Hekim: ${booking.hekim}`,
    `Tarih ve Saat: ${formatTurkishBookingDateTime(booking.tarih, booking.saat)}`,
    `Klinik: ${MAISON.klinik.ad}`,
    `Adres: ${MAISON.klinik.adres}`,
    `Telefon: ${MAISON.klinik.telefonGorunen}`,
  ].join("\n");
  const location = `${MAISON.klinik.ad}, ${MAISON.klinik.adres}`;

  const rawLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Maison Pet Veteriner Klinigi//Randevu//TR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.referansKodu}-${dtStart}@maisonpetfoca`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`${MAISON.klinik.ad} randevunuz yarın (${booking.saat}).`)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`${MAISON.klinik.ad} randevunuz 1 saat sonra (${booking.saat}).`)}`,
    "TRIGGER:-PT1H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return rawLines.map(foldIcsLine).join("\r\n") + "\r\n";
}

export const BookingPage: React.FC<BookingPageProps> = ({
  headingRef,
  initialServiceId,
  initialDate = null,
  initialVaccineName = null,
  initialPetId = null,
  initialPetType = null,
  initialNote = null,
  prefillKey = "",
  onAnnounce,
  mobileAppMode = false,
  onBottomActionBarChange,
}) => {
  const { aktifKullanici, aktifHayvan, randevular, randevuEkle } = useAppState();
  const [clock, setClock] = useState(() => getIstanbulClock());
  const todayIso = clock.todayIso;
  const todayHasAnySlot = hasAvailableSlotForDate(todayIso, randevular, clock);
  const defaultAvailableDate = todayHasAnySlot ? todayIso : clock.tomorrowIso;

  const validInitialService =
    initialServiceId && MAISON.hizmetler.some((h) => h.id === initialServiceId)
      ? initialServiceId
      : "";

  const matchedInitialOwnedPet =
    aktifKullanici &&
    initialPetId &&
    aktifKullanici.hayvanlar.includes(initialPetId) &&
    MAISON.hayvanlar[initialPetId]
      ? { id: initialPetId, data: MAISON.hayvanlar[initialPetId] }
      : null;

  const initialActivePet = matchedInitialOwnedPet ?? aktifHayvan;

  const resolveInitialDate = (dateParam: string | null): string => {
    if (!dateParam || !/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      return defaultAvailableDate;
    }
    if (dateParam < todayIso) {
      return defaultAvailableDate;
    }
    if (dateParam === todayIso && !todayHasAnySlot) {
      return clock.tomorrowIso;
    }
    return dateParam;
  };

  const [step, setStep] = useState<BookingStep>(1);

  // Adım 1 seçimleri
  const [serviceId, setServiceId] = useState<string>(validInitialService);
  const [plannedVaccine, setPlannedVaccine] = useState<string | null>(() =>
    initialVaccineName?.trim() ? initialVaccineName.trim().slice(0, 120) : null
  );
  const [symptomNote, setSymptomNote] = useState<string | null>(() =>
    initialNote?.trim() ? initialNote.trim().slice(0, 120) : null
  );
  const [whoMode, setWhoMode] = useState<RandevuHastaKapsami>(() =>
    aktifKullanici && initialActivePet ? "kayitli" : "misafir"
  );
  const [selectedOwnedPetId, setSelectedOwnedPetId] = useState<string | null>(
    () => (aktifKullanici && initialActivePet ? initialActivePet.id : null)
  );
  const [petType, setPetType] = useState<"Kedi" | "Köpek" | null>(() =>
    aktifKullanici && initialActivePet
      ? initialActivePet.data.tur
      : initialPetType ?? null
  );
  const [petName, setPetName] = useState<string>(() =>
    aktifKullanici && initialActivePet ? initialActivePet.data.ad : ""
  );
  const [strayNote, setStrayNote] = useState<string>("");
  const [step1Errors, setStep1Errors] = useState<Step1Errors>({});

  // Adım 2 seçimleri
  const [doctorId, setDoctorId] = useState<string>("fark-etmez");
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    resolveInitialDate(initialDate)
  );
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [step2Errors, setStep2Errors] = useState<Step2Errors>({});
  const [outOfHoursNotice, setOutOfHoursNotice] = useState<boolean>(false);

  // Adım 3 seçimleri
  const [ownerName, setOwnerName] = useState<string>(
    () => aktifKullanici?.ad ?? ""
  );
  const [ownerPhone, setOwnerPhone] = useState<string>("");
  const [step3Errors, setStep3Errors] = useState<Step3Errors>({});
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] =
    useState<OnayliRandevuKaydi | null>(null);
  const [confirmedPhone, setConfirmedPhone] = useState<string>("");
  const [confirmedNote, setConfirmedNote] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const serviceSelectRef = useRef<HTMLSelectElement>(null);
  const catButtonRef = useRef<HTMLButtonElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const firstAvailableTimeRef = useRef<HTMLButtonElement>(null);
  const ownerNameRef = useRef<HTMLInputElement>(null);
  const ownerPhoneRef = useRef<HTMLInputElement>(null);
  const confirmPetNameRef = useRef<HTMLInputElement>(null);
  const confirmedHeadingRef = useRef<HTMLHeadingElement>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const hasConfirmedCurrentDraftRef = useRef<boolean>(false);
  const isInitialStepRenderRef = useRef(true);
  const randevularRef = useRef<OnayliRandevuKaydi[]>(randevular);
  const stepAnnouncementOverrideRef = useRef<string | null>(null);
  const prevPrefillKeyRef = useRef<string>(prefillKey);

  randevularRef.current = randevular;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(getIstanbulClock());
    }, 30000);
    return () => {
      window.clearInterval(timer);
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      initialServiceId &&
      MAISON.hizmetler.some((h) => h.id === initialServiceId)
    ) {
      setServiceId(initialServiceId);
      setStep1Errors((prev) => ({ ...prev, service: undefined }));
    }
  }, [initialServiceId]);

  useEffect(() => {
    const liveClock = getIstanbulClock();
    setClock(liveClock);
    const liveTodayHasSlots = hasAvailableSlotForDate(
      liveClock.todayIso,
      randevularRef.current,
      liveClock
    );
    if (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)) {
      if (initialDate < liveClock.todayIso) {
        setSelectedDate(
          liveTodayHasSlots ? liveClock.todayIso : liveClock.tomorrowIso
        );
      } else if (initialDate === liveClock.todayIso && !liveTodayHasSlots) {
        setSelectedDate(liveClock.tomorrowIso);
      } else {
        setSelectedDate(initialDate);
      }
    }
  }, [initialDate]);

  useEffect(() => {
    setPlannedVaccine(
      initialVaccineName?.trim()
        ? initialVaccineName.trim().slice(0, 120)
        : null
    );
  }, [initialVaccineName]);

  useEffect(() => {
    setSymptomNote(
      initialNote?.trim() ? initialNote.trim().slice(0, 120) : null
    );
  }, [initialNote]);

  useEffect(() => {
    if (prevPrefillKeyRef.current !== prefillKey) {
      prevPrefillKeyRef.current = prefillKey;
      if (prefillKey) {
        hasConfirmedCurrentDraftRef.current = false;
        setConfirmedBooking(null);
        setConfirmedPhone("");
        setConfirmedNote(null);
        setIsConfirming(false);
        setToastMessage(null);
        setStep(1);
        setStep1Errors({});
        setStep2Errors({});
        setStep3Errors({});
      }
    }
  }, [prefillKey]);

  useEffect(() => {
    const preferredPet =
      aktifKullanici &&
      initialPetId &&
      aktifKullanici.hayvanlar.includes(initialPetId) &&
      MAISON.hayvanlar[initialPetId]
        ? { id: initialPetId, data: MAISON.hayvanlar[initialPetId] }
        : aktifHayvan;

    if (aktifKullanici && preferredPet) {
      setOwnerName(aktifKullanici.ad);
      setWhoMode("kayitli");
      setSelectedOwnedPetId(preferredPet.id);
      setPetType(preferredPet.data.tur);
      setPetName(preferredPet.data.ad);
      setStrayNote("");
    } else {
      setOwnerName("");
      setWhoMode("misafir");
      setSelectedOwnedPetId(null);
      setPetType(initialPetType ?? null);
      setPetName("");
      setStrayNote("");
    }
  }, [aktifKullanici, aktifHayvan, initialPetId, initialPetType, prefillKey]);

  useEffect(() => {
    if (isInitialStepRenderRef.current) {
      isInitialStepRenderRef.current = false;
      return;
    }

    const overrideMessage = stepAnnouncementOverrideRef.current;
    stepAnnouncementOverrideRef.current = null;
    onAnnounce(overrideMessage ?? `Adım ${step} / 3: ${STEP_LABELS[step]}`);
    window.scrollTo({ top: 0, behavior: "auto" });
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  }, [step, onAnnounce]);

  useEffect(() => {
    if (!isConfirming || hasConfirmedCurrentDraftRef.current) {
      return;
    }

    const liveClock = getIstanbulClock();
    const slotStatus = getSlotAvailability(
      selectedDate,
      selectedTime,
      randevular,
      liveClock
    );

    if (!slotStatus.isAvailable) {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
        confirmTimerRef.current = null;
      }
      const conflictMessage = slotStatus.isPastLeadTime
        ? "Bu saat artık uygun değil, lütfen en az 1 saat sonrası için başka bir saat seçin."
        : "Bu saat az önce doldu, lütfen başka bir saat seçin.";
      setIsConfirming(false);
      setSelectedTime("");
      setStep2Errors({ time: conflictMessage });
      stepAnnouncementOverrideRef.current = `Adım 2 / 3: ${STEP_LABELS[2]}. ${conflictMessage}`;
      setStep(2);
    }
  }, [isConfirming, randevular, selectedDate, selectedTime]);

  const selectedService = MAISON.hizmetler.find((h) => h.id === serviceId);
  const selectedDoctorLabel =
    doctorId === "fark-etmez"
      ? "Fark Etmez"
      : MAISON.hekimler.find((d) => d.id === doctorId)?.ad ?? "Fark Etmez";

  const patientTag: "Yeni dost" | "Sokak hayvanı" | undefined =
    whoMode === "yeni"
      ? "Yeni dost"
      : whoMode === "sokak"
        ? "Sokak hayvanı"
        : undefined;

  const resolvedPetName =
    whoMode === "sokak"
      ? petName.trim() ||
        (petType === "Kedi" ? "Sokak Kedisi" : "Sokak Köpeği")
      : whoMode === "yeni" || whoMode === "misafir"
        ? petName.trim() || "Adı henüz yok"
        : petName.trim();

  const handleSelectOwnedPet = (petId: string) => {
    const pet = MAISON.hayvanlar[petId];
    if (!pet) return;
    setWhoMode("kayitli");
    setSelectedOwnedPetId(petId);
    setPetType(pet.tur);
    setPetName(pet.ad);
    setStrayNote("");
    setStep1Errors((prev) => ({ ...prev, petType: undefined }));
    onAnnounce(`${pet.ad} seçildi.`);
  };

  const handleSelectOtherWho = (mode: "misafir" | "yeni" | "sokak") => {
    setWhoMode(mode);
    setSelectedOwnedPetId(null);
    setPetType(null);
    setPetName("");
    if (mode !== "sokak") {
      setStrayNote("");
    }
    setStep1Errors((prev) => ({ ...prev, petType: undefined }));
    if (mode === "misafir") {
      onAnnounce("Dostum seçeneği seçildi.");
    } else if (mode === "yeni") {
      onAnnounce("Yeni sahiplendiğim dost seçeneği seçildi.");
    } else {
      onAnnounce("Sokak hayvanı getiriyorum seçeneği seçildi.");
    }
  };

  const handleStep1Next = (event: React.FormEvent) => {
    event.preventDefault();
    const errors: Step1Errors = {};

    if (!serviceId) {
      errors.service = "Lütfen bir hizmet seçin.";
    }
    if (!petType) {
      errors.petType = "Lütfen dostunuzun Kedi mi Köpek mi olduğunu seçin.";
    }

    if (Object.keys(errors).length > 0) {
      setStep1Errors(errors);
      if (errors.service) {
        serviceSelectRef.current?.focus();
      } else if (errors.petType) {
        catButtonRef.current?.focus();
      }
      return;
    }

    setStep1Errors({});
    const liveClock = getIstanbulClock();
    setClock(liveClock);
    if (
      selectedTime &&
      !getSlotAvailability(selectedDate, selectedTime, randevular, liveClock)
        .isAvailable
    ) {
      setSelectedTime("");
    }
    setStep(2);
  };

  const handleStep2Next = (event: React.FormEvent) => {
    event.preventDefault();
    const liveClock = getIstanbulClock();
    setClock(liveClock);
    const errors: Step2Errors = {};

    if (!selectedDate || selectedDate < liveClock.todayIso) {
      errors.date = "Lütfen bugünden itibaren geçerli bir tarih seçin.";
    }
    if (!selectedTime) {
      errors.time = "Lütfen uygun bir saat seçin.";
    } else if (
      !getSlotAvailability(selectedDate, selectedTime, randevular, liveClock)
        .isAvailable
    ) {
      setSelectedTime("");
      errors.time = "Seçilen saat artık uygun değil, lütfen başka bir saat seçin.";
    }

    if (Object.keys(errors).length > 0) {
      setStep2Errors(errors);
      if (errors.date) {
        dateInputRef.current?.focus();
      } else if (errors.time) {
        firstAvailableTimeRef.current?.focus();
      }
      return;
    }

    setStep2Errors({});
    setStep(3);
  };

  const handleConfirmSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isConfirming || confirmedBooking || hasConfirmedCurrentDraftRef.current) {
      return;
    }

    const trimmedOwnerName = ownerName.trim();
    const phoneDigits = ownerPhone.replace(/\D/g, "");
    const trimmedPetName = petName.trim();

    const errors: Step3Errors = {};
    if (!trimmedOwnerName) {
      errors.ownerName = "Adınızı yazın.";
    }
    if (phoneDigits.length < 10) {
      errors.ownerPhone = "Telefon numaranızı 10 haneli olarak yazın.";
    }
    if (whoMode === "kayitli" && !trimmedPetName) {
      errors.petName = "Dostunuzun adını yazın.";
    }

    if (Object.keys(errors).length > 0) {
      setStep3Errors(errors);
      if (errors.ownerName) {
        ownerNameRef.current?.focus();
      } else if (errors.ownerPhone) {
        ownerPhoneRef.current?.focus();
      } else if (errors.petName) {
        confirmPetNameRef.current?.focus();
      }
      return;
    }

    setStep3Errors({});
    setIsConfirming(true);
    onAnnounce("İşleminiz güvenle tamamlanıyor...");

    confirmTimerRef.current = window.setTimeout(() => {
      confirmTimerRef.current = null;
      if (hasConfirmedCurrentDraftRef.current) return;

      const latestRandevular = randevularRef.current;
      const liveClock = getIstanbulClock();
      setClock(liveClock);
      const slotStatus = getSlotAvailability(
        selectedDate,
        selectedTime,
        latestRandevular,
        liveClock
      );

      if (!slotStatus.isAvailable) {
        const conflictMessage = slotStatus.isPastLeadTime
          ? "Bu saat artık uygun değil, lütfen en az 1 saat sonrası için başka bir saat seçin."
          : "Bu saat az önce doldu, lütfen başka bir saat seçin.";
        setIsConfirming(false);
        setSelectedTime("");
        setStep2Errors({ time: conflictMessage });
        stepAnnouncementOverrideRef.current = `Adım 2 / 3: ${STEP_LABELS[2]}. ${conflictMessage}`;
        setStep(2);
        return;
      }

      hasConfirmedCurrentDraftRef.current = true;

      const referansKodu = generateUniqueReferenceCode(latestRandevular);
      const newBooking: OnayliRandevuKaydi = {
        referansKodu,
        kullaniciId: aktifKullanici?.id ?? null,
        hayvanId: whoMode === "kayitli" ? selectedOwnedPetId : null,
        hizmet: selectedService?.ad ?? "",
        tur: petType!,
        dostAdi: resolvedPetName,
        hastaKapsami: whoMode,
        etiket: patientTag,
        durumNotu:
          whoMode === "sokak" && strayNote.trim()
            ? strayNote.trim()
            : undefined,
        hekim: selectedDoctorLabel,
        tarih: selectedDate,
        saat: selectedTime,
      };

      randevuEkle(newBooking);
      setIsConfirming(false);
      setConfirmedBooking(newBooking);
      setConfirmedPhone(ownerPhone.trim());
      setConfirmedNote(symptomNote);
      setToastMessage("Randevunuz oluşturuldu.");
      onAnnounce("Randevunuz oluşturuldu.");

      requestAnimationFrame(() => {
        confirmedHeadingRef.current?.focus();
      });

      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
      }, 4000);
    }, 1500);
  };

  const handleResetForNewBooking = () => {
    const liveClock = getIstanbulClock();
    setClock(liveClock);
    const liveDefaultDate = hasAvailableSlotForDate(
      liveClock.todayIso,
      randevularRef.current,
      liveClock
    )
      ? liveClock.todayIso
      : liveClock.tomorrowIso;

    hasConfirmedCurrentDraftRef.current = false;
    setConfirmedBooking(null);
    setConfirmedPhone("");
    setConfirmedNote(null);
    setToastMessage(null);
    setIsConfirming(false);
    setServiceId("");
    setPlannedVaccine(null);
    setSymptomNote(null);
    if (aktifKullanici && aktifHayvan) {
      setWhoMode("kayitli");
      setSelectedOwnedPetId(aktifHayvan.id);
      setPetType(aktifHayvan.data.tur);
      setPetName(aktifHayvan.data.ad);
      setOwnerName(aktifKullanici.ad);
    } else {
      setWhoMode("misafir");
      setSelectedOwnedPetId(null);
      setPetType(null);
      setPetName("");
      setOwnerName("");
    }
    setStrayNote("");
    setOwnerPhone("");
    setDoctorId("fark-etmez");
    setSelectedDate(liveDefaultDate);
    setSelectedTime("");
    setStep1Errors({});
    setStep2Errors({});
    setStep3Errors({});
    setOutOfHoursNotice(false);
    setStep(1);
  };

  const whatsappShareUrl = confirmedBooking
    ? `https://wa.me/905447429055?text=${encodeURIComponent(
        [
          "Merhaba, Maison Pet Veteriner Kliniği randevu bilgilerim:",
          `Referans Kodu: ${confirmedBooking.referansKodu}`,
          `Hizmet: ${confirmedBooking.hizmet}`,
          `Dostum: ${confirmedBooking.dostAdi} (${confirmedBooking.tur}${
            confirmedBooking.etiket ? ` - ${confirmedBooking.etiket}` : ""
          })`,
          confirmedNote ? `Not: ${confirmedNote}` : null,
          confirmedBooking.durumNotu
            ? `Durum / Konum Notu: ${confirmedBooking.durumNotu}`
            : null,
          `Hekim: ${confirmedBooking.hekim}`,
          `Tarih: ${formatTurkishDateWithWeekday(confirmedBooking.tarih)}`,
          `Saat: ${confirmedBooking.saat}`,
        ]
          .filter(Boolean)
          .join("\n")
      )}`
    : MAISON.klinik.whatsapp;

  const handleDownloadIcs = () => {
    if (!confirmedBooking) return;
    const icsContent = buildBookingIcsContent(confirmedBooking);
    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "maison-pet-randevu.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
    onAnnounce("maison-pet-randevu.ics takvim dosyası indirildi.");
  };

  useEffect(() => {
    const hasActionBar =
      mobileAppMode && (step === 1 || step === 2 || (step === 3 && !confirmedBooking));
    onBottomActionBarChange?.(hasActionBar);
  }, [mobileAppMode, step, confirmedBooking, onBottomActionBarChange]);

  useEffect(() => {
    return () => {
      onBottomActionBarChange?.(false);
    };
  }, [onBottomActionBarChange]);

  let assignedFirstAvailableRef = false;

  return (
    <div className="flex-1 min-w-0">
      <div
        className={`max-w-[960px] w-full mx-auto px-4 sm:px-6 flex flex-col ${
          mobileAppMode ? "py-4 gap-6" : "py-8 sm:py-12 gap-8"
        }`}
      >
        {/* Breadcrumb + Başlık */}
        {mobileAppMode ? (
          <h1
            id="booking-heading"
            ref={headingRef}
            tabIndex={-1}
            className="sr-only"
          >
            Randevu Al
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
                  Randevu Al
                </li>
              </ol>
            </nav>

            <h1
              id="booking-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
            >
              Randevu Al
            </h1>
          </header>
        )}

        {/* 3 Adımlı İlerleme Göstergesi */}
        <nav aria-label="Randevu adımları">
          <p className="sr-only">
            Adım {step} / 3: {STEP_LABELS[step]}
          </p>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {([1, 2, 3] as BookingStep[]).map((stepNum) => {
              const isCurrent = step === stepNum;
              const isCompleted = step > stepNum;
              return (
                <li
                  key={stepNum}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`min-h-[44px] px-4 py-2.5 border ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  } flex items-center gap-2.5 text-sm font-medium lining-nums ${
                    isCurrent
                      ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                      : isCompleted
                        ? "bg-[#EFECE6] text-[#1E2D24] border-[#1E2D24]/30"
                        : "bg-[#FAF8F5] text-[#55645B] border-[#E2DDD5]"
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 border border-current text-xs font-semibold shrink-0 ${
                      mobileAppMode ? "rounded-[8px]" : "rounded-[4px]"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      stepNum
                    )}
                  </span>
                  <span>{STEP_LABELS[stepNum]}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* ADIM 1: HİZMET & DOST */}
        {step === 1 && (
          <form
            onSubmit={handleStep1Next}
            noValidate
            aria-labelledby="step-1-heading"
            className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] flex flex-col gap-6 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            <h2
              id="step-1-heading"
              ref={stepHeadingRef}
              tabIndex={-1}
              className="font-display text-3xl font-semibold text-[#1E2D24] outline-none"
            >
              1. Hizmet &amp; Dost
            </h2>

            {/* Hizmet seçimi */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="booking-service"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Hizmet seçimi <span aria-hidden="true">*</span>
              </label>

              {validInitialService && selectedService && (
                <p
                  className={`text-sm font-medium text-[#1E2D24] bg-[#EFECE6] border border-[#E2DDD5] px-3.5 py-2 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  Seçilen hizmet: {selectedService.ad}
                </p>
              )}

              {plannedVaccine && (
                <p
                  className={`text-sm font-medium text-[#1E2D24] bg-[#EFECE6] border border-[#E2DDD5] px-3.5 py-2 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  Planlanan aşı: {plannedVaccine}
                </p>
              )}

              {symptomNote && (
                <p
                  className={`text-sm font-medium text-[#1E2D24] bg-[#EFECE6] border border-[#E2DDD5] px-3.5 py-2 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  Not: {symptomNote}
                </p>
              )}

              <select
                id="booking-service"
                ref={serviceSelectRef}
                value={serviceId}
                onChange={(e) => {
                  setServiceId(e.target.value);
                  if (step1Errors.service && e.target.value) {
                    setStep1Errors((prev) => ({ ...prev, service: undefined }));
                  }
                }}
                aria-invalid={Boolean(step1Errors.service)}
                aria-describedby={
                  step1Errors.service ? "booking-service-error" : undefined
                }
                className={`min-h-[44px] w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <option value="">Hizmet seçiniz</option>
                {MAISON.hizmetler.map((hizmet) => (
                  <option key={hizmet.id} value={hizmet.id}>
                    {hizmet.ad}
                  </option>
                ))}
              </select>

              {step1Errors.service && (
                <p
                  id="booking-service-error"
                  role="alert"
                  className="text-xs font-medium text-[#A33A22]"
                >
                  {step1Errors.service}
                </p>
              )}
            </div>

            {/* Kim için seçimi */}
            <div className="flex flex-col gap-2.5">
              <span
                id="booking-who-label"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Kim için randevu alıyorsunuz?
              </span>

              {aktifKullanici ? (
                <div
                  role="group"
                  aria-labelledby="booking-who-label"
                  className="flex flex-col gap-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {aktifKullanici.hayvanlar.map((petId) => {
                      const pet = MAISON.hayvanlar[petId];
                      if (!pet) return null;
                      const isSelected =
                        whoMode === "kayitli" && selectedOwnedPetId === petId;
                      return (
                        <button
                          key={petId}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectOwnedPet(petId)}
                          className={`min-h-[56px] px-4 py-3 text-left border flex flex-col justify-center transition-colors cursor-pointer ${
                            mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                          } ${
                            isSelected
                              ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                              : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                          }`}
                        >
                          <span className="text-sm font-semibold">
                            {pet.ad}
                          </span>
                          {" "}
                          <span
                            className={`text-xs ${
                              isSelected ? "text-[#FAF8F5]/85" : "text-[#3F4D44]"
                            }`}
                          >
                            {pet.tur} • Kayıtlı dostum
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      aria-pressed={whoMode === "yeni"}
                      onClick={() => handleSelectOtherWho("yeni")}
                      className={`min-h-[56px] px-4 py-3 text-left text-sm font-medium border transition-colors cursor-pointer ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      } ${
                        whoMode === "yeni"
                          ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                          : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                      }`}
                    >
                      Yeni sahiplendiğim dost
                    </button>

                    <button
                      type="button"
                      aria-pressed={whoMode === "sokak"}
                      onClick={() => handleSelectOtherWho("sokak")}
                      className={`min-h-[56px] px-4 py-3 text-left text-sm font-medium border transition-colors cursor-pointer ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      } ${
                        whoMode === "sokak"
                          ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                          : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                      }`}
                    >
                      Sokak hayvanı getiriyorum
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  role="group"
                  aria-labelledby="booking-who-label"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                >
                  <button
                    type="button"
                    aria-pressed={whoMode === "misafir"}
                    onClick={() => handleSelectOtherWho("misafir")}
                    className={`min-h-[56px] px-4 py-3 text-left text-sm font-medium border transition-colors cursor-pointer ${
                      mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                    } ${
                      whoMode === "misafir"
                        ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                        : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                    }`}
                  >
                    Dostum
                  </button>

                  <button
                    type="button"
                    aria-pressed={whoMode === "yeni"}
                    onClick={() => handleSelectOtherWho("yeni")}
                    className={`min-h-[56px] px-4 py-3 text-left text-sm font-medium border transition-colors cursor-pointer ${
                      mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                    } ${
                      whoMode === "yeni"
                        ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                        : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                    }`}
                  >
                    Yeni sahiplendiğim dost
                  </button>

                  <button
                    type="button"
                    aria-pressed={whoMode === "sokak"}
                    onClick={() => handleSelectOtherWho("sokak")}
                    className={`min-h-[56px] px-4 py-3 text-left text-sm font-medium border transition-colors cursor-pointer ${
                      mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                    } ${
                      whoMode === "sokak"
                        ? "bg-[#1E2D24] text-[#FAF8F5] border-[#1E2D24]"
                        : "bg-[#FAF8F5] text-[#1E2D24] border-[#E2DDD5] hover:bg-[#EFECE6]"
                    }`}
                  >
                    Sokak hayvanı getiriyorum
                  </button>
                </div>
              )}
            </div>

            {/* Sokak hayvanı acil uyarısı */}
            {whoMode === "sokak" && (
              <div
                className={`px-4 py-3 bg-[#EFECE6] border border-[#E2DDD5] text-sm text-[#1E2D24] ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                Yaralıysa veya acil bir durum varsa{" "}
                <a
                  href={`tel:${MAISON.klinik.telefon}`}
                  className="underline font-semibold text-[#1E2D24] inline-flex items-center min-h-[44px]"
                >
                  önce arayın
                </a>
                .
              </div>
            )}

            {/* Dostunuz: Kedi / Köpek */}
            <div className="flex flex-col gap-2">
              <span
                id="booking-pet-type-label"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Dostunuzun türü <span aria-hidden="true">*</span>
              </span>

              <div
                role="group"
                aria-labelledby="booking-pet-type-label"
                aria-describedby={
                  step1Errors.petType ? "booking-pet-type-error" : undefined
                }
                className="grid grid-cols-2 gap-3"
              >
                {(["Kedi", "Köpek"] as const).map((type, idx) => {
                  const isSelected = petType === type;
                  const isLocked = whoMode === "kayitli";
                  return (
                    <button
                      key={type}
                      ref={idx === 0 ? catButtonRef : undefined}
                      type="button"
                      disabled={isLocked}
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (isLocked) return;
                        setPetType(type);
                        if (step1Errors.petType) {
                          setStep1Errors((prev) => ({
                            ...prev,
                            petType: undefined,
                          }));
                        }
                      }}
                      className={`min-h-[56px] px-4 py-3 text-base font-medium transition-colors ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      } ${
                        isLocked ? "cursor-not-allowed" : "cursor-pointer"
                      } ${
                        isSelected
                          ? "bg-[#1E2D24] text-[#FAF8F5] border border-[#1E2D24]"
                          : "bg-[#FAF8F5] text-[#1E2D24] border border-[#E2DDD5] hover:bg-[#EFECE6] disabled:opacity-55 disabled:hover:bg-[#FAF8F5]"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              {whoMode === "kayitli" && (
                <p className="text-xs text-[#3F4D44]">
                  Kayıtlı dostunuzun türü ve adı otomatik dolduruldu;
                  değiştirilemez.
                </p>
              )}

              {step1Errors.petType && (
                <p
                  id="booking-pet-type-error"
                  role="alert"
                  className="text-xs font-medium text-[#A33A22]"
                >
                  {step1Errors.petType}
                </p>
              )}
            </div>

            {/* Dostunuzun adı */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="booking-pet-name"
                className="text-sm font-medium text-[#1E2D24]"
              >
                {whoMode === "kayitli"
                  ? "Dostunuzun adı"
                  : whoMode === "sokak"
                    ? "Hayvanın adı (isteğe bağlı)"
                    : "Dostunuzun adı (isteğe bağlı)"}
              </label>
              <input
                id="booking-pet-name"
                type="text"
                maxLength={50}
                readOnly={whoMode === "kayitli"}
                disabled={whoMode === "kayitli"}
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder={
                  whoMode === "sokak"
                    ? "Örn. Sarman (boşsa Sokak Kedisi / Köpeği yazılır)"
                    : "Örn. Fındık"
                }
                className={`min-h-[44px] w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 disabled:bg-[#EFECE6]/70 disabled:cursor-not-allowed ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              />
            </div>

            {/* Sokak hayvanı için konum / durum notu */}
            {whoMode === "sokak" && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="booking-stray-note"
                    className="text-sm font-medium text-[#1E2D24]"
                  >
                    Bulunduğu yer veya kısa durum notu (isteğe bağlı)
                  </label>
                  <span className="text-xs text-[#3F4D44] lining-nums tabular-nums">
                    {strayNote.length} / 200
                  </span>
                </div>
                <textarea
                  id="booking-stray-note"
                  rows={3}
                  maxLength={200}
                  value={strayNote}
                  onChange={(e) => setStrayNote(e.target.value.slice(0, 200))}
                  placeholder="Örn. Küçükdeniz Sahili park yanı, yürürken aksıyor"
                  className={`w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 resize-y ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                />
              </div>
            )}

            <div
              className={
                mobileAppMode
                  ? "fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 max-w-[600px] mx-auto z-20 bg-[#FAF8F5]/95 backdrop-blur-[4px] border-t sm:border-x border-[#E2DDD5] px-4 py-2.5 flex justify-end"
                  : "pt-2 flex justify-end"
              }
            >
              <button
                type="submit"
                className={`min-h-[48px] px-7 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                Devam
              </button>
            </div>
          </form>
        )}

        {/* ADIM 2: HEKİM, TARİH & SAAT */}
        {step === 2 && (
          <form
            onSubmit={handleStep2Next}
            noValidate
            aria-labelledby="step-2-heading"
            className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] flex flex-col gap-6 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            <h2
              id="step-2-heading"
              ref={stepHeadingRef}
              tabIndex={-1}
              className="font-display text-3xl font-semibold text-[#1E2D24] outline-none"
            >
              2. Hekim &amp; Saat
            </h2>

            {/* Hekim seçimi */}
            <div className="flex flex-col gap-2">
              <span
                id="booking-doctor-label"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Hekim tercihi
              </span>
              <div
                role="group"
                aria-labelledby="booking-doctor-label"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                <button
                  type="button"
                  aria-pressed={doctorId === "fark-etmez"}
                  onClick={() => setDoctorId("fark-etmez")}
                  className={`min-h-[48px] px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  } ${
                    doctorId === "fark-etmez"
                      ? "bg-[#1E2D24] text-[#FAF8F5] border border-[#1E2D24]"
                      : "bg-[#FAF8F5] text-[#1E2D24] border border-[#E2DDD5] hover:bg-[#EFECE6]"
                  }`}
                >
                  Fark Etmez
                </button>

                {MAISON.hekimler.map((hekim) => {
                  const isSelected = doctorId === hekim.id;
                  return (
                    <button
                      key={hekim.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setDoctorId(hekim.id)}
                      className={`min-h-[48px] px-4 py-2.5 text-left flex flex-col justify-center transition-colors cursor-pointer ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      } ${
                        isSelected
                          ? "bg-[#1E2D24] text-[#FAF8F5] border border-[#1E2D24]"
                          : "bg-[#FAF8F5] text-[#1E2D24] border border-[#E2DDD5] hover:bg-[#EFECE6]"
                      }`}
                    >
                      <span className="text-sm font-medium">{hekim.ad}</span>
                      {" "}
                      <span
                        className={`text-xs ${
                          isSelected ? "text-[#FAF8F5]/85" : "text-[#3F4D44]"
                        }`}
                      >
                        {hekim.unvan}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tarih seçimi */}
            <div className="flex flex-col gap-1.5 max-w-xs">
              <label
                htmlFor="booking-date"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Tarih <span aria-hidden="true">*</span>
              </label>
              <input
                id="booking-date"
                ref={dateInputRef}
                type="date"
                min={todayIso}
                value={selectedDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedDate(val);
                  const liveClock = getIstanbulClock();
                  setClock(liveClock);
                  if (
                    selectedTime &&
                    !getSlotAvailability(val, selectedTime, randevular, liveClock)
                      .isAvailable
                  ) {
                    setSelectedTime("");
                  }
                  if (step2Errors.date && val >= liveClock.todayIso) {
                    setStep2Errors((prev) => ({ ...prev, date: undefined }));
                  }
                }}
                aria-invalid={Boolean(step2Errors.date)}
                aria-describedby={
                  step2Errors.date ? "booking-date-error" : undefined
                }
                className={`min-h-[44px] px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] lining-nums tabular-nums ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              />
              {step2Errors.date && (
                <p
                  id="booking-date-error"
                  role="alert"
                  className="text-xs font-medium text-[#A33A22]"
                >
                  {step2Errors.date}
                </p>
              )}
            </div>

            {!todayHasAnySlot && (
              <div
                role="status"
                className={`px-4 py-3 bg-[#EFECE6] border border-[#E2DDD5] text-sm text-[#1E2D24] ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                Bugün için uygun saat kalmadı; yarın için seçim yapabilir ya da acil durumlarda 7/24 hattı arayabilirsiniz.
              </div>
            )}

            {/* Saat seçimi */}
            <div className="flex flex-col gap-3">
              <span
                id="booking-time-label"
                className="text-sm font-medium text-[#1E2D24]"
              >
                Saat seçimi <span aria-hidden="true">*</span>
              </span>

              <div
                role="group"
                aria-labelledby="booking-time-label"
                aria-describedby={
                  step2Errors.time ? "booking-time-error" : "out-of-hours-info"
                }
                className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2"
              >
                {MAISON.saatler.map((saat) => {
                  const { isFull, isOutOfHours, isAvailable } =
                    getSlotAvailability(selectedDate, saat, randevular, clock);
                  const isSelected = selectedTime === saat && isAvailable;

                  const attachFirstRef =
                    isAvailable && !assignedFirstAvailableRef;
                  if (attachFirstRef) {
                    assignedFirstAvailableRef = true;
                  }

                  if (isFull) {
                    return (
                      <button
                        key={saat}
                        type="button"
                        disabled
                        aria-disabled="true"
                        className={`min-h-[44px] px-2 py-1.5 bg-[#EFECE6]/60 border border-[#E2DDD5] text-[#55645B]/70 flex flex-col items-center justify-center leading-tight cursor-not-allowed opacity-65 lining-nums tabular-nums ${
                          mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                        }`}
                      >
                        <span className="text-sm line-through">{saat}</span>
                        {" "}
                        <span className="text-[0.6875rem]">Dolu</span>
                      </button>
                    );
                  }

                  if (isOutOfHours) {
                    return (
                      <button
                        key={saat}
                        type="button"
                        aria-disabled="true"
                        aria-label={`${saat}, poliklinik dışı saat, devre dışı`}
                        onClick={() => {
                          setOutOfHoursNotice(true);
                        }}
                        className={`min-h-[44px] px-2 py-1.5 bg-[#EFECE6]/50 border border-[#E2DDD5] text-[#55645B]/70 flex items-center justify-center text-sm cursor-not-allowed lining-nums tabular-nums ${
                          mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                        }`}
                      >
                        {saat}
                      </button>
                    );
                  }

                  return (
                    <button
                      key={saat}
                      ref={attachFirstRef ? firstAvailableTimeRef : undefined}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedTime(saat);
                        setOutOfHoursNotice(false);
                        if (step2Errors.time) {
                          setStep2Errors((prev) => ({ ...prev, time: undefined }));
                        }
                      }}
                      className={`min-h-[44px] px-2 py-2 text-sm font-medium transition-colors cursor-pointer lining-nums tabular-nums ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      } ${
                        isSelected
                          ? "bg-[#1E2D24] text-[#FAF8F5] border border-[#1E2D24]"
                          : "bg-[#FAF8F5] text-[#1E2D24] border border-[#E2DDD5] hover:bg-[#EFECE6]"
                      }`}
                    >
                      {saat}
                    </button>
                  );
                })}
              </div>

              {step2Errors.time && (
                <p
                  id="booking-time-error"
                  role="alert"
                  className="text-xs font-medium text-[#A33A22]"
                >
                  {step2Errors.time}
                </p>
              )}

              {outOfHoursNotice && (
                <p
                  role="alert"
                  className={`px-3.5 py-2.5 bg-[#EFECE6] border border-[#E2DDD5] text-xs font-medium text-[#1E2D24] ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  {MAISON.disSaatUyari}:{" "}
                  <a
                    href={`tel:${MAISON.klinik.telefon}`}
                    className="underline font-semibold lining-nums"
                  >
                    {MAISON.klinik.telefonGorunen}
                  </a>
                </p>
              )}

              {/* Sürekli görünen poliklinik dışı saat bilgilendirmesi */}
              <p
                id="out-of-hours-info"
                className="text-xs text-[#3F4D44] flex flex-wrap items-center gap-x-2 gap-y-1"
              >
                <span>{MAISON.disSaatUyari}:</span>
                <a
                  href={`tel:${MAISON.klinik.telefon}`}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 font-medium text-[#1E2D24] underline lining-nums tabular-nums ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{MAISON.klinik.telefonGorunen}</span>
                </a>
              </p>
            </div>

            <div
              className={
                mobileAppMode
                  ? "fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 max-w-[600px] mx-auto z-20 bg-[#FAF8F5]/95 backdrop-blur-[4px] border-t sm:border-x border-[#E2DDD5] px-4 py-2.5 flex items-center justify-between gap-3"
                  : "pt-2 flex flex-wrap items-center justify-between gap-3"
              }
            >
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`min-h-[48px] inline-flex items-center gap-2 px-6 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium transition-colors cursor-pointer ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Geri</span>
              </button>

              <button
                type="submit"
                className={`min-h-[48px] px-7 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                Devam
              </button>
            </div>
          </form>
        )}

        {/* ADIM 3: ONAY */}
        {step === 3 && !confirmedBooking && (
          <form
            onSubmit={handleConfirmSubmit}
            noValidate
            aria-labelledby="step-3-heading"
            className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] flex flex-col gap-6 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            <h2
              id="step-3-heading"
              ref={stepHeadingRef}
              tabIndex={-1}
              className="font-display text-3xl font-semibold text-[#1E2D24] outline-none"
            >
              3. Onay
            </h2>

            {/* 1) Özet kartı + Değiştir bağlantıları */}
            <div
              className={`bg-[#EFECE6]/55 border border-[#E2DDD5] px-4 sm:px-5 ${
                mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
              }`}
            >
              <dl className="divide-y divide-[#E2DDD5]">
                <div className="py-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5">
                  <dt className="col-start-1 row-start-1 text-xs text-[#3F4D44]">
                    Hizmet
                  </dt>
                  <dd className="col-start-1 col-end-3 row-start-1 row-end-3 grid grid-cols-subgrid grid-rows-subgrid items-center pointer-events-none">
                    <span className="col-start-1 row-start-2 text-sm font-medium text-[#1E2D24] min-w-0 pointer-events-auto">
                      {selectedService?.ad}
                    </span>
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={() => setStep(1)}
                      aria-label="Değiştir, hizmet seçimi"
                      className={`col-start-2 row-start-1 row-end-3 self-center pointer-events-auto min-h-[44px] px-3 text-xs font-medium text-[#1E2D24] underline hover:bg-[#EFECE6] shrink-0 cursor-pointer disabled:opacity-50 ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      }`}
                    >
                      Değiştir
                    </button>
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5">
                  <dt className="col-start-1 row-start-1 text-xs text-[#3F4D44]">
                    Dostunuz
                  </dt>
                  <dd className="col-start-1 col-end-3 row-start-1 row-end-3 grid grid-cols-subgrid grid-rows-subgrid items-center pointer-events-none">
                    <span className="col-start-1 row-start-2 text-sm font-medium text-[#1E2D24] min-w-0 pointer-events-auto">
                      {petType} • {resolvedPetName}
                      {patientTag ? ` (${patientTag})` : ""}
                    </span>
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={() => setStep(1)}
                      aria-label="Değiştir, dost seçimi"
                      className={`col-start-2 row-start-1 row-end-3 self-center pointer-events-auto min-h-[44px] px-3 text-xs font-medium text-[#1E2D24] underline hover:bg-[#EFECE6] shrink-0 cursor-pointer disabled:opacity-50 ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      }`}
                    >
                      Değiştir
                    </button>
                  </dd>
                </div>

                {symptomNote && (
                  <div className="py-3 flex flex-col gap-0.5 min-w-0">
                    <dt className="text-xs text-[#3F4D44]">Not</dt>
                    <dd className="text-sm font-medium text-[#1E2D24]">
                      {symptomNote}
                    </dd>
                  </div>
                )}

                {whoMode === "sokak" && strayNote.trim() && (
                  <div className="py-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5">
                    <dt className="col-start-1 row-start-1 text-xs text-[#3F4D44]">
                      Bulunduğu yer / durum notu
                    </dt>
                    <dd className="col-start-1 col-end-3 row-start-1 row-end-3 grid grid-cols-subgrid grid-rows-subgrid items-center pointer-events-none">
                      <span className="col-start-1 row-start-2 text-sm font-medium text-[#1E2D24] min-w-0 pointer-events-auto">
                        {strayNote.trim()}
                      </span>
                      <button
                        type="button"
                        disabled={isConfirming}
                        onClick={() => setStep(1)}
                        aria-label="Değiştir, durum notu"
                        className={`col-start-2 row-start-1 row-end-3 self-center pointer-events-auto min-h-[44px] px-3 text-xs font-medium text-[#1E2D24] underline hover:bg-[#EFECE6] shrink-0 cursor-pointer disabled:opacity-50 ${
                          mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                        }`}
                      >
                        Değiştir
                      </button>
                    </dd>
                  </div>
                )}

                <div className="py-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5">
                  <dt className="col-start-1 row-start-1 text-xs text-[#3F4D44]">
                    Hekim
                  </dt>
                  <dd className="col-start-1 col-end-3 row-start-1 row-end-3 grid grid-cols-subgrid grid-rows-subgrid items-center pointer-events-none">
                    <span className="col-start-1 row-start-2 text-sm font-medium text-[#1E2D24] min-w-0 pointer-events-auto">
                      {selectedDoctorLabel}
                    </span>
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={() => setStep(2)}
                      aria-label="Değiştir, hekim seçimi"
                      className={`col-start-2 row-start-1 row-end-3 self-center pointer-events-auto min-h-[44px] px-3 text-xs font-medium text-[#1E2D24] underline hover:bg-[#EFECE6] shrink-0 cursor-pointer disabled:opacity-50 ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      }`}
                    >
                      Değiştir
                    </button>
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5">
                  <dt className="col-start-1 row-start-1 text-xs text-[#3F4D44]">
                    Tarih
                  </dt>
                  <dd className="col-start-1 col-end-3 row-start-1 row-end-3 grid grid-cols-subgrid grid-rows-subgrid items-center pointer-events-none">
                    <span className="col-start-1 row-start-2 text-sm font-medium text-[#1E2D24] lining-nums tabular-nums min-w-0 pointer-events-auto">
                      {formatTurkishDateWithWeekday(selectedDate)}
                    </span>
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={() => setStep(2)}
                      aria-label="Değiştir, tarih seçimi"
                      className={`col-start-2 row-start-1 row-end-3 self-center pointer-events-auto min-h-[44px] px-3 text-xs font-medium text-[#1E2D24] underline hover:bg-[#EFECE6] shrink-0 cursor-pointer disabled:opacity-50 ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      }`}
                    >
                      Değiştir
                    </button>
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto] gap-x-2 gap-y-0.5">
                  <dt className="col-start-1 row-start-1 text-xs text-[#3F4D44]">
                    Saat
                  </dt>
                  <dd className="col-start-1 col-end-3 row-start-1 row-end-3 grid grid-cols-subgrid grid-rows-subgrid items-center pointer-events-none">
                    <span className="col-start-1 row-start-2 text-sm font-medium text-[#1E2D24] lining-nums tabular-nums min-w-0 pointer-events-auto">
                      {selectedTime}
                    </span>
                    <button
                      type="button"
                      disabled={isConfirming}
                      onClick={() => setStep(2)}
                      aria-label="Değiştir, saat seçimi"
                      className={`col-start-2 row-start-1 row-end-3 self-center pointer-events-auto min-h-[44px] px-3 text-xs font-medium text-[#1E2D24] underline hover:bg-[#EFECE6] shrink-0 cursor-pointer disabled:opacity-50 ${
                        mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                      }`}
                    >
                      Değiştir
                    </button>
                  </dd>
                </div>
              </dl>
            </div>

            {/* 2) Bilgi alanları */}
            <div className="flex flex-col gap-4">
              {whoMode === "sokak" && (
                <p className="text-xs font-medium text-[#3F4D44]">
                  Aşağıdaki ad ve telefon bilgileri hayvanı getiren kişinin
                  iletişim bilgisi olarak kaydedilir.
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-owner-name"
                  className="text-sm font-medium text-[#1E2D24]"
                >
                  {whoMode === "sokak"
                    ? "Adınız soyadınız (Hayvanı getiren kişi)"
                    : "Adınız soyadınız"}{" "}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="confirm-owner-name"
                  ref={ownerNameRef}
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  disabled={isConfirming}
                  value={ownerName}
                  onChange={(e) => {
                    setOwnerName(e.target.value);
                    if (step3Errors.ownerName && e.target.value.trim()) {
                      setStep3Errors((prev) => ({
                        ...prev,
                        ownerName: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(step3Errors.ownerName)}
                  aria-describedby={
                    step3Errors.ownerName
                      ? "confirm-owner-name-error"
                      : undefined
                  }
                  placeholder="Adınız ve soyadınız"
                  className={`min-h-[44px] w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 disabled:opacity-60 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                />
                {step3Errors.ownerName && (
                  <p
                    id="confirm-owner-name-error"
                    role="alert"
                    className="text-xs font-medium text-[#A33A22]"
                  >
                    {step3Errors.ownerName}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-owner-phone"
                  className="text-sm font-medium text-[#1E2D24]"
                >
                  {whoMode === "sokak"
                    ? "Telefon numaranız (Hayvanı getiren kişi)"
                    : "Telefon numaranız"}{" "}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="confirm-owner-phone"
                  ref={ownerPhoneRef}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  disabled={isConfirming}
                  value={ownerPhone}
                  onChange={(e) => {
                    setOwnerPhone(e.target.value);
                    if (
                      step3Errors.ownerPhone &&
                      e.target.value.replace(/\D/g, "").length >= 10
                    ) {
                      setStep3Errors((prev) => ({
                        ...prev,
                        ownerPhone: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(step3Errors.ownerPhone)}
                  aria-describedby={
                    step3Errors.ownerPhone
                      ? "confirm-owner-phone-error"
                      : undefined
                  }
                  placeholder="05XX XXX XX XX"
                  className={`min-h-[44px] w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 lining-nums tabular-nums disabled:opacity-60 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                />
                {step3Errors.ownerPhone && (
                  <p
                    id="confirm-owner-phone-error"
                    role="alert"
                    className="text-xs font-medium text-[#A33A22]"
                  >
                    {step3Errors.ownerPhone}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-pet-name"
                  className="text-sm font-medium text-[#1E2D24]"
                >
                  {whoMode === "kayitli" ? (
                    <>
                      Dostunuzun adı <span aria-hidden="true">*</span>
                    </>
                  ) : whoMode === "sokak" ? (
                    "Hayvanın adı (isteğe bağlı)"
                  ) : (
                    "Dostunuzun adı (isteğe bağlı)"
                  )}
                </label>
                <input
                  id="confirm-pet-name"
                  ref={confirmPetNameRef}
                  type="text"
                  maxLength={50}
                  readOnly={whoMode === "kayitli"}
                  disabled={isConfirming || whoMode === "kayitli"}
                  value={petName}
                  onChange={(e) => {
                    setPetName(e.target.value);
                    if (step3Errors.petName && e.target.value.trim()) {
                      setStep3Errors((prev) => ({
                        ...prev,
                        petName: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(step3Errors.petName)}
                  aria-describedby={
                    step3Errors.petName ? "confirm-pet-name-error" : undefined
                  }
                  placeholder={
                    whoMode === "sokak"
                      ? petType === "Kedi"
                        ? "Sokak Kedisi"
                        : "Sokak Köpeği"
                      : whoMode === "kayitli"
                        ? "Örn. Fındık"
                        : "Adı henüz yok"
                  }
                  className={`min-h-[44px] w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 disabled:bg-[#EFECE6]/70 disabled:opacity-75 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                />
                {whoMode !== "kayitli" && (
                  <p className="text-xs text-[#3F4D44]">
                    {whoMode === "sokak"
                      ? `Ad girilmezse "${
                          petType === "Kedi" ? "Sokak Kedisi" : "Sokak Köpeği"
                        }" olarak kaydedilir.`
                      : 'Ad girilmezse "Adı henüz yok" olarak kaydedilir.'}
                  </p>
                )}
                {step3Errors.petName && (
                  <p
                    id="confirm-pet-name-error"
                    role="alert"
                    className="text-xs font-medium text-[#A33A22]"
                  >
                    {step3Errors.petName}
                  </p>
                )}
              </div>
            </div>

            {/* 3) Yükleme durumu ve Randevuyu Onayla düğmesi */}
            {isConfirming && (
              <div
                className={`px-4 py-3.5 bg-[#EFECE6] border border-[#E2DDD5] flex items-center gap-3 text-sm font-medium text-[#1E2D24] ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <Loader2
                  className="w-5 h-5 shrink-0 motion-safe:animate-spin text-[#1E2D24]"
                  aria-hidden="true"
                />
                <span>İşleminiz güvenle tamamlanıyor...</span>
              </div>
            )}

            {mobileAppMode ? (
              <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 max-w-[600px] mx-auto z-20 bg-[#FAF8F5]/95 backdrop-blur-[4px] border-t sm:border-x border-[#E2DDD5] px-4 py-2.5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={() => setStep(2)}
                  className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium rounded-[12px] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Geri</span>
                </button>

                <button
                  type="submit"
                  disabled={isConfirming}
                  aria-disabled={isConfirming}
                  className="min-h-[48px] flex-1 px-5 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] disabled:opacity-60 disabled:cursor-not-allowed text-[#FAF8F5] text-sm font-semibold rounded-[12px] transition-colors cursor-pointer"
                >
                  Randevuyu Onayla
                </button>
              </div>
            ) : (
              <div className="pt-1 flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={isConfirming}
                  aria-disabled={isConfirming}
                  className="min-h-[56px] w-full px-6 py-3.5 bg-[#1E2D24] hover:bg-[#2B3E32] disabled:opacity-60 disabled:cursor-not-allowed text-[#FAF8F5] text-sm font-semibold rounded-[4px] transition-colors cursor-pointer"
                >
                  Randevuyu Onayla
                </button>

                <div className="flex justify-start">
                  <button
                    type="button"
                    disabled={isConfirming}
                    onClick={() => setStep(2)}
                    className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium rounded-[4px] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Geri</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        )}

        {/* 4) ONAY KARTI */}
        {step === 3 && confirmedBooking && (
          <section
            aria-labelledby="booking-confirmed-heading"
            className={`p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] flex flex-col gap-6 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            {toastMessage && (
              <div
                className={`px-4 py-3 bg-[#EFECE6] border border-[#2F6B45] text-sm font-medium text-[#1E2D24] ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                {toastMessage}
              </div>
            )}

            <div className="flex flex-col items-start gap-3">
              <CheckCircle2
                className="w-12 h-12 text-[#2F6B45]"
                aria-hidden="true"
              />
              <h2
                id="booking-confirmed-heading"
                ref={confirmedHeadingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2D24] outline-none"
              >
                Randevunuz alındı
              </h2>
              <p className="text-base text-[#1E2D24] lining-nums tabular-nums">
                {confirmedBooking.dostAdi} için{" "}
                {formatTurkishBookingDateTime(
                  confirmedBooking.tarih,
                  confirmedBooking.saat
                )}
              </p>
              <p className="text-sm text-[#55645B] lining-nums">
                Referans kodu:{" "}
                <span className="font-semibold text-[#1E2D24]">
                  {confirmedBooking.referansKodu}
                </span>
              </p>
            </div>

            <dl className="border-t border-[#E2DDD5] divide-y divide-[#E2DDD5]">
              <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 text-sm text-[#55645B]">Hizmet</dt>
                <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24]">
                  {confirmedBooking.hizmet}
                </dd>
              </div>
              <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 text-sm text-[#55645B]">Dostunuz</dt>
                <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24]">
                  {confirmedBooking.dostAdi} ({confirmedBooking.tur}
                  {confirmedBooking.etiket
                    ? ` • ${confirmedBooking.etiket}`
                    : ""}
                  )
                </dd>
              </div>
              {confirmedNote && (
                <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                  <dt className="sm:col-span-4 text-sm text-[#55645B]">Not</dt>
                  <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24]">
                    {confirmedNote}
                  </dd>
                </div>
              )}
              {confirmedBooking.durumNotu && (
                <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                  <dt className="sm:col-span-4 text-sm text-[#55645B]">
                    Durum / Konum Notu
                  </dt>
                  <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24]">
                    {confirmedBooking.durumNotu}
                  </dd>
                </div>
              )}
              <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 text-sm text-[#55645B]">Hekim</dt>
                <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24]">
                  {confirmedBooking.hekim}
                </dd>
              </div>
              <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 text-sm text-[#55645B]">
                  Tarih ve saat
                </dt>
                <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24] lining-nums tabular-nums">
                  {formatTurkishBookingDateTime(
                    confirmedBooking.tarih,
                    confirmedBooking.saat
                  )}
                </dd>
              </div>
              <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                <dt className="sm:col-span-4 text-sm text-[#55645B]">Telefon</dt>
                <dd className="sm:col-span-8 text-sm font-medium text-[#1E2D24] lining-nums tabular-nums">
                  {confirmedPhone}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium text-center transition-colors ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <span>WhatsApp ile Paylaş</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium text-center transition-colors cursor-pointer ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Takvime Ekle</span>
              </button>

              <a
                href={MAISON.klinik.yolTarifi}
                target="_blank"
                rel="noopener noreferrer"
                className={`min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium text-center transition-colors ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Yol Tarifi Al</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleResetForNewBooking}
                className={`min-h-[48px] inline-flex items-center justify-center px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium text-center transition-colors cursor-pointer ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                Yeni Randevu Al
              </button>

              <a
                href="#/"
                className={`min-h-[48px] inline-flex items-center justify-center px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#55645B] hover:text-[#1E2D24] border border-[#E2DDD5] text-sm font-medium text-center transition-colors ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                Ana Sayfaya Dön
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
