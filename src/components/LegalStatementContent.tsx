import React from "react";
import MAISON from "../data";

export type LegalKey = "kvkk" | "cerez" | "kullanim" | "tvhb" | "erisilebilirlik";

export interface LegalItemMeta {
  label: string;
  mobileLabel: string;
  title: string;
  body?: string;
}

export const LEGAL_ITEMS: Record<LegalKey, LegalItemMeta> = {
  kvkk: {
    label: "KVKK",
    mobileLabel: "KVKK Aydınlatma Metni",
    title: "KVKK Aydınlatma Metni",
    body: "Maison Pet Veteriner Kliniği olarak hasta sahiplerimize ait iletişim bilgileri ve kedi/köpek hasta kayıtları, yalnızca klinik muayene, randevu planlama ve tedavi takibi amaçlarıyla 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında işlenir. Verileriniz açık rızanız veya yasal zorunluluklar dışında üçüncü taraflarla paylaşılmaz. Başvuru ve bilgi talepleriniz için kliniğimizle doğrudan iletişime geçebilirsiniz.",
  },
  cerez: {
    label: "Çerez",
    mobileLabel: "Çerez Politikası",
    title: "Çerez Politikası",
    body: "Bu web sitesinde yalnızca sayfa içi gezinme tercihlerinizi ve temel erişilebilirlik ayarlarınızı tarayıcınızda tutan zorunlu teknik veriler kullanılır. Reklam veya üçüncü taraf izleme çerezleri kullanılmaz. Tarayıcı ayarlarınızdan çerez tercihlerinizi dilediğiniz zaman yönetebilirsiniz.",
  },
  kullanim: {
    label: "Kullanım Koşulları",
    mobileLabel: "Kullanım Koşulları",
    title: "Kullanım Koşulları",
    body: "Sitede yer alan bilgilendirme metinleri ve randevu araçları kedi ve köpek sahiplerini genel olarak bilgilendirme amacı taşır, doğrudan veteriner hekim muayenesinin yerine geçmez. Acil sağlık durumlarında zaman kaybetmeden 7/24 acil hattımızı aramanız gerekir. Klinik iletişim kanalları üzerinden iletilen örnek veriler bilgilendirme niteliğindedir.",
  },
  tvhb: {
    label: "TVHB",
    mobileLabel: "TVHB Bilgilendirme Notu",
    title: "TVHB Bilgilendirme Notu",
    body: "Maison Pet Veteriner Kliniği, Türk Veteriner Hekimleri Birliği (TVHB) meslek etiği ve İzmir Veteriner Hekimleri Odası mevzuatına uygun olarak yalnızca kedi ve köpek sağlığı alanında hizmet vermektedir. Klinik uygulamalarımız yürürlükteki veteriner sağlık mevzuatı çerçevesinde hekim sorumluluğunda yürütülür.",
  },
  erisilebilirlik: {
    label: "Erişilebilirlik Beyanı",
    mobileLabel: "Erişilebilirlik Beyanı",
    title: "Erişilebilirlik Beyanı",
  },
};

export const LegalModalBody: React.FC<{ legalKey: LegalKey }> = ({
  legalKey,
}) => {
  if (legalKey !== "erisilebilirlik") {
    return (
      <p className="text-sm text-[#55645B] leading-relaxed">
        {LEGAL_ITEMS[legalKey].body}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4 text-sm text-[#55645B] leading-relaxed">
      <p>
        {MAISON.klinik.ad} olarak web sitemizi ve dijital hizmetlerimizi herkes
        için kolay kullanılabilir hale getirmeyi hedefliyoruz. Sitemizde ve
        uygulamamızda sunduğumuz başlıca erişilebilirlik özellikleri şunlardır:
      </p>

      <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[#1E2D24]">
        <li>
          <strong>Yazı boyutu ayarı:</strong> Arayüzü %100 ile %150 arasında
          ölçeklendirme.
        </li>
        <li>
          <strong>Yüksek kontrast modu:</strong> Saf beyaz zemin, siyah metin ve
          belirgin kenarlıklar.
        </li>
        <li>
          <strong>Okuma kolaylığı:</strong> Artırılmış satır ve harf aralığı ile
          düz sans-serif yazı tipi.
        </li>
        <li>
          <strong>Klavye ile kullanım:</strong> Tüm menü, form ve pencerelere
          Tab ve Esc tuşları ile tam erişim ve görünür odak halkası.
        </li>
        <li>
          <strong>Ekran okuyucu uyumu:</strong> Anlamlı başlık yapısı, görsel
          alt metinleri ve canlı durum duyuruları.
        </li>
        <li>
          <strong>Sesli okuma:</strong> Tarayıcısında Türkçe ses bulunan
          cihazlarda sayfa içeriğini sesli dinleme.
        </li>
        <li>
          <strong>Yazılı acil iletişim:</strong> İşitme veya konuşma güçlüğü
          yaşayan kullanıcılar için WhatsApp üzerinden tek dokunuşla yazılı acil
          iletişim.
        </li>
      </ul>

      <div className="pt-2 border-t border-[#E2DDD5] flex flex-col gap-1.5">
        <p className="font-semibold text-[#1E2D24]">
          Geri bildirim ve destek için bize ulaşın:
        </p>
        <p>
          E-posta:{" "}
          <a
            href={`mailto:${MAISON.klinik.eposta}`}
            className="min-h-[44px] inline-flex items-center font-medium text-[#1E2D24] underline"
          >
            {MAISON.klinik.eposta}
          </a>
        </p>
        <p>
          Telefon:{" "}
          <a
            href={`tel:${MAISON.klinik.telefon}`}
            className="min-h-[44px] inline-flex items-center font-medium text-[#1E2D24] underline lining-nums tabular-nums"
          >
            {MAISON.klinik.telefonGorunen}
          </a>
        </p>
      </div>
    </div>
  );
};
