import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ExternalLink, MessageSquare, Phone, X } from "lucide-react";
import MAISON, { HizmetKaydi, HizmetKategori } from "../data";
import { AccessibleModal } from "./AccessibilityPrimitives";
import { SafeImage } from "./SafeImage";

const EMERGENCY_WHATSAPP_URL = `${MAISON.klinik.whatsapp}?text=${encodeURIComponent(
  "Acil durum var, arayamıyorum. Konum: "
)}`;

interface ServicesPageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAnnounce: (message: string) => void;
  mobileAppMode?: boolean;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  headingRef,
  onAnnounce,
  mobileAppMode = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<HizmetKategori>("Tümü");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [activeServiceSheet, setActiveServiceSheet] =
    useState<HizmetKaydi | null>(null);

  const sheetDialogRef = useRef<HTMLDivElement>(null);
  const sheetCloseButtonRef = useRef<HTMLButtonElement>(null);
  const serviceCardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastOpenedServiceIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!mobileAppMode || !activeServiceSheet) return;

    const dialogEl = sheetDialogRef.current;
    requestAnimationFrame(() => {
      sheetCloseButtonRef.current?.focus();
    });

    const getFocusable = () => {
      if (!dialogEl) return [];
      return Array.from(
        dialogEl.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        const returnId = lastOpenedServiceIdRef.current;
        setActiveServiceSheet(null);
        if (returnId) {
          requestAnimationFrame(() => {
            serviceCardRefs.current[returnId]?.focus();
          });
        }
        return;
      }

      if (event.key === "Tab") {
        const items = getFocusable();
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileAppMode, activeServiceSheet]);

  const closeServiceSheet = (restoreFocus = true) => {
    const returnId = lastOpenedServiceIdRef.current;
    setActiveServiceSheet(null);
    if (restoreFocus && returnId) {
      requestAnimationFrame(() => {
        serviceCardRefs.current[returnId]?.focus();
      });
    }
  };

  const openServiceSheet = (hizmet: HizmetKaydi) => {
    lastOpenedServiceIdRef.current = hizmet.id;
    setActiveServiceSheet(hizmet);
  };

  const filteredServices = mobileAppMode
    ? MAISON.hizmetler
    : selectedCategory === "Tümü"
      ? MAISON.hizmetler
      : MAISON.hizmetler.filter((h) => h.kategori === selectedCategory);

  const handleCategoryChange = (category: HizmetKategori) => {
    setSelectedCategory(category);
    const nextCount =
      category === "Tümü"
        ? MAISON.hizmetler.length
        : MAISON.hizmetler.filter((h) => h.kategori === category).length;
    onAnnounce(
      category === "Tümü"
        ? `Tümü seçildi, ${nextCount} hizmet gösteriliyor.`
        : `${category} seçildi, ${nextCount} hizmet gösteriliyor.`
    );
  };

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
            id="services-heading"
            ref={headingRef}
            tabIndex={-1}
            className="sr-only"
          >
            Hizmetler
          </h1>
        ) : (
          <header className="flex flex-col">
            <nav aria-label="Sayfa yolu" className="mb-1">
              <ol className="flex items-center gap-2 text-xs text-[#3F4D44]">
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
                  Hizmetler
                </li>
              </ol>
            </nav>

            <h1
              id="services-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
            >
              Hizmetler
            </h1>
            <p className="mt-3 text-base text-[#55645B] leading-relaxed">
              Kedi ve köpekler için acil müdahaleden bakıma, tüm hizmetler tek çatı altında.
            </p>
          </header>
        )}

        {/* 2) Kategori Filtresi (yalnızca Web / Mobil Web) */}
        {!mobileAppMode && (
          <section aria-label="Hizmet kategorisi filtresi" className="min-w-0">
            <div
              role="group"
              aria-label="Hizmet kategorileri"
              className="flex flex-wrap gap-2 w-full md:w-auto"
            >
              {MAISON.hizmetKategorileri.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCategoryChange(category)}
                    className={`min-h-[44px] inline-flex items-center justify-center px-3 md:px-4 py-2 text-sm font-medium rounded-[4px] text-center transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#1E2D24] text-[#FAF8F5] border border-[#1E2D24]"
                        : "bg-[#FAF8F5] text-[#55645B] border border-[#E2DDD5] hover:text-[#1E2D24] hover:bg-[#EFECE6]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 3) Hizmet Kartları */}
        <section aria-label="Klinik hizmetleri">
          {mobileAppMode ? (
            <div className="grid grid-cols-2 gap-4 items-stretch">
              {filteredServices.map((hizmet) => (
                <button
                  key={hizmet.id}
                  ref={(el) => {
                    serviceCardRefs.current[hizmet.id] = el;
                  }}
                  type="button"
                  onClick={() => openServiceSheet(hizmet)}
                  aria-haspopup="dialog"
                  className="h-full min-w-0 min-h-[44px] w-full text-left bg-[#FAF8F5] hover:bg-[#EFECE6]/60 border border-[#E2DDD5] hover:border-[#1E2D24]/40 rounded-[16px] overflow-hidden flex flex-col transition-colors cursor-pointer"
                >
                  <SafeImage
                    src={hizmet.gorselUrl}
                    alt={hizmet.gorselAlt}
                    slot={hizmet.gorselSlot}
                    aspectRatio="1/1"
                    className="w-full rounded-none border-0 border-b border-[#E2DDD5]"
                  />
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <h2 className="text-sm font-semibold text-[#1E2D24] leading-snug">
                      {hizmet.ad}
                    </h2>
                    {" "}
                    <p className="text-xs text-[#55645B] leading-relaxed">
                      {hizmet.ozet}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {filteredServices.map((hizmet) => {
                const isEmergency = hizmet.id === "acil";
                return (
                  <article
                    key={hizmet.id}
                    className="h-full min-w-0 bg-[#FAF8F5] border border-[#E2DDD5] rounded-[4px] overflow-hidden flex flex-col"
                  >
                    <button
                      ref={(el) => {
                        serviceCardRefs.current[hizmet.id] = el;
                      }}
                      type="button"
                      onClick={() => openServiceSheet(hizmet)}
                      aria-haspopup="dialog"
                      className="w-full flex-1 flex flex-col text-left hover:bg-[#EFECE6]/40 transition-colors cursor-pointer"
                    >
                      <SafeImage
                        src={hizmet.gorselUrl}
                        alt={hizmet.gorselAlt}
                        slot={hizmet.gorselSlot}
                        aspectRatio="4/3"
                        className="w-full rounded-none border-0 border-b border-[#E2DDD5]"
                      />

                      <div className="p-6 flex-1 flex flex-col gap-2">
                        <h2 className="font-display text-2xl font-semibold text-[#1E2D24] leading-snug">
                          {hizmet.ad}
                        </h2>
                        {" "}
                        <p className="text-sm text-[#55645B] leading-relaxed">
                          {hizmet.ozet}
                        </p>
                      </div>
                    </button>

                    <div className="px-6 pb-6 pt-0 mt-auto flex flex-wrap items-center gap-2">
                      <a
                        href={`#/randevu?hizmet=${hizmet.id}`}
                        className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] text-center transition-colors"
                      >
                        Bu Hizmet İçin Randevu Al
                      </a>

                      {isEmergency && (
                        <>
                          <a
                            href={`tel:${MAISON.klinik.telefon}`}
                            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#A8481F] hover:bg-[#943E1A] text-white text-xs font-semibold rounded-[4px] text-center transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>7/24 Acil Ara</span>
                          </a>
                          <a
                            href={EMERGENCY_WHATSAPP_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#A8481F] border border-[#A8481F] text-xs font-semibold rounded-[4px] text-center transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Yazılı acil iletişim: WhatsApp ile yaz</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 5) Sıkça Sorulan Sorular Akordeonu */}
        <section aria-labelledby="faq-heading" className="pt-6 border-t border-[#E2DDD5]">
          <h2
            id="faq-heading"
            className={`font-display font-semibold text-[#1E2D24] mb-4 ${
              mobileAppMode ? "text-2xl" : "text-3xl"
            }`}
          >
            Sıkça Sorulan Sorular
          </h2>

          <div className="border-t border-[#E2DDD5]">
            {MAISON.sss.map((item, index) => {
              const isOpen = openFaqIndex === index;
              const triggerId = `faq-trigger-${index}`;
              const panelId = `faq-panel-${index}`;

              return (
                <div key={item.s} className="border-b border-[#E2DDD5]">
                  <h3>
                    <button
                      type="button"
                      id={triggerId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className={`min-h-[44px] w-full py-4 flex items-center justify-between gap-4 text-left text-base font-medium text-[#1E2D24] hover:text-[#55645B] transition-colors cursor-pointer ${
                        mobileAppMode ? "rounded-[12px]" : ""
                      }`}
                    >
                      <span>{item.s}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#55645B] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    hidden={!isOpen}
                    className="pb-4 text-sm text-[#55645B] leading-relaxed"
                  >
                    {item.c}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6) Alt büyük Randevu Al düğmesi */}
        {!mobileAppMode && (
          <div className="pt-2 flex justify-start">
            <a
              href="#/randevu"
              className="min-h-[56px] inline-flex items-center justify-center px-8 py-3.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] whitespace-nowrap transition-colors"
            >
              Randevu Al
            </a>
          </div>
        )}
      </div>

      {/* Hizmet detayı: Web'de modal, Mobil Uygulama'da bottom sheet */}
      {!mobileAppMode && (
        <AccessibleModal
          isOpen={Boolean(activeServiceSheet)}
          onClose={() => closeServiceSheet(true)}
          titleId="service-modal-title"
          title={activeServiceSheet?.ad ?? ""}
          maxWidthClass="max-w-xl"
        >
          {activeServiceSheet && (
            <div className="flex flex-col gap-4">
              <SafeImage
                src={activeServiceSheet.gorselUrl}
                alt={activeServiceSheet.gorselAlt}
                slot={activeServiceSheet.gorselSlot}
                aspectRatio="4/3"
                className="w-full rounded-[4px]"
              />
              <p className="text-sm text-[#55645B] leading-relaxed">
                {activeServiceSheet.ozet}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <a
                  href={`#/randevu?hizmet=${activeServiceSheet.id}`}
                  onClick={() => setActiveServiceSheet(null)}
                  className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[4px] transition-colors"
                >
                  Bu Hizmet İçin Randevu Al
                </a>
                {activeServiceSheet.id === "acil" && (
                  <>
                    <a
                      href={`tel:${MAISON.klinik.telefon}`}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#A8481F] hover:bg-[#943E1A] text-white text-sm font-semibold rounded-[4px] text-center transition-colors"
                    >
                      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>7/24 Acil Ara</span>
                    </a>
                    <a
                      href={EMERGENCY_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#A8481F] border border-[#A8481F] text-sm font-semibold rounded-[4px] text-center transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Yazılı acil iletişim: WhatsApp ile yaz</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
            </div>
          )}
        </AccessibleModal>
      )}

      {mobileAppMode && activeServiceSheet && (
        <div className="fixed inset-0 z-50" role="presentation">
          <div
            className="absolute inset-0 bg-[#1E2D24]/40 backdrop-blur-[2px]"
            onClick={() => closeServiceSheet(true)}
            aria-hidden="true"
          />

          <div
            ref={sheetDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-sheet-title"
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] max-w-[520px] mx-auto bg-[#FAF8F5] text-[#1E2D24] border-t border-x border-[#E2DDD5] rounded-t-2xl shadow-xl flex flex-col overflow-hidden"
          >
            <header className="px-4 py-3 border-b border-[#E2DDD5] flex items-center justify-between gap-4 shrink-0">
              <span className="text-xs font-medium text-[#3F4D44]">
                Hizmet Detayı
              </span>
              <button
                ref={sheetCloseButtonRef}
                type="button"
                onClick={() => closeServiceSheet(true)}
                aria-label="Kapat"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 border border-[#E2DDD5] bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] text-xs font-medium rounded-[12px] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kapat</span>
              </button>
            </header>

            <div className="overflow-y-auto p-4 pb-6 flex flex-col gap-4">
              <SafeImage
                src={activeServiceSheet.gorselUrl}
                alt={activeServiceSheet.gorselAlt}
                slot={activeServiceSheet.gorselSlot}
                aspectRatio="4/3"
                className="w-full rounded-[12px]"
              />

              <div className="flex flex-col gap-2">
                <h2
                  id="service-sheet-title"
                  className="font-display text-2xl font-semibold text-[#1E2D24] leading-snug"
                >
                  {activeServiceSheet.ad}
                </h2>
                <p className="text-sm text-[#55645B] leading-relaxed">
                  {activeServiceSheet.ozet}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <a
                  href={`#/randevu?hizmet=${activeServiceSheet.id}`}
                  onClick={() => setActiveServiceSheet(null)}
                  className="min-h-[48px] w-full inline-flex items-center justify-center px-5 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-medium rounded-[12px] transition-colors"
                >
                  Bu Hizmet İçin Randevu Al
                </a>

                {activeServiceSheet.id === "acil" && (
                  <>
                    <a
                      href={`tel:${MAISON.klinik.telefon}`}
                      className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#A8481F] hover:bg-[#943E1A] text-white text-sm font-semibold rounded-[12px] text-center transition-colors"
                    >
                      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>7/24 Acil Ara</span>
                    </a>
                    <a
                      href={EMERGENCY_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#A8481F] border border-[#A8481F] text-sm font-semibold rounded-[12px] text-center transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Yazılı acil iletişim: WhatsApp ile yaz</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
