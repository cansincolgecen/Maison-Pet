import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import MAISON, { GorselSlot } from "../data";
import { AccessibleModal } from "./AccessibilityPrimitives";
import { SafeImage } from "./SafeImage";

type TeamTabId = "hekimler" | "teknikerler" | "donanim";

const TEAM_TABS: Array<{ id: TeamTabId; label: string }> = [
  { id: "hekimler", label: "Hekimler" },
  { id: "teknikerler", label: "Teknikerler" },
  { id: "donanim", label: "Donanım" },
];

interface DetailItem {
  id: string;
  sectionLabel: string;
  title: string;
  subtitle?: string;
  description: string;
  gorselSlot: GorselSlot;
  gorselUrl: string | null;
  gorselAlt: string;
  aspectRatio: "1/1" | "4/3";
}

interface TeamAndEquipmentPageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAnnounce: (message: string) => void;
  mobileAppMode?: boolean;
}

export const TeamAndEquipmentPage: React.FC<TeamAndEquipmentPageProps> = ({
  headingRef,
  onAnnounce,
  mobileAppMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<TeamTabId>("hekimler");
  const [activeDetail, setActiveDetail] = useState<DetailItem | null>(null);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastOpenedIdRef = useRef<string | null>(null);
  const sheetDialogRef = useRef<HTMLDivElement>(null);
  const sheetCloseButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileAppMode || !activeDetail) return;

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
        const returnId = lastOpenedIdRef.current;
        setActiveDetail(null);
        if (returnId) {
          requestAnimationFrame(() => {
            cardRefs.current[returnId]?.focus();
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
  }, [mobileAppMode, activeDetail]);

  const openDetail = (item: DetailItem) => {
    lastOpenedIdRef.current = item.id;
    setActiveDetail(item);
  };

  const closeDetail = () => {
    const returnId = lastOpenedIdRef.current;
    setActiveDetail(null);
    if (returnId) {
      requestAnimationFrame(() => {
        cardRefs.current[returnId]?.focus();
      });
    }
  };

  const selectTab = (tabId: TeamTabId, focusIndex?: number) => {
    setActiveTab(tabId);
    const matched = TEAM_TABS.find((t) => t.id === tabId);
    if (matched) {
      onAnnounce(`${matched.label} bölümü açıldı.`);
    }
    if (typeof focusIndex === "number") {
      tabRefs.current[focusIndex]?.focus();
    }
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    const total = TEAM_TABS.length;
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
      selectTab(TEAM_TABS[nextIndex].id, nextIndex);
    }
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
            id="team-heading"
            ref={headingRef}
            tabIndex={-1}
            className="sr-only"
          >
            Ekibimiz &amp; Donanım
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
                  Ekibimiz &amp; Donanım
                </li>
              </ol>
            </nav>

            <h1
              id="team-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
            >
              Ekibimiz &amp; Donanım
            </h1>
            <p className="mt-4 text-base text-[#55645B] leading-relaxed">
              Sizi ve dostunuzu karşılayan ekip ve klinik içi altyapımız.
            </p>
          </header>
        )}

        {/* 2) Üç bölmeli erişilebilir sekme grubu */}
        <section aria-label="Ekip ve donanım kategorileri" className="flex flex-col gap-6 min-w-0">
          <div
            role="tablist"
            aria-label="Ekibimiz ve donanım sekmeleri"
            className={`grid grid-cols-3 items-center gap-2 p-1 bg-[#EFECE6] border border-[#E2DDD5] w-full ${
              mobileAppMode
                ? "rounded-[16px]"
                : "rounded-[4px] sm:inline-flex sm:w-fit"
            }`}
          >
            {TEAM_TABS.map((tab, index) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`team-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`team-panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`min-h-[44px] w-full min-w-0 inline-flex items-center justify-center px-2 py-2 text-sm font-medium text-center leading-tight transition-colors cursor-pointer ${
                    mobileAppMode
                      ? "rounded-[12px]"
                      : "rounded-[4px] sm:w-auto sm:px-6 sm:whitespace-nowrap"
                  } ${
                    isSelected
                      ? "bg-[#1E2D24] text-[#FAF8F5]"
                      : "text-[#55645B] hover:text-[#1E2D24] hover:bg-[#FAF8F5]/60"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 3) Hekimler */}
          <div
            id="team-panel-hekimler"
            role="tabpanel"
            aria-labelledby="team-tab-hekimler"
            hidden={activeTab !== "hekimler"}
          >
            <div
              className={
                mobileAppMode
                  ? "grid grid-cols-2 gap-4 items-stretch"
                  : "grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
              }
            >
              {MAISON.hekimler.map((hekim) => {
                const fullDescription = `${hekim.unvan} • ${hekim.okul} mezunu`;
                const detailItem: DetailItem = {
                  id: `hekim-${hekim.id}`,
                  sectionLabel: "Veteriner Hekim",
                  title: hekim.ad,
                  subtitle: hekim.unvan,
                  description: `${hekim.okul} mezunu. Maison Pet Foça bünyesinde kedi ve köpek sağlığı alanında görev yapmaktadır.`,
                  gorselSlot: hekim.gorselSlot,
                  gorselUrl: hekim.gorselUrl,
                  gorselAlt: hekim.gorselAlt,
                  aspectRatio: "1/1",
                };

                return (
                  <button
                    key={hekim.id}
                    ref={(el) => {
                      cardRefs.current[detailItem.id] = el;
                    }}
                    type="button"
                    onClick={() => openDetail(detailItem)}
                    aria-haspopup="dialog"
                    className={`h-full w-full text-left bg-[#FAF8F5] hover:bg-[#EFECE6]/50 border border-[#E2DDD5] hover:border-[#1E2D24]/40 overflow-hidden flex flex-col transition-colors cursor-pointer ${
                      mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
                    }`}
                  >
                    <SafeImage
                      src={hekim.gorselUrl}
                      alt={hekim.gorselAlt}
                      slot={hekim.gorselSlot}
                      aspectRatio="1/1"
                      className="w-full rounded-none border-0 border-b border-[#E2DDD5]"
                    />
                    <div
                      className={
                        mobileAppMode
                          ? "p-4 flex-1 flex flex-col gap-2"
                          : "p-4 sm:p-6 flex-1 flex flex-col gap-2"
                      }
                    >
                      <h2
                        className={
                          mobileAppMode
                            ? "font-display text-lg font-semibold text-[#1E2D24] leading-snug"
                            : "font-display text-2xl font-semibold text-[#1E2D24] leading-snug"
                        }
                      >
                        {hekim.ad}
                      </h2>
                      {" "}
                      <p
                        className={
                          mobileAppMode
                            ? "text-xs text-[#3F4D44] leading-relaxed"
                            : "text-sm text-[#3F4D44] leading-relaxed"
                        }
                      >
                        {fullDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4) Teknikerler */}
          <div
            id="team-panel-teknikerler"
            role="tabpanel"
            aria-labelledby="team-tab-teknikerler"
            hidden={activeTab !== "teknikerler"}
          >
            <div
              className={
                mobileAppMode
                  ? "grid grid-cols-2 gap-4 items-stretch"
                  : "grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
              }
            >
              {MAISON.teknikerler.map((tekniker) => {
                const detailItem: DetailItem = {
                  id: `tekniker-${tekniker.id}`,
                  sectionLabel: "Sağlık Ekibi",
                  title: tekniker.ad,
                  subtitle: tekniker.unvan,
                  description: `${tekniker.unvan} olarak poliklinik, laboratuvar ve hasta bakım süreçlerinde hekimlerimizle birlikte görev almaktadır.`,
                  gorselSlot: tekniker.gorselSlot,
                  gorselUrl: tekniker.gorselUrl,
                  gorselAlt: tekniker.gorselAlt,
                  aspectRatio: "1/1",
                };

                return (
                  <button
                    key={tekniker.id}
                    ref={(el) => {
                      cardRefs.current[detailItem.id] = el;
                    }}
                    type="button"
                    onClick={() => openDetail(detailItem)}
                    aria-haspopup="dialog"
                    className={`h-full w-full text-left bg-[#FAF8F5] hover:bg-[#EFECE6]/50 border border-[#E2DDD5] hover:border-[#1E2D24]/40 overflow-hidden flex flex-col transition-colors cursor-pointer ${
                      mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
                    }`}
                  >
                    <SafeImage
                      src={tekniker.gorselUrl}
                      alt={tekniker.gorselAlt}
                      slot={tekniker.gorselSlot}
                      aspectRatio="1/1"
                      className="w-full rounded-none border-0 border-b border-[#E2DDD5]"
                    />
                    <div
                      className={
                        mobileAppMode
                          ? "p-4 flex-1 flex flex-col gap-2"
                          : "p-4 sm:p-6 flex-1 flex flex-col gap-2"
                      }
                    >
                      <h2
                        className={
                          mobileAppMode
                            ? "font-display text-lg font-semibold text-[#1E2D24] leading-snug"
                            : "font-display text-2xl font-semibold text-[#1E2D24] leading-snug"
                        }
                      >
                        {tekniker.ad}
                      </h2>
                      {" "}
                      <p
                        className={
                          mobileAppMode
                            ? "text-xs text-[#3F4D44] leading-relaxed"
                            : "text-sm text-[#3F4D44] leading-relaxed"
                        }
                      >
                        {tekniker.unvan}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5) Donanım */}
          <div
            id="team-panel-donanim"
            role="tabpanel"
            aria-labelledby="team-tab-donanim"
            hidden={activeTab !== "donanim"}
          >
            <div
              className={
                mobileAppMode
                  ? "grid grid-cols-2 gap-4 items-stretch"
                  : "grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
              }
            >
              {MAISON.cihazlar.map((cihaz, idx) => {
                const isLoneLastCard =
                  mobileAppMode &&
                  MAISON.cihazlar.length % 2 === 1 &&
                  idx === MAISON.cihazlar.length - 1;

                const detailItem: DetailItem = {
                  id: `cihaz-${cihaz.id}`,
                  sectionLabel: "Klinik Donanım",
                  title: cihaz.ad,
                  description: cihaz.ozet,
                  gorselSlot: cihaz.gorselSlot,
                  gorselUrl: cihaz.gorselUrl,
                  gorselAlt: cihaz.gorselAlt,
                  aspectRatio: "4/3",
                };

                return (
                  <button
                    key={cihaz.id}
                    ref={(el) => {
                      cardRefs.current[detailItem.id] = el;
                    }}
                    type="button"
                    onClick={() => openDetail(detailItem)}
                    aria-haspopup="dialog"
                    className={`h-full w-full text-left bg-[#FAF8F5] hover:bg-[#EFECE6]/50 border border-[#E2DDD5] hover:border-[#1E2D24]/40 overflow-hidden flex flex-col transition-colors cursor-pointer ${
                      mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
                    } ${isLoneLastCard ? "col-span-2" : ""}`}
                  >
                    <SafeImage
                      src={cihaz.gorselUrl}
                      alt={cihaz.gorselAlt}
                      slot={cihaz.gorselSlot}
                      aspectRatio="4/3"
                      className="w-full rounded-none border-0 border-b border-[#E2DDD5]"
                    />
                    <div
                      className={
                        mobileAppMode
                          ? "p-4 flex-1 flex flex-col gap-2"
                          : "p-4 sm:p-6 flex-1 flex flex-col gap-2"
                      }
                    >
                      <h2
                        className={
                          mobileAppMode
                            ? "text-sm font-semibold text-[#1E2D24] leading-snug"
                            : "font-display text-2xl font-semibold text-[#1E2D24] leading-snug"
                        }
                      >
                        {cihaz.ad}
                      </h2>
                      {" "}
                      <p
                        className={
                          mobileAppMode
                            ? "text-xs text-[#55645B] leading-relaxed"
                            : "text-sm text-[#55645B] leading-relaxed"
                        }
                      >
                        {cihaz.ozet}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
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

      {/* Tam açıklama detayı: Web'de modal, Mobil Uygulama'da bottom sheet */}
      {!mobileAppMode && (
        <AccessibleModal
          isOpen={Boolean(activeDetail)}
          onClose={closeDetail}
          titleId="team-detail-modal-title"
          title={activeDetail?.title ?? ""}
          maxWidthClass="max-w-lg"
        >
          {activeDetail && (
            <div className="flex flex-col gap-4">
              <SafeImage
                src={activeDetail.gorselUrl}
                alt={activeDetail.gorselAlt}
                slot={activeDetail.gorselSlot}
                aspectRatio={activeDetail.aspectRatio}
                className="w-full rounded-[4px]"
              />
              {activeDetail.subtitle && (
                <p className="text-sm font-semibold text-[#1E2D24]">
                  {activeDetail.subtitle}
                </p>
              )}
              <p className="text-sm text-[#55645B] leading-relaxed">
                {activeDetail.description}
              </p>
            </div>
          )}
        </AccessibleModal>
      )}

      {mobileAppMode && activeDetail && (
        <div className="fixed inset-0 z-50" role="presentation">
          <div
            className="absolute inset-0 bg-[#1E2D24]/40 backdrop-blur-[2px]"
            onClick={closeDetail}
            aria-hidden="true"
          />

          <div
            ref={sheetDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-detail-sheet-title"
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] max-w-[520px] mx-auto bg-[#FAF8F5] text-[#1E2D24] border-t border-x border-[#E2DDD5] rounded-t-2xl shadow-xl flex flex-col overflow-hidden"
          >
            <header className="px-4 py-3 border-b border-[#E2DDD5] flex items-center justify-between gap-4 shrink-0">
              <span className="text-xs font-medium text-[#3F4D44]">
                {activeDetail.sectionLabel}
              </span>
              <button
                ref={sheetCloseButtonRef}
                type="button"
                onClick={closeDetail}
                aria-label="Kapat"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 border border-[#E2DDD5] bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] text-xs font-medium rounded-[12px] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kapat</span>
              </button>
            </header>

            <div className="overflow-y-auto p-4 pb-6 flex flex-col gap-4">
              <SafeImage
                src={activeDetail.gorselUrl}
                alt={activeDetail.gorselAlt}
                slot={activeDetail.gorselSlot}
                aspectRatio={activeDetail.aspectRatio}
                className="w-full rounded-[12px]"
              />

              <div className="flex flex-col gap-2">
                <h2
                  id="team-detail-sheet-title"
                  className="font-display text-2xl font-semibold text-[#1E2D24] leading-snug"
                >
                  {activeDetail.title}
                </h2>
                {activeDetail.subtitle && (
                  <p className="text-sm font-semibold text-[#1E2D24]">
                    {activeDetail.subtitle}
                  </p>
                )}
                <p className="text-sm text-[#55645B] leading-relaxed">
                  {activeDetail.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
