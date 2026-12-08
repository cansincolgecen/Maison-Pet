import React from "react";
import { ExternalLink, MessageSquare, Phone } from "lucide-react";
import MAISON from "../data";
import { ClinicLocationMapCard } from "./ClinicLocationMapCard";
import { SocialIconLinks } from "./SocialIconLinks";

interface ContactPageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  mobileAppMode?: boolean;
}

const EMERGENCY_WHATSAPP_URL = `${MAISON.klinik.whatsapp}?text=${encodeURIComponent(
  "Acil durum var, arayamıyorum. Konum: "
)}`;

export const ContactPage: React.FC<ContactPageProps> = ({
  headingRef,
  mobileAppMode = false,
}) => {

  return (
    <div className="flex-1 min-w-0">
      <div
        className={`max-w-[1200px] w-full mx-auto px-4 sm:px-6 flex flex-col ${
          mobileAppMode ? "py-4 gap-6" : "py-8 sm:py-12 gap-8"
        }`}
      >
        {/* 1) Breadcrumb + Başlık + Giriş */}
        {mobileAppMode ? (
          <h1
            id="contact-heading"
            ref={headingRef}
            tabIndex={-1}
            className="sr-only"
          >
            İletişim &amp; Konum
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
                  İletişim &amp; Konum
                </li>
              </ol>
            </nav>

            <h1
              id="contact-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
            >
              İletişim &amp; Konum
            </h1>
            <p className="mt-3 text-base text-[#55645B] leading-relaxed">
              Foça&apos;da, evinize yakın bir klinik.
            </p>
          </header>
        )}

        {/* 2) Acil çağrı kartı (sayfanın en üstünde, belirgin) */}
        <section aria-labelledby="emergency-card-heading">
          <div
            className={`p-6 sm:p-8 bg-[#EFECE6]/70 border border-[#E2DDD5] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            <div className="flex flex-col gap-1.5">
              <h2
                id="emergency-card-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2D24]"
              >
                7/24 Acil Hattı
              </h2>
              <p className="text-xl sm:text-2xl font-semibold text-[#1E2D24] lining-nums tabular-nums">
                {MAISON.klinik.telefonGorunen}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <a
                href={`tel:${MAISON.klinik.telefon}`}
                className={`min-h-[56px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#A8481F] hover:bg-[#943E1A] text-white text-sm font-semibold text-center shrink-0 transition-colors ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hemen Ara</span>
              </a>

              <a
                href={EMERGENCY_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`min-h-[56px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#A8481F] border border-[#A8481F] text-sm font-semibold text-center transition-colors ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Yazılı acil iletişim: WhatsApp ile yaz</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 3) Harita, Adres ve Çalışma Saatleri (masaüstünde en fazla 560 px harita yanında iletişim bilgileri) */}
        <section
          aria-label="Klinik iletişim bilgileri ve konum haritası"
          className={
            mobileAppMode
              ? "flex flex-col gap-6"
              : "grid grid-cols-1 lg:grid-cols-[minmax(0,560px)_1fr] gap-8 items-start"
          }
        >
          <div className="w-full max-w-[560px] order-2 lg:order-1">
            <ClinicLocationMapCard mobileAppMode={mobileAppMode} />
          </div>

          <dl className="order-1 lg:order-2 border-t border-[#E2DDD5] divide-y divide-[#E2DDD5]">
            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline">
              <dt className="sm:col-span-4 text-sm font-medium text-[#55645B]">
                Adres
              </dt>
              <dd className="sm:col-span-8 text-base text-[#1E2D24] lining-nums">
                {MAISON.klinik.adres}
              </dd>
            </div>

            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline">
              <dt className="sm:col-span-4 text-sm font-medium text-[#55645B]">
                Çalışma Saatleri
              </dt>
              <dd className="sm:col-span-8 flex flex-col gap-y-1.5 text-base text-[#1E2D24] lining-nums tabular-nums">
                <span>Poliklinik: {MAISON.klinik.poliklinik}</span>
                <span>Acil Müdahale: {MAISON.klinik.acil} Kesintisiz</span>
              </dd>
            </div>

            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center">
              <dt className="sm:col-span-4 text-sm font-medium text-[#55645B]">
                Telefon
              </dt>
              <dd className="sm:col-span-8">
                <a
                  href={`tel:${MAISON.klinik.telefon}`}
                  className={`min-h-[44px] inline-flex items-center text-base font-medium text-[#1E2D24] hover:underline lining-nums tabular-nums ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  {MAISON.klinik.telefonGorunen}
                </a>
              </dd>
            </div>

            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center">
              <dt className="sm:col-span-4 text-sm font-medium text-[#55645B]">
                E-posta
              </dt>
              <dd className="sm:col-span-8">
                <a
                  href={`mailto:${MAISON.klinik.eposta}`}
                  className={`min-h-[44px] inline-flex items-center text-base font-medium text-[#1E2D24] hover:underline break-all ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  {MAISON.klinik.eposta}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {/* 5) Bize ulaşın */}
        <section
          aria-labelledby="reach-us-heading"
          className="pt-6 border-t border-[#E2DDD5] flex flex-col gap-4"
        >
          <h2
            id="reach-us-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2D24]"
          >
            Bize Ulaşın
          </h2>

          <SocialIconLinks />
        </section>

        {/* 6) Alt koyu zeytin Randevu Al düğmesi */}
        <div className="pt-2 flex justify-start">
          <a
            href="#/randevu"
            className={`min-h-[56px] inline-flex items-center justify-center px-8 py-3.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium whitespace-nowrap transition-colors ${
              mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
            }`}
          >
            Randevu Al
          </a>
        </div>
      </div>
    </div>
  );
};
