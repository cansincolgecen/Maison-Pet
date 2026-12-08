import MAISON, { HayvanKaydi, KullaniciKaydi } from "../data";
import { formatTurkishDateShort, getIstanbulClock } from "../utils/bookingTime";

export type PendingAiTopic = "belirti" | "randevu" | "asi";

export interface AiActionLink {
  label: string;
  href: string;
  variant: "emergency" | "primary" | "secondary";
  external?: boolean;
}

export interface AiRuleResponse {
  text: string;
  quickReplies: string[];
  actions: AiActionLink[];
  nextPendingTopic: PendingAiTopic | null;
  nextPendingSymptomWord: string | null;
}

interface OwnedPetEntry {
  id: string;
  data: HayvanKaydi;
}

const MAIN_QUICK_REPLIES = [
  "Randevu almak istiyorum",
  "Acil bir durum var",
  "Konumu gönder",
  "Aşı takvimim",
];



export function normalizeTurkishText(input: string): string {
  return input
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function includesAny(normalized: string, phrases: string[]): boolean {
  return phrases.some((phrase) => normalized.includes(phrase));
}

function pickQuestionParticle(name: string): string {
  const lower = name.toLocaleLowerCase("tr-TR");
  const vowels = lower.match(/[aeıioöuü]/g);
  const lastVowel = vowels ? vowels[vowels.length - 1] : "a";
  if (lastVowel === "e" || lastVowel === "i") return "mi";
  if (lastVowel === "o" || lastVowel === "u") return "mu";
  if (lastVowel === "ö" || lastVowel === "ü") return "mü";
  return "mı";
}

function buildDisambiguationQuestion(pets: OwnedPetEntry[]): string {
  if (pets.length === 2) {
    const p1 = pets[0].data.ad;
    const p2 = pets[1].data.ad;
    return `Hangi dostunuz için? ${p1} ${pickQuestionParticle(p1)}, ${p2} ${pickQuestionParticle(p2)}?`;
  }
  const names = pets.map((p) => p.data.ad).join(", ");
  return `Hangi dostunuz için? (${names})`;
}

function findMentionedOwnedPet(
  normalized: string,
  pets: OwnedPetEntry[]
): OwnedPetEntry | null {
  const padded = ` ${normalized} `;
  for (const pet of pets) {
    const petNorm = normalizeTurkishText(pet.data.ad);
    if (
      petNorm &&
      (normalized === petNorm ||
        padded.includes(` ${petNorm} `) ||
        normalized.startsWith(`${petNorm} `) ||
        normalized.endsWith(` ${petNorm}`))
    ) {
      return pet;
    }
  }
  return null;
}

function findMentionedSpecies(normalized: string): "Kedi" | "Köpek" | null {
  if (
    includesAny(normalized, ["kedi", "kedim", "kedisi", "pisik", "yavru kedi"])
  ) {
    return "Kedi";
  }
  if (
    includesAny(normalized, ["kopek", "kopegim", "kopegi", "yavru kopek"])
  ) {
    return "Köpek";
  }
  return null;
}

const SYMPTOM_CANONICAL_MAP: Array<{ terms: string[]; label: string }> = [
  { terms: ["kusma", "kusuyor", "kustu"], label: "kusma" },
  { terms: ["ishal"], label: "ishal" },
  { terms: ["kasinti", "kasiniyor"], label: "kaşıntı" },
  { terms: ["topallama", "topalliyor", "aksiyor"], label: "topallama" },
  {
    terms: ["istahsizlik", "istahsiz", "mama yemiyor", "yemiyor"],
    label: "iştahsızlık",
  },
  { terms: ["oksuruk", "oksuruyor"], label: "öksürük" },
  {
    terms: ["gozde sulanma", "gozu sulaniyor", "goz akintisi"],
    label: "gözde sulanma",
  },
  { terms: ["halsizlik", "halsiz", "durgun"], label: "halsizlik" },
  { terms: ["hapsiriyor", "hapsirik"], label: "hapşırma" },
  { terms: ["atesi var", "ates"], label: "ateş" },
  { terms: ["titriyor"], label: "titreme" },
  { terms: ["belirti", "rahatsiz"], label: "belirti" },
];

function extractSymptomWord(normalized: string): string | null {
  for (const entry of SYMPTOM_CANONICAL_MAP) {
    if (includesAny(normalized, entry.terms)) {
      return entry.label;
    }
  }
  return null;
}

function buildPrefillBookingHref(options: {
  petId?: string;
  species?: "Kedi" | "Köpek";
  note?: string | null;
}): string {
  const params = new URLSearchParams();
  params.set("hizmet", "dahiliye");
  if (options.petId) {
    params.set("hayvan", options.petId);
  } else if (options.species) {
    params.set("tur", options.species);
  }
  if (options.note) {
    params.set("not", options.note);
  }
  return `#/randevu?${params.toString()}`;
}

const EMERGENCY_KEYWORDS = [
  "acil",
  "nefes alamiyor",
  "nefes almiyor",
  "nefes guclugu",
  "nefes darligi",
  "solunum guclugu",
  "solunum sikintisi",
  "boguluyor",
  "nobet",
  "kasilma",
  "havale",
  "kriz geciriyor",
  "zehir",
  "zehirlen",
  "zehirli",
  "fare zehri",
  "bocek ilaci",
  "camasir suyu",
  "araba carpmasi",
  "araba carpti",
  "arac carpti",
  "trafik kazasi",
  "kaza gecirdi",
  "yuksekten dustu",
  "balkondan dustu",
  "bayilma",
  "bayildi",
  "bilinc kaybi",
  "bilinci kapali",
  "uyanmiyor",
  "tepkisiz",
  "durmayan kanama",
  "kanama durmuyor",
  "cok kaniyor",
  "kan kaybi",
  "kanamasi var",
  "cok siddetli agri",
  "siddetli agri",
  "dayanilmaz agri",
  "surekli kusuyor",
  "surekli kusma",
];

const STRAY_OR_ADOPTED_KEYWORDS = [
  "sokak hayvani",
  "sokak kedisi",
  "sokak kopegi",
  "sokakta buldum",
  "sahipsiz",
  "yeni sahiplen",
  "yeni aldim",
  "yeni buldum",
  "baska bir dost",
];

const VACCINE_KEYWORDS = [
  "asi",
  "asilar",
  "asilari",
  "asisi",
  "takvim",
  "karma asi",
  "kuduz",
  "parazit",
];

const SYMPTOM_KEYWORDS = [
  "kusma",
  "kusuyor",
  "kustu",
  "ishal",
  "kasinti",
  "kasiniyor",
  "topallama",
  "topalliyor",
  "aksiyor",
  "istahsiz",
  "yemiyor",
  "mama yemiyor",
  "oksuruk",
  "oksuruyor",
  "gozde sulanma",
  "gozu sulaniyor",
  "goz akintisi",
  "halsiz",
  "halsizlik",
  "durgun",
  "hapsiriyor",
  "hapsirik",
  "belirti",
  "atesi var",
  "ates",
  "titriyor",
];

const BOOKING_KEYWORDS = [
  "randevu",
  "muayene",
  "kontrol",
  "gelmek istiyorum",
  "saat almak",
];

const LOCATION_KEYWORDS = [
  "konum",
  "adres",
  "nerede",
  "neredesiniz",
  "yol tarifi",
  "harita",
  "calisma saat",
  "kacta acik",
  "kaca kadar",
  "saat kacta",
  "poliklinik saat",
  "telefon numara",
];

const MY_PETS_KEYWORDS = [
  "hayvanlarim",
  "dostlarim",
  "kedilerim",
  "kopeklerim",
  "ben kimim",
  "hesabim",
  "kayitli dost",
  "hangi hayvan",
  "kiminle giris",
];

const GREETING_KEYWORDS = [
  "merhaba",
  "selam",
  "gunaydin",
  "iyi gunler",
  "iyi aksamlar",
  "hos bulduk",
];

const THANKS_KEYWORDS = [
  "tesekkur",
  "sag ol",
  "sagol",
  "eyvallah",
  "kolay gelsin",
];

function buildEmergencyResponse(): AiRuleResponse {
  return {
    text: `Bu bir acil durum olabilir. Lütfen hemen 7/24 hattı arayın: ${MAISON.klinik.telefonGorunen}. Yola çıkmadan hekimimiz sizi yönlendirir.`,
    quickReplies: ["Konumu gönder"],
    actions: [
      {
        label: "Acil Ara",
        href: `tel:${MAISON.klinik.telefon}`,
        variant: "emergency",
      },
    ],
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}

function buildLocationResponse(): AiRuleResponse {
  const shareText = `${MAISON.klinik.ad}, ${MAISON.klinik.adres}\n${MAISON.klinik.yolTarifi}`;
  const whatsappLocationUrl = `https://wa.me/?text=${encodeURIComponent(
    shareText
  )}`;

  return {
    text: `${MAISON.klinik.adres}. Poliklinik ${MAISON.klinik.poliklinik}, acil müdahale ${MAISON.klinik.acil}. Adresi istediğiniz kişiye gönderebilirsiniz.`,
    quickReplies: ["Randevu almak istiyorum", "Acil bir durum var"],
    actions: [
      {
        label: "Konumu WhatsApp ile Paylaş",
        href: whatsappLocationUrl,
        variant: "primary",
        external: true,
      },
      {
        label: "Haritada Yol Tarifi Aç",
        href: MAISON.klinik.yolTarifi,
        variant: "secondary",
        external: true,
      },
    ],
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}

function buildStrayOrAdoptedResponse(): AiRuleResponse {
  return {
    text: `Randevuda 'Yeni sahiplendiğim dost' veya 'Sokak hayvanı getiriyorum' seçeneğini kullanabilirsiniz. Yaralıysa önce arayın: ${MAISON.klinik.telefonGorunen}.`,
    quickReplies: ["Konumu gönder", "Acil bir durum var"],
    actions: [
      {
        label: "Randevu Sayfasına Git",
        href: "#/randevu",
        variant: "primary",
      },
    ],
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}

function buildSymptomResponse(options: {
  subjectLabel: string;
  petId?: string;
  species?: "Kedi" | "Köpek";
  symptomWord: string | null;
}): AiRuleResponse {
  return {
    text: `${options.subjectLabel} için belirtiyi not aldım. Nedenini buradan söyleyemem, bunun için hekim muayenesi gerekir. Randevu alabilirsiniz. Nefes almada güçlük, bayılma, nöbet veya sürekli kusma olursa hemen arayın.`,
    quickReplies: ["Randevu almak istiyorum"],
    actions: [
      {
        label: "Randevuyu Önceden Doldur",
        href: buildPrefillBookingHref({
          petId: options.petId,
          species: options.species,
          note: options.symptomWord,
        }),
        variant: "primary",
      },
      {
        label: "Acil Ara",
        href: `tel:${MAISON.klinik.telefon}`,
        variant: "emergency",
      },
    ],
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}

function buildBookingReadyResponse(options: {
  subjectLabel: string;
  petId?: string;
  species?: "Kedi" | "Köpek";
}): AiRuleResponse {
  return {
    text: `${options.subjectLabel} için randevu oluşturabilirsiniz.`,
    quickReplies: ["Konumu gönder", "Aşı takvimim"],
    actions: [
      {
        label: "Randevuyu Önceden Doldur",
        href: buildPrefillBookingHref({
          petId: options.petId,
          species: options.species,
        }),
        variant: "primary",
      },
    ],
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}

function buildVaccineResponseForPet(pet: OwnedPetEntry): AiRuleResponse {
  if (pet.data.asilar.length === 0) {
    return {
      text: `${pet.data.ad} için planlanmış aşı görünmüyor. Dilerseniz muayene veya aşı planlaması için randevu alabilirsiniz.`,
      quickReplies: ["Randevu almak istiyorum", "Konumu gönder"],
      actions: [
        {
          label: "Randevuyu Önceden Doldur",
          href: buildPrefillBookingHref({ petId: pet.id }),
          variant: "primary",
        },
      ],
      nextPendingTopic: null,
      nextPendingSymptomWord: null,
    };
  }

  const sorted = [...pet.data.asilar].sort((a, b) =>
    a.tarih.localeCompare(b.tarih)
  );
  const lines = sorted.map(
    (asi) =>
      `• ${asi.ad}: ${formatTurkishDateShort(asi.tarih)} (${asi.durum})`
  );

  const firstUpcoming = sorted.find((asi) => asi.durum === "Yaklaşıyor");
  const todayIso = getIstanbulClock().todayIso;
  const actions: AiActionLink[] = [];

  if (firstUpcoming) {
    const prefillDate =
      firstUpcoming.tarih >= todayIso ? firstUpcoming.tarih : todayIso;
    const vaccineHref = `#/randevu?hizmet=dahiliye&hayvan=${encodeURIComponent(
      pet.id
    )}&tarih=${encodeURIComponent(prefillDate)}&asi=${encodeURIComponent(
      firstUpcoming.ad
    )}`;

    actions.push({
      label: "Aşı Randevusu Planla",
      href: vaccineHref,
      variant: "primary",
    });
  }

  return {
    text: `${pet.data.ad} için aşı takvimi:\n${lines.join("\n")}`,
    quickReplies: ["Randevu almak istiyorum", "Konumu gönder"],
    actions,
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}

export function evaluateMaisonAiMessage(params: {
  rawInput: string;
  aktifKullanici: KullaniciKaydi | null;
  pendingTopic: PendingAiTopic | null;
  pendingSymptomWord: string | null;
}): AiRuleResponse {
  const { rawInput, aktifKullanici, pendingTopic, pendingSymptomWord } = params;
  const normalized = normalizeTurkishText(rawInput);

  const userPets: OwnedPetEntry[] = aktifKullanici
    ? aktifKullanici.hayvanlar
        .map((id) => ({ id, data: MAISON.hayvanlar[id] }))
        .filter((p): p is OwnedPetEntry => Boolean(p.data))
    : [];

  // 1) Acil işaretler her zaman en yüksek önceliktedir (Randevuyu Önceden Doldur eklenmez)
  if (includesAny(normalized, EMERGENCY_KEYWORDS)) {
    return buildEmergencyResponse();
  }

  // 7) Sokak hayvanı / yeni sahiplenme veya "Başka bir dost" seçimi
  if (includesAny(normalized, STRAY_OR_ADOPTED_KEYWORDS)) {
    return buildStrayOrAdoptedResponse();
  }

  const mentionedPet = aktifKullanici
    ? findMentionedOwnedPet(normalized, userPets)
    : null;
  const mentionedSpecies = findMentionedSpecies(normalized);
  const extractedSymptom = extractSymptomWord(normalized);

  const hasExplicitNewIntent = includesAny(normalized, [
    ...VACCINE_KEYWORDS,
    ...SYMPTOM_KEYWORDS,
    ...BOOKING_KEYWORDS,
    ...LOCATION_KEYWORDS,
    ...MY_PETS_KEYWORDS,
  ]);

  // Bekleyen konu varsa ve kullanıcı doğrudan hayvan/tür cevabı verdiyse konuya devam et
  if (pendingTopic && !hasExplicitNewIntent) {
    if (aktifKullanici && mentionedPet) {
      if (pendingTopic === "belirti") {
        return buildSymptomResponse({
          subjectLabel: mentionedPet.data.ad,
          petId: mentionedPet.id,
          symptomWord: pendingSymptomWord,
        });
      }
      if (pendingTopic === "randevu") {
        return buildBookingReadyResponse({
          subjectLabel: mentionedPet.data.ad,
          petId: mentionedPet.id,
        });
      }
      if (pendingTopic === "asi") {
        return buildVaccineResponseForPet(mentionedPet);
      }
    }

    if (!aktifKullanici && mentionedSpecies) {
      if (pendingTopic === "belirti") {
        return buildSymptomResponse({
          subjectLabel: `${mentionedSpecies} dostunuz`,
          species: mentionedSpecies,
          symptomWord: pendingSymptomWord,
        });
      }
      if (pendingTopic === "randevu") {
        return buildBookingReadyResponse({
          subjectLabel: `${mentionedSpecies} dostunuz`,
          species: mentionedSpecies,
        });
      }
    }
  }

  // 4) Aşı takvimi
  if (includesAny(normalized, VACCINE_KEYWORDS)) {
    if (!aktifKullanici) {
      return {
        text: "Aşı takvimini görmek için giriş yapmanız gerekir. Giriş yapmadan da randevu alabilirsiniz.",
        quickReplies: ["Konumu gönder"],
        actions: [
          {
            label: "Giriş Yap",
            href: "#/panel",
            variant: "primary",
          },
          {
            label: "Giriş yapmadan Randevu Al",
            href: "#/randevu",
            variant: "secondary",
          },
        ],
        nextPendingTopic: null,
        nextPendingSymptomWord: null,
      };
    }

    if (mentionedPet) {
      return buildVaccineResponseForPet(mentionedPet);
    }

    if (userPets.length === 1) {
      return buildVaccineResponseForPet(userPets[0]);
    }

    if (userPets.length > 1) {
      return {
        text: buildDisambiguationQuestion(userPets),
        quickReplies: [...userPets.map((p) => p.data.ad), "Başka bir dost"],
        actions: [],
        nextPendingTopic: "asi",
        nextPendingSymptomWord: null,
      };
    }

    return {
      text: "Hesabınızda kayıtlı dost görünmüyor. Dilerseniz randevu alabilirsiniz.",
      quickReplies: ["Konumu gönder"],
      actions: [
        {
          label: "Randevu Sayfasına Git",
          href: "#/randevu",
          variant: "primary",
        },
      ],
      nextPendingTopic: null,
      nextPendingSymptomWord: null,
    };
  }

  // 2) Hafif veya orta belirtiler
  if (includesAny(normalized, SYMPTOM_KEYWORDS)) {
    const symptomLabel = extractedSymptom ?? "belirti";

    if (aktifKullanici) {
      if (mentionedPet) {
        return buildSymptomResponse({
          subjectLabel: mentionedPet.data.ad,
          petId: mentionedPet.id,
          symptomWord: symptomLabel,
        });
      }
      if (userPets.length === 1) {
        return buildSymptomResponse({
          subjectLabel: userPets[0].data.ad,
          petId: userPets[0].id,
          symptomWord: symptomLabel,
        });
      }
      if (userPets.length > 1) {
        return {
          text: buildDisambiguationQuestion(userPets),
          quickReplies: [...userPets.map((p) => p.data.ad), "Başka bir dost"],
          actions: [],
          nextPendingTopic: "belirti",
          nextPendingSymptomWord: symptomLabel,
        };
      }
    }

    if (mentionedSpecies) {
      return buildSymptomResponse({
        subjectLabel: `${mentionedSpecies} dostunuz`,
        species: mentionedSpecies,
        symptomWord: symptomLabel,
      });
    }

    return {
      text: "Dostunuz kedi mi köpek mi?",
      quickReplies: ["Kedi", "Köpek"],
      actions: [],
      nextPendingTopic: "belirti",
      nextPendingSymptomWord: symptomLabel,
    };
  }

  // 3) Randevu isteği
  if (includesAny(normalized, BOOKING_KEYWORDS)) {
    if (aktifKullanici) {
      if (mentionedPet) {
        return buildBookingReadyResponse({
          subjectLabel: mentionedPet.data.ad,
          petId: mentionedPet.id,
        });
      }
      if (userPets.length === 1) {
        return buildBookingReadyResponse({
          subjectLabel: userPets[0].data.ad,
          petId: userPets[0].id,
        });
      }
      if (userPets.length > 1) {
        return {
          text: buildDisambiguationQuestion(userPets),
          quickReplies: [...userPets.map((p) => p.data.ad), "Başka bir dost"],
          actions: [],
          nextPendingTopic: "randevu",
          nextPendingSymptomWord: null,
        };
      }
    }

    if (mentionedSpecies) {
      return buildBookingReadyResponse({
        subjectLabel: `${mentionedSpecies} dostunuz`,
        species: mentionedSpecies,
      });
    }

    return {
      text: "Dostunuz kedi mi köpek mi?",
      quickReplies: ["Kedi", "Köpek"],
      actions: [],
      nextPendingTopic: "randevu",
      nextPendingSymptomWord: null,
    };
  }

  // 5) Konum, adres, saat
  if (includesAny(normalized, LOCATION_KEYWORDS)) {
    return buildLocationResponse();
  }

  // 6) Hayvanlarım / ben kimim
  if (includesAny(normalized, MY_PETS_KEYWORDS)) {
    if (!aktifKullanici) {
      return {
        text: "Giriş yapmadığınız için dostlarınızı göremiyorum.",
        quickReplies: ["Konumu gönder"],
        actions: [
          {
            label: "Giriş Yap",
            href: "#/panel",
            variant: "primary",
          },
          {
            label: "Giriş yapmadan Randevu Al",
            href: "#/randevu",
            variant: "secondary",
          },
        ],
        nextPendingTopic: null,
        nextPendingSymptomWord: null,
      };
    }

    const petSummary = userPets
      .map((p) => `${p.data.ad} (${p.data.tur})`)
      .join(", ");
    return {
      text: `${aktifKullanici.ad} hesabında kayıtlı dostlarınız: ${petSummary}.`,
      quickReplies: ["Aşı takvimim", "Randevu almak istiyorum"],
      actions: [],
      nextPendingTopic: null,
      nextPendingSymptomWord: null,
    };
  }

  // 8) Selam, teşekkür
  if (includesAny(normalized, THANKS_KEYWORDS)) {
    return {
      text: "Rica ederim. Randevu, aşı takvimi veya klinik bilgileri konusunda yardımcı olabilirim.",
      quickReplies: MAIN_QUICK_REPLIES,
      actions: [],
      nextPendingTopic: null,
      nextPendingSymptomWord: null,
    };
  }

  if (includesAny(normalized, GREETING_KEYWORDS)) {
    return {
      text: "Merhaba. Randevu, aşı takvimi, belirti yönlendirmesi veya konum konusunda yardımcı olabilirim.",
      quickReplies: MAIN_QUICK_REPLIES,
      actions: [],
      nextPendingTopic: null,
      nextPendingSymptomWord: null,
    };
  }

  // Eğer giriş yapmış kullanıcı doğrudan tek kelime kendi hayvanının adını yazdıysa
  if (aktifKullanici && mentionedPet) {
    return {
      text: `${mentionedPet.data.ad} (${mentionedPet.data.tur}, ${mentionedPet.data.yas}, ${mentionedPet.data.irk}) için randevu veya aşı takvimi konusunda yardımcı olabilirim.`,
      quickReplies: ["Aşı takvimim", "Randevu almak istiyorum"],
      actions: [
        {
          label: "Randevuyu Önceden Doldur",
          href: buildPrefillBookingHref({ petId: mentionedPet.id }),
          variant: "primary",
        },
      ],
      nextPendingTopic: null,
      nextPendingSymptomWord: null,
    };
  }

  // 9) Anlaşılmayan mesaj
  return {
    text: "Bunu tam anlayamadım. Randevu, aşı takvimi, belirti veya konum hakkında yazabilirsiniz. Acil bir durumsa lütfen arayın.",
    quickReplies: MAIN_QUICK_REPLIES,
    actions: [],
    nextPendingTopic: null,
    nextPendingSymptomWord: null,
  };
}
