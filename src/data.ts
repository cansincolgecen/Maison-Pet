/* Maison Pet Veteriner Kliniği: ortak örnek veri (sunucu yok, tüm veriler örnektir) */

export type GorselSlot =
  | "hero-klinik"
  | "hizmet-acil"
  | "hizmet-dahiliye"
  | "hizmet-cerrahi"
  | "hizmet-lab"
  | "hizmet-agiz"
  | "hizmet-kuafor"
  | "hizmet-otel"
  | "hizmet-eczane"
  | "ekip-burak"
  | "ekip-melis"
  | "ekip-kaan"
  | "ekip-ceren"
  | "ekip-oguzhan"
  | "ekip-seda"
  | "cihaz-1"
  | "cihaz-2"
  | "cihaz-3"
  | "pet-findik"
  | "pet-poyraz"
  | "pet-badem"
  | "pet-bulut"
  | "pet-cesur"
  | "pet-kaju"
  | "pet-zeytin";

export interface GorselKaydi {
  slot: GorselSlot;
  url: string | null;
  alt: string;
  aspect: "4/3" | "1/1";
  kategori: "klinik" | "hizmet" | "ekip" | "cihaz" | "hayvan";
}

export interface KlinikBilgisi {
  ad: string;
  slogan: string;
  altSlogan: string;
  adres: string;
  telefon: string;
  telefonGorunen: string;
  eposta: string;
  whatsapp: string;
  instagram: string;
  youtube: string;
  yolTarifi: string;
  poliklinik: string;
  acil: string;
  puan: number;
  yorumSayisi: number;
}

export type HizmetKategori = "Tümü" | "Acil" | "Muayene" | "Tanı" | "Tedavi" | "Bakım";

export interface HizmetKaydi {
  id: string;
  ad: string;
  kategori: Exclude<HizmetKategori, "Tümü">;
  ozet: string;
  gorselSlot: GorselSlot;
  gorselUrl: string | null;
  gorselAlt: string;
}

export interface HekimKaydi {
  id: string;
  ad: string;
  unvan: string;
  okul: string;
  gorselSlot: GorselSlot;
  gorselUrl: string | null;
  gorselAlt: string;
}

export interface TeknikerKaydi {
  id: string;
  ad: string;
  unvan: string;
  gorselSlot: GorselSlot;
  gorselUrl: string | null;
  gorselAlt: string;
}

export interface CihazKaydi {
  id: string;
  ad: string;
  ozet: string;
  gorselSlot: GorselSlot;
  gorselUrl: string | null;
  gorselAlt: string;
}

export interface AcilDurumKaydi {
  ad: string;
  not: string;
}

export interface KullaniciKaydi {
  id: string;
  ad: string;
  kullaniciAdi: string;
  sifre: string;
  hayvanlar: string[];
}

export interface AsiKaydi {
  ad: string;
  tarih: string;
  durum: string;
}

export interface GecmisKaydi {
  tarih: string;
  baslik: string;
  not: string;
}

export interface TahlilKaydi {
  tarih: string;
  ad: string;
  sonuc: string;
}

export interface RandevuKaydi {
  tarih: string;
  saat: string;
  hizmet: string;
  hekim: string;
}

export interface HayvanKaydi {
  ad: string;
  tur: "Kedi" | "Köpek";
  yas: string;
  cinsiyet: string;
  irk: string;
  kilo: string;
  cip: string;
  takip?: string;
  foto: GorselKaydi;
  asilar: AsiKaydi[];
  gecmis: GecmisKaydi[];
  tahliller: TahlilKaydi[];
  randevular: RandevuKaydi[];
}

export interface SssKaydi {
  s: string;
  c: string;
}

export interface YorumKaydi {
  ad: string;
  tur: "Kedi" | "Köpek";
  puan: number;
  metin: string;
}

export interface MaisonData {
  klinik: KlinikBilgisi;
  heroGorsel: GorselKaydi;
  gorseller: Record<GorselSlot, GorselKaydi>;
  hizmetler: HizmetKaydi[];
  hizmetKategorileri: HizmetKategori[];
  hekimler: HekimKaydi[];
  teknikerler: TeknikerKaydi[];
  cihazlar: CihazKaydi[];
  acilDurumlar: AcilDurumKaydi[];
  foçaUyari: string;
  saatler: string[];
  doluSaatler: string[];
  disSaatler: string[];
  disSaatUyari: string;
  kullanicilar: KullaniciKaydi[];
  hayvanlar: Record<string, HayvanKaydi>;
  sss: SssKaydi[];
  yorumlar: YorumKaydi[];
  yasal: string[];
}

export const GORSELLER: Record<GorselSlot, GorselKaydi> = {
  "hero-klinik": {
    slot: "hero-klinik",
    url: "/src/assets/images/hero_klinik_1796121717120.jpg",
    alt: "Maison Pet Veteriner Kliniği Foça bekleme salonunda oturan sahibi yanında dinlenen Golden Retriever köpek",
    aspect: "4/3",
    kategori: "klinik",
  },
  "hizmet-acil": {
    slot: "hizmet-acil",
    url: "/src/assets/images/hizmet_acil_1796121716791.jpg",
    alt: "Gece acil müdahale odasında tekir bir kediyi sakin şekilde muayene eden veteriner hekim",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-dahiliye": {
    slot: "hizmet-dahiliye",
    url: "/src/assets/images/hizmet_dahiliye_1796121717042.jpg",
    alt: "Aydınlık muayene odasında sakin bir British Shorthair kediyi kontrol eden veteriner hekim",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-cerrahi": {
    slot: "hizmet-cerrahi",
    url: "/src/assets/images/hizmet_cerrahi_1796122362231.jpg",
    alt: "Steril cerrahi müdahale odası, tavan ameliyat lambası ve düzenli cerrahi ekipman",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-lab": {
    slot: "hizmet-lab",
    url: "/src/assets/images/hizmet_lab_1796122363445.jpg",
    alt: "Klinik içi laboratuvar tezgahında otomatik kan analiz cihazı ve örnek tüpleri",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-agiz": {
    slot: "hizmet-agiz",
    url: "/src/assets/images/hizmet_agiz_1796122363874.jpg",
    alt: "Sakin bir Labrador köpeğin ağız ve diş sağlığını kontrol eden veteriner hekim",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-kuafor": {
    slot: "hizmet-kuafor",
    url: "/src/assets/images/hizmet_kuafor_1796122364675.jpg",
    alt: "Pet kuaför ve medikal banyo alanında beyaz tüylü bir köpeğin bakım süreci",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-otel": {
    slot: "hizmet-otel",
    url: "/src/assets/images/hizmet_otel_1796122364162.jpg",
    alt: "Butik pet otel odasında yumuşak battaniye üzerinde dinlenen kedi",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "hizmet-eczane": {
    slot: "hizmet-eczane",
    url: "/src/assets/images/hizmet_eczane_1796122364956.jpg",
    alt: "Veteriner eczane ve klinik beslenme danışmanlığı rafında düzenli mama ve ilaç kutuları",
    aspect: "4/3",
    kategori: "hizmet",
  },
  "ekip-burak": {
    slot: "ekip-burak",
    url: "/src/assets/images/ekip_burak_1796121717695.jpg",
    alt: "Vet. Hek. Burak Karaca portresi, beyaz klinik önlüğü ile",
    aspect: "1/1",
    kategori: "ekip",
  },
  "ekip-melis": {
    slot: "ekip-melis",
    url: "/src/assets/images/ekip_melis_1796121717389.jpg",
    alt: "Vet. Hek. Melis Aksoy portresi, beyaz klinik önlüğü ile",
    aspect: "1/1",
    kategori: "ekip",
  },
  "ekip-kaan": {
    slot: "ekip-kaan",
    url: "/src/assets/images/ekip_kaan_1796122503556.jpg",
    alt: "Vet. Hek. Kaan Öztürk portresi, beyaz klinik önlüğü ile",
    aspect: "1/1",
    kategori: "ekip",
  },
  "ekip-ceren": {
    slot: "ekip-ceren",
    url: "/src/assets/images/ekip_ceren_1796122503565.jpg",
    alt: "Vet. Sağ. Tek. Ceren Yıldız portresi, zeytin yeşili klinik forması ile",
    aspect: "1/1",
    kategori: "ekip",
  },
  "ekip-oguzhan": {
    slot: "ekip-oguzhan",
    url: "/src/assets/images/ekip_oguzhan_1796122503557.jpg",
    alt: "Vet. Sağ. Tek. Oğuzhan Demir portresi, zeytin yeşili klinik forması ile",
    aspect: "1/1",
    kategori: "ekip",
  },
  "ekip-seda": {
    slot: "ekip-seda",
    url: "/src/assets/images/ekip_seda_1796122503825.jpg",
    alt: "Vet. Sağ. Tek. Seda Korkmaz portresi, zeytin yeşili klinik forması ile",
    aspect: "1/1",
    kategori: "ekip",
  },
  "cihaz-1": {
    slot: "cihaz-1",
    url: "/src/assets/images/cihaz_1_1796121718051.jpg",
    alt: "Kliniğin görüntüleme odasında kurulu modern Dijital Röntgen Ünitesi",
    aspect: "4/3",
    kategori: "cihaz",
  },
  "cihaz-2": {
    slot: "cihaz-2",
    url: "/src/assets/images/cihaz_2_1796122505085.jpg",
    alt: "Muayene odasında monitörlü Renkli Doppler Ultrason cihazı",
    aspect: "4/3",
    kategori: "cihaz",
  },
  "cihaz-3": {
    slot: "cihaz-3",
    url: "/src/assets/images/cihaz_biyokimya_analizor_1796506750153.jpg",
    alt: "Laboratuvar tezgahında Otomatik Hemogram ve Biyokimya Analizörü",
    aspect: "4/3",
    kategori: "cihaz",
  },
  "pet-findik": {
    slot: "pet-findik",
    url: "/src/assets/images/pet_findik_1796193939672.jpg",
    alt: "Fındık, Kedi, Tekir",
    aspect: "1/1",
    kategori: "hayvan",
  },
  "pet-poyraz": {
    slot: "pet-poyraz",
    url: "/src/assets/images/pet_poyraz_1796193940384.jpg",
    alt: "Poyraz, Köpek, Golden Retriever",
    aspect: "1/1",
    kategori: "hayvan",
  },
  "pet-badem": {
    slot: "pet-badem",
    url: "/src/assets/images/pet_badem_1796193939930.jpg",
    alt: "Badem, Kedi, Scottish Fold",
    aspect: "1/1",
    kategori: "hayvan",
  },
  "pet-bulut": {
    slot: "pet-bulut",
    url: "/src/assets/images/pet_bulut_1796193940158.jpg",
    alt: "Bulut, Kedi, British Shorthair",
    aspect: "1/1",
    kategori: "hayvan",
  },
  "pet-cesur": {
    slot: "pet-cesur",
    url: "/src/assets/images/pet_cesur_1796194117377.jpg",
    alt: "Cesur, Köpek, Labrador Retriever",
    aspect: "1/1",
    kategori: "hayvan",
  },
  "pet-kaju": {
    slot: "pet-kaju",
    url: "/src/assets/images/pet_kaju_1796194118041.jpg",
    alt: "Kaju, Kedi, Yavru Kedi",
    aspect: "1/1",
    kategori: "hayvan",
  },
  "pet-zeytin": {
    slot: "pet-zeytin",
    url: "/src/assets/images/pet_zeytin_1796194118434.jpg",
    alt: "Zeytin, Köpek, French Bulldog",
    aspect: "1/1",
    kategori: "hayvan",
  },
};

export const MAISON: MaisonData = {
  klinik: {
    ad: "Maison Pet Veteriner Kliniği",
    slogan: "Sevgi En İyi Tedavidir.",
    altSlogan: "Foça'da Evinizin Sıcaklığında 7/24 Veteriner Hekimlik ve Acil Bakım.",
    adres: "İsmetpaşa Mah. Mersinaki Cad. No: 93, 35680 Foça / İzmir",
    telefon: "+905447429055",
    telefonGorunen: "0544 742 90 55",
    eposta: "iletisim@maisonpetfoca.com",
    whatsapp: "https://wa.me/905447429055",
    instagram: "https://www.instagram.com/maisonpetfoca",
    youtube: "https://www.youtube.com/@maisonpetfoca",
    yolTarifi:
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent("İsmetpaşa Mah. Mersinaki Cad. No: 93, 35680 Foça / İzmir"),
    poliklinik: "09:00–22:00",
    acil: "7/24",
    puan: 4.9,
    yorumSayisi: 412,
  },

  heroGorsel: GORSELLER["hero-klinik"],
  gorseller: GORSELLER,

  hizmetler: [
    {
      id: "acil",
      ad: "7/24 Acil Müdahale & Yoğun Bakım",
      kategori: "Acil",
      ozet: "Travma, zehirlenme, solunum güçlüğü ve nöbet için gece gündüz müdahale ve gözetim.",
      gorselSlot: "hizmet-acil",
      gorselUrl: GORSELLER["hizmet-acil"].url,
      gorselAlt: GORSELLER["hizmet-acil"].alt,
    },
    {
      id: "dahiliye",
      ad: "Dahiliye & Koruyucu Hekimlik",
      kategori: "Muayene",
      ozet: "Genel muayene, aşı takvimi, iç ve dış parazit programı, çip uygulaması.",
      gorselSlot: "hizmet-dahiliye",
      gorselUrl: GORSELLER["hizmet-dahiliye"].url,
      gorselAlt: GORSELLER["hizmet-dahiliye"].alt,
    },
    {
      id: "cerrahi",
      ad: "Cerrahi & Ortopedi",
      kategori: "Tedavi",
      ozet: "Kısırlaştırma, yumuşak doku ve eklem ameliyatları, ameliyat sonrası kontrol.",
      gorselSlot: "hizmet-cerrahi",
      gorselUrl: GORSELLER["hizmet-cerrahi"].url,
      gorselAlt: GORSELLER["hizmet-cerrahi"].alt,
    },
    {
      id: "lab",
      ad: "Laboratuvar & İleri Görüntüleme",
      kategori: "Tanı",
      ozet: "Kan tahlilleri, dijital röntgen ve renkli doppler ultrason aynı binada.",
      gorselSlot: "hizmet-lab",
      gorselUrl: GORSELLER["hizmet-lab"].url,
      gorselAlt: GORSELLER["hizmet-lab"].alt,
    },
    {
      id: "agiz",
      ad: "Ağız ve Diş Sağlığı",
      kategori: "Tedavi",
      ozet: "Diş taşı temizliği, ağız muayenesi ve diş eti takibi.",
      gorselSlot: "hizmet-agiz",
      gorselUrl: GORSELLER["hizmet-agiz"].url,
      gorselAlt: GORSELLER["hizmet-agiz"].alt,
    },
    {
      id: "kuafor",
      ad: "Pet Kuaför & Medikal Banyo",
      kategori: "Bakım",
      ozet: "Tüy bakımı, tıraş ve cilt sorunları için medikal şampuanlı banyo.",
      gorselSlot: "hizmet-kuafor",
      gorselUrl: GORSELLER["hizmet-kuafor"].url,
      gorselAlt: GORSELLER["hizmet-kuafor"].alt,
    },
    {
      id: "otel",
      ad: "Butik Pet Otel & Konaklama",
      kategori: "Bakım",
      ozet: "Kedi ve köpekler için ayrı odalarda, hekim gözetiminde konaklama.",
      gorselSlot: "hizmet-otel",
      gorselUrl: GORSELLER["hizmet-otel"].url,
      gorselAlt: GORSELLER["hizmet-otel"].alt,
    },
    {
      id: "eczane",
      ad: "Veteriner Eczane & Klinik Beslenme Danışmanlığı",
      kategori: "Muayene",
      ozet: "Reçeteli ilaçlar, mama seçimi ve hastalığa özel beslenme planı.",
      gorselSlot: "hizmet-eczane",
      gorselUrl: GORSELLER["hizmet-eczane"].url,
      gorselAlt: GORSELLER["hizmet-eczane"].alt,
    },
  ],
  hizmetKategorileri: ["Tümü", "Acil", "Muayene", "Tanı", "Tedavi", "Bakım"],

  hekimler: [
    {
      id: "burak",
      ad: "Vet. Hek. Burak Karaca",
      unvan: "Başhekim",
      okul: "Dokuz Eylül Üniversitesi",
      gorselSlot: "ekip-burak",
      gorselUrl: GORSELLER["ekip-burak"].url,
      gorselAlt: GORSELLER["ekip-burak"].alt,
    },
    {
      id: "melis",
      ad: "Vet. Hek. Melis Aksoy",
      unvan: "Veteriner Hekim",
      okul: "Dokuz Eylül Üniversitesi",
      gorselSlot: "ekip-melis",
      gorselUrl: GORSELLER["ekip-melis"].url,
      gorselAlt: GORSELLER["ekip-melis"].alt,
    },
    {
      id: "kaan",
      ad: "Vet. Hek. Kaan Öztürk",
      unvan: "Veteriner Hekim",
      okul: "Dokuz Eylül Üniversitesi",
      gorselSlot: "ekip-kaan",
      gorselUrl: GORSELLER["ekip-kaan"].url,
      gorselAlt: GORSELLER["ekip-kaan"].alt,
    },
  ],
  teknikerler: [
    {
      id: "ceren",
      ad: "Ceren Yıldız",
      unvan: "Veteriner Sağlık Teknikeri",
      gorselSlot: "ekip-ceren",
      gorselUrl: GORSELLER["ekip-ceren"].url,
      gorselAlt: GORSELLER["ekip-ceren"].alt,
    },
    {
      id: "oguzhan",
      ad: "Oğuzhan Demir",
      unvan: "Veteriner Sağlık Teknikeri",
      gorselSlot: "ekip-oguzhan",
      gorselUrl: GORSELLER["ekip-oguzhan"].url,
      gorselAlt: GORSELLER["ekip-oguzhan"].alt,
    },
    {
      id: "seda",
      ad: "Seda Korkmaz",
      unvan: "Veteriner Sağlık Teknikeri",
      gorselSlot: "ekip-seda",
      gorselUrl: GORSELLER["ekip-seda"].url,
      gorselAlt: GORSELLER["ekip-seda"].alt,
    },
  ],
  cihazlar: [
    {
      id: "cihaz-1",
      ad: "Dijital Röntgen Ünitesi",
      ozet: "Düşük dozlu, saniyeler içinde net görüntü.",
      gorselSlot: "cihaz-1",
      gorselUrl: GORSELLER["cihaz-1"].url,
      gorselAlt: GORSELLER["cihaz-1"].alt,
    },
    {
      id: "cihaz-2",
      ad: "Renkli Doppler Ultrason",
      ozet: "Kalp ve karın organlarının kan akışıyla birlikte incelenmesi.",
      gorselSlot: "cihaz-2",
      gorselUrl: GORSELLER["cihaz-2"].url,
      gorselAlt: GORSELLER["cihaz-2"].alt,
    },
    {
      id: "cihaz-3",
      ad: "Otomatik Hemogram & Biyokimya Analizörü",
      ozet: "Kan sonuçları klinik içinde, bekletmeden.",
      gorselSlot: "cihaz-3",
      gorselUrl: GORSELLER["cihaz-3"].url,
      gorselAlt: GORSELLER["cihaz-3"].alt,
    },
  ],

  acilDurumlar: [
    {
      ad: "Travma & Trafik Kazası",
      not: "Hayvanı hareket ettirmeyin; gerekirse düz bir zemine kaydırarak taşıyın. Kanayan yere temiz bezle hafifçe bastırın.",
    },
    {
      ad: "Zehirlenme Şüphesi",
      not: "Kusturmaya çalışmayın. Yediği maddenin ambalajını veya fotoğrafını yanınıza alın ve hemen arayın.",
    },
    {
      ad: "Solunum Güçlüğü",
      not: "Sakin ve serin bir ortamda tutun, boynunu sıkan tasmayı çıkarın. Ağzına bir şey vermeyin.",
    },
    {
      ad: "Akut Ağrı & Nöbet",
      not: "Nöbet sırasında elinizi ağzına sokmayın, çevresindeki sert eşyaları uzaklaştırın ve süreyi not edin.",
    },
  ],
  foçaUyari:
    "Foça'da bahar ve yaz aylarında kene ve sıcak çarpması riski artar. Şüphede aramaktan çekinmeyin.",

  /* Randevu */
  saatler: [
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
    "18:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
    "21:30",
    "22:00",
    "22:30",
  ],
  doluSaatler: ["09:30", "11:00", "14:30", "16:00", "19:30"],
  disSaatler: ["08:30", "22:30"],
  disSaatUyari: "Poliklinik dışı saatler için 7/24 Acil Hattını arayınız",

  /* Kullanıcılar ve hayvanlar (Yalnızca ödev demosu için örnek kullanıcı adı ve şifreler) */
  kullanicilar: [
    {
      id: "defne",
      ad: "Defne Arslan",
      kullaniciAdi: "kullanici1",
      sifre: "12345",
      hayvanlar: ["findik", "poyraz"],
    },
    {
      id: "emre",
      ad: "Emre Yılmazer",
      kullaniciAdi: "kullanici2",
      sifre: "12345",
      hayvanlar: ["badem", "bulut"],
    },
    {
      id: "gulsah",
      ad: "Gülşah Çetin",
      kullaniciAdi: "kullanici3",
      sifre: "12345",
      hayvanlar: ["cesur"],
    },
    {
      id: "tolga",
      ad: "Tolga Şahin",
      kullaniciAdi: "kullanici4",
      sifre: "12345",
      hayvanlar: ["kaju", "zeytin"],
    },
  ],
  hayvanlar: {
    findik: {
      ad: "Fındık",
      tur: "Kedi",
      yas: "3 Yaş",
      cinsiyet: "Dişi",
      irk: "Tekir",
      kilo: "4.1 kg",
      cip: "900182000514210",
      foto: GORSELLER["pet-findik"],
      asilar: [
        { ad: "Karma aşı (yıllık)", tarih: "2027-01-14", durum: "Yaklaşıyor" },
        { ad: "Kuduz aşısı", tarih: "2027-03-02", durum: "Planlandı" },
      ],
      gecmis: [
        { tarih: "2026-09-18", baslik: "Yıllık genel muayene", not: "Genel durum iyi, kilo stabil." },
      ],
      tahliller: [
        { tarih: "2026-09-18", ad: "Hemogram", sonuc: "Referans aralığında" },
      ],
      randevular: [
        {
          tarih: "2026-12-12",
          saat: "10:30",
          hizmet: "Dahiliye & Koruyucu Hekimlik",
          hekim: "Melis Aksoy",
        },
      ],
    },
    poyraz: {
      ad: "Poyraz",
      tur: "Köpek",
      yas: "5 Yaş",
      cinsiyet: "Erkek",
      irk: "Golden Retriever",
      kilo: "29.2 kg",
      cip: "900182000514288",
      foto: GORSELLER["pet-poyraz"],
      asilar: [
        { ad: "Karma aşı (yıllık)", tarih: "2026-12-20", durum: "Yaklaşıyor" },
        { ad: "İç-dış parazit uygulaması", tarih: "2027-01-10", durum: "Planlandı" },
      ],
      gecmis: [
        {
          tarih: "2026-10-05",
          baslik: "Kulak enfeksiyonu kontrolü",
          not: "Damla tedavisi tamamlandı, kontrol temiz.",
        },
        {
          tarih: "2026-06-11",
          baslik: "Diş taşı temizliği",
          not: "İşlem sorunsuz, ertesi gün kontrol yapıldı.",
        },
      ],
      tahliller: [
        { tarih: "2026-10-05", ad: "Biyokimya paneli", sonuc: "Referans aralığında" },
      ],
      randevular: [],
    },
    badem: {
      ad: "Badem",
      tur: "Kedi",
      yas: "2 Yaş",
      cinsiyet: "Erkek",
      irk: "Scottish Fold",
      kilo: "4.6 kg",
      cip: "900182000514317",
      foto: GORSELLER["pet-badem"],
      asilar: [{ ad: "Karma aşı (yıllık)", tarih: "2027-02-08", durum: "Planlandı" }],
      gecmis: [
        {
          tarih: "2026-08-22",
          baslik: "Kısırlaştırma sonrası kontrol",
          not: "Dikişler sorunsuz iyileşti.",
        },
      ],
      tahliller: [
        { tarih: "2026-08-10", ad: "Hemogram", sonuc: "Referans aralığında" },
      ],
      randevular: [],
    },
    bulut: {
      ad: "Bulut",
      tur: "Kedi",
      yas: "4 Yaş",
      cinsiyet: "Dişi",
      irk: "British Shorthair",
      kilo: "5.0 kg",
      cip: "900182000514325",
      foto: GORSELLER["pet-bulut"],
      asilar: [{ ad: "Kuduz aşısı", tarih: "2026-12-18", durum: "Yaklaşıyor" }],
      gecmis: [
        {
          tarih: "2026-07-30",
          baslik: "Genel muayene",
          not: "Diş eti kontrolü önerildi.",
        },
      ],
      tahliller: [],
      randevular: [
        {
          tarih: "2026-12-18",
          saat: "15:00",
          hizmet: "Dahiliye & Koruyucu Hekimlik",
          hekim: "Fark Etmez",
        },
      ],
    },
    cesur: {
      ad: "Cesur",
      tur: "Köpek",
      yas: "7 Yaş",
      cinsiyet: "Erkek",
      irk: "Labrador Retriever",
      kilo: "31.8 kg",
      cip: "900182000514339",
      takip: "Kronik eklem takibi",
      foto: GORSELLER["pet-cesur"],
      asilar: [{ ad: "Karma aşı (yıllık)", tarih: "2027-01-05", durum: "Yaklaşıyor" }],
      gecmis: [
        {
          tarih: "2026-10-27",
          baslik: "Eklem kontrolü",
          not: "Hareketlilik stabil, kilo kontrolü sürüyor.",
        },
        {
          tarih: "2026-05-14",
          baslik: "Dijital röntgen",
          not: "Eklemlerde izlenen değişiklik kayda alındı.",
        },
      ],
      tahliller: [
        {
          tarih: "2026-10-27",
          ad: "Böbrek ve karaciğer paneli",
          sonuc: "Referans aralığında",
        },
      ],
      randevular: [
        {
          tarih: "2027-01-05",
          saat: "11:30",
          hizmet: "Cerrahi & Ortopedi",
          hekim: "Kaan Öztürk",
        },
      ],
    },
    kaju: {
      ad: "Kaju",
      tur: "Kedi",
      yas: "4 Aylık",
      cinsiyet: "Yavru",
      irk: "Yavru Kedi",
      kilo: "1.9 kg",
      cip: "900182000514346",
      takip: "İlk aşı takvimi devam ediyor",
      foto: GORSELLER["pet-kaju"],
      asilar: [
        { ad: "İkinci karma aşı", tarih: "2026-12-09", durum: "Yaklaşıyor" },
        { ad: "Kuduz aşısı", tarih: "2027-01-06", durum: "Planlandı" },
      ],
      gecmis: [
        {
          tarih: "2026-11-11",
          baslik: "İlk muayene ve birinci aşı",
          not: "Genel durum iyi, parazit uygulaması yapıldı.",
        },
      ],
      tahliller: [],
      randevular: [
        {
          tarih: "2026-12-09",
          saat: "10:00",
          hizmet: "Dahiliye & Koruyucu Hekimlik",
          hekim: "Melis Aksoy",
        },
      ],
    },
    zeytin: {
      ad: "Zeytin",
      tur: "Köpek",
      yas: "2 Yaş",
      cinsiyet: "Dişi",
      irk: "French Bulldog",
      kilo: "11.4 kg",
      cip: "900182000514352",
      takip: "Dermatolojik takip",
      foto: GORSELLER["pet-zeytin"],
      asilar: [{ ad: "Karma aşı (yıllık)", tarih: "2027-02-21", durum: "Planlandı" }],
      gecmis: [
        {
          tarih: "2026-11-03",
          baslik: "Cilt kontrolü",
          not: "Kaşıntı azaldı, özel şampuan programı sürüyor.",
        },
      ],
      tahliller: [
        {
          tarih: "2026-11-03",
          ad: "Cilt kazıntısı incelemesi",
          sonuc: "Kontrol önerildi",
        },
      ],
      randevular: [
        {
          tarih: "2026-12-15",
          saat: "17:00",
          hizmet: "Pet Kuaför & Medikal Banyo",
          hekim: "Fark Etmez",
        },
      ],
    },
  },

  sss: [
    {
      s: "Randevusuz gelebilir miyim?",
      c: "Acil durumlarda randevusuz kabul ediyoruz. Muayene ve bakım için randevu almanız bekleme süresini kısaltır.",
    },
    {
      s: "Gece acil durumda ne yapmalıyım?",
      c: "7/24 hattı arayın. Yola çıkmadan önce hekimimiz size ne yapacağınızı söyler ve ekibi hazırlar.",
    },
    {
      s: "İlk aşı takvimi nasıl işliyor?",
      c: "Yavru kedi ve köpeklerde aşılar birkaç hafta arayla yapılır. Takvimi muayenede çıkarır, Hasta Paneli'nden takip edebilirsiniz.",
    },
    {
      s: "Konaklamada hangi bilgileri getirmeliyim?",
      c: "Güncel aşı kartı, kullandığı ilaçlar ve alıştığı mama yeterli. Kediler ve köpekler ayrı odalarda kalır.",
    },
    {
      s: "Tahlil sonuçlarına ne zaman ulaşırım?",
      c: "Temel kan tahlilleri klinik içinde yapıldığı için aynı gün çıkar. Sonuçlar Hasta Paneli'nde görünür.",
    },
  ],

  yorumlar: [
    {
      ad: "Selin K.",
      tur: "Kedi",
      puan: 5,
      metin: "Gece yarısı aradık, on dakika içinde kapıdaydılar. Kedimizin ilk korkusunu hekimimiz sakince geçirdi.",
    },
    {
      ad: "Murat A.",
      tur: "Köpek",
      puan: 5,
      metin: "Randevu saatine tam uydular, bekleme olmadı. Sonuçları ve yapılacakları net anlattılar.",
    },
    {
      ad: "Ayşe D.",
      tur: "Kedi",
      puan: 5,
      metin: "Kısırlaştırma sonrası kontrol için telefonla bile ilgilendiler. Klinik temiz ve çok sakin.",
    },
    {
      ad: "Hakan T.",
      tur: "Köpek",
      puan: 4,
      metin: "Yaz akşamları yoğun oluyor ama ekip hiç acele ettirmedi. Konaklama için de dönmeyi düşünüyoruz.",
    },
  ],

  yasal: [
    "KVKK Aydınlatma Metni",
    "Çerez Politikası",
    "Kullanım Koşulları",
    "TVHB Bilgilendirme Notu",
  ],
};

declare global {
  interface Window {
    MAISON?: MaisonData;
  }
}

if (typeof window !== "undefined") {
  window.MAISON = MAISON;
}

export default MAISON;
