import MAISON from "../data";

export const CLINIC_TIME_ZONE = "Europe/Istanbul";
export const BOOKING_LEAD_MINUTES = 60;

export interface IstanbulClock {
  todayIso: string;
  tomorrowIso: string;
  minutesSinceMidnight: number;
}

export function getIstanbulClock(now: Date = new Date()): IstanbulClock {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(now);
  const getPart = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "";

  const yearNum = Number(getPart("year"));
  const monthNum = Number(getPart("month"));
  const dayNum = Number(getPart("day"));
  const hourNum = Number(getPart("hour")) % 24;
  const minuteNum = Number(getPart("minute"));

  const todayIso = `${String(yearNum).padStart(4, "0")}-${String(monthNum).padStart(
    2,
    "0"
  )}-${String(dayNum).padStart(2, "0")}`;

  const nextUtc = new Date(Date.UTC(yearNum, monthNum - 1, dayNum + 1));
  const tomorrowIso = `${String(nextUtc.getUTCFullYear()).padStart(
    4,
    "0"
  )}-${String(nextUtc.getUTCMonth() + 1).padStart(2, "0")}-${String(
    nextUtc.getUTCDate()
  ).padStart(2, "0")}`;

  return {
    todayIso,
    tomorrowIso,
    minutesSinceMidnight: hourNum * 60 + minuteNum,
  };
}

export function timeToMinutes(saat: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(saat.trim());
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function isSlotPastLeadTime(
  dateIso: string,
  saat: string,
  clock: IstanbulClock
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return false;
  if (dateIso < clock.todayIso) return true;
  if (dateIso > clock.todayIso) return false;
  const slotMinutes = timeToMinutes(saat);
  if (slotMinutes < 0) return false;
  return slotMinutes < clock.minutesSinceMidnight + BOOKING_LEAD_MINUTES;
}

export function getSlotAvailability(
  dateIso: string,
  saat: string,
  bookedSlots: Array<{ tarih: string; saat: string }>,
  clock: IstanbulClock
): {
  isOutOfHours: boolean;
  isFull: boolean;
  isPastLeadTime: boolean;
  isAvailable: boolean;
} {
  const isOutOfHours = MAISON.disSaatler.includes(saat);
  const isBookedOrStaticFull =
    MAISON.doluSaatler.includes(saat) ||
    bookedSlots.some((r) => r.tarih === dateIso && r.saat === saat);
  const isPastLeadTime = isSlotPastLeadTime(dateIso, saat, clock);

  // Poliklinik saati içindeki geçmiş/60 dk altı saatler ile dolu saatler "Dolu" görünür.
  // Poliklinik dışı saatlerden geçmişte kalan ("08:30") da dolu kabul edilir; "22:30" klinik dışı uyarı düğmesi olarak kalır.
  const isFull =
    isBookedOrStaticFull || (!isOutOfHours && isPastLeadTime) || (isOutOfHours && isPastLeadTime && timeToMinutes(saat) < 12 * 60);

  return {
    isOutOfHours: isOutOfHours && !isFull,
    isFull,
    isPastLeadTime,
    isAvailable: !isOutOfHours && !isFull,
  };
}

export function hasAvailableSlotForDate(
  dateIso: string,
  bookedSlots: Array<{ tarih: string; saat: string }>,
  clock: IstanbulClock
): boolean {
  return MAISON.saatler.some(
    (saat) => getSlotAvailability(dateIso, saat, bookedSlots, clock).isAvailable
  );
}

function capitalizeTurkishWord(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLocaleUpperCase("tr-TR") + value.slice(1);
}

export function formatTurkishDateShort(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const [, yearStr, monthStr, dayStr] = match;
  const utcMidday = new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr), 12, 0, 0)
  );
  const parts = new Intl.DateTimeFormat("tr-TR", {
    timeZone: CLINIC_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(utcMidday);

  const day = parts.find((p) => p.type === "day")?.value ?? String(Number(dayStr));
  const month = capitalizeTurkishWord(
    parts.find((p) => p.type === "month")?.value ?? ""
  );
  const year = parts.find((p) => p.type === "year")?.value ?? yearStr;
  return `${day} ${month} ${year}`.trim();
}

export function formatTurkishDateWithWeekday(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const [, yearStr, monthStr, dayStr] = match;
  const utcMidday = new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr), 12, 0, 0)
  );
  const parts = new Intl.DateTimeFormat("tr-TR", {
    timeZone: CLINIC_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).formatToParts(utcMidday);

  const day = parts.find((p) => p.type === "day")?.value ?? String(Number(dayStr));
  const month = capitalizeTurkishWord(
    parts.find((p) => p.type === "month")?.value ?? ""
  );
  const year = parts.find((p) => p.type === "year")?.value ?? yearStr;
  const weekday = capitalizeTurkishWord(
    parts.find((p) => p.type === "weekday")?.value ?? ""
  );

  if (!month || !weekday) return formatTurkishDateShort(isoDate);
  return `${day} ${month} ${year}, ${weekday}`;
}

export function formatTurkishBookingDateTime(
  isoDate: string,
  saat: string
): string {
  return `${formatTurkishDateWithWeekday(isoDate)}, ${saat}`;
}
