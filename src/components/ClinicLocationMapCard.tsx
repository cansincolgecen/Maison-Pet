import React from "react";
import { ExternalLink, MapPin } from "lucide-react";
import MAISON from "../data";

/**
 * Pin ucunun ve etiket kartının görsel üzerindeki yüzdesel konumu.
 * "Foça Jandarma Sosyal Tesisi" ile "Kavala Wine Bistro Bar" arasında,
 * Mersinaki Cd. üzerinde konumlanır ve hiçbir sokak/yer adını örtmez.
 */
export const pinX = 52.0;
export const pinY = 70.6;
export type MapCardSide = "left" | "right" | "bottom";
export const cardSide = "bottom" as MapCardSide;

const SATELLITE_MAP_IMAGE = "/assets/aistudio/IMG_6713_061c8055.jpeg";
const MAP_ALT_TEXT =
  "Maison Pet Veteriner Kliniği'nin Foça Mersinaki Caddesi üzerindeki konumunu gösteren uydu görüntülü harita";
const MAP_LINK_LABEL =
  "Maison Pet Veteriner Kliniği, Mersinaki Cad. No: 93 — Google Haritalar'da yol tarifi aç";

interface ClinicLocationMapCardProps {
  compact?: boolean;
  mobileAppMode?: boolean;
  showDirectionsButton?: boolean;
}

export const ClinicLocationMapCard: React.FC<ClinicLocationMapCardProps> = ({
  compact = false,
  mobileAppMode = false,
  showDirectionsButton = true,
}) => {
  const radiusClass = mobileAppMode ? "rounded-[16px]" : "rounded-[4px]";
  const badgeRadiusClass = mobileAppMode ? "rounded-[6px]" : "rounded-[3px]";

  const cardContainerStyle: React.CSSProperties =
    cardSide === "left"
      ? {
          right: "calc(100% + 1.8cqw)",
          top: "50%",
          transform: "translateY(-50%)",
        }
      : cardSide === "right"
        ? {
            left: "calc(100% + 1.8cqw)",
            top: "50%",
            transform: "translateY(-50%)",
          }
        : {
            left: "50%",
            top: "calc(100% + 4.4cqw)",
            transform: "translateX(-48%)",
          };

  return (
    <figure
      className={`w-full max-w-[560px] flex flex-col ${
        compact ? "gap-2.5" : "gap-3"
      }`}
    >
      <div
        style={{ containerType: "inline-size" }}
        className={`group relative w-full aspect-[801/772] bg-[#EFECE6] border border-[#E2DDD5] hover:border-[#1E2D24]/60 overflow-hidden transition-colors ${radiusClass}`}
      >
        <img
          src={SATELLITE_MAP_IMAGE}
          alt={MAP_ALT_TEXT}
          decoding="async"
          className="w-full h-full object-contain block select-none"
        />

        {/* Harita veri kaynağı ibaresi */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-2 right-2 z-10 px-2 py-0.5 bg-[#FAF8F5]/95 border border-[#E2DDD5] text-[11px] font-medium text-[#1E2D24] leading-tight shadow-xs ${badgeRadiusClass}`}
        >
          Harita verisi: Google
        </span>

        {/* Görselin tamamı ve pin/etiket kartı tıklanınca Google Haritalar yol tarifi açılır */}
        <a
          href={MAISON.klinik.yolTarifi}
          target="_blank"
          rel="noopener noreferrer"
          className={`absolute inset-0 z-20 block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E2D24] focus-visible:outline-offset-[-3px] ${radiusClass}`}
        >
          {/* Terrakotta konum pini (ucu tam pinX%, pinY% koordinatında) + ok/çizgi ile bağlı etiket kartı */}
          <div
            aria-hidden="true"
            style={{ left: `${pinX}%`, top: `${pinY}%` }}
            className="pointer-events-none absolute"
          >
            <div className="relative w-0 h-0">
              {/* Pin */}
              <div className="absolute left-0 top-0 -translate-x-1/2 -translate-y-full">
                <svg
                  viewBox="0 0 36 46"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ width: "4.6cqw", height: "5.9cqw" }}
                  className="block drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] transition-transform duration-200 motion-reduce:transition-none group-hover:-translate-y-0.5"
                >
                  <path
                    d="M18 2C9.716 2 3 8.716 3 17C3 27.6 18 44 18 44C18 44 33 27.6 33 17C33 8.716 26.284 2 18 2Z"
                    fill="#C85A32"
                    stroke="#FAF8F5"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <circle cx="18" cy="16.5" r="5.2" fill="#FAF8F5" />
                </svg>
              </div>

              {/* Pin ucunu etiket kartına bağlayan ok / çizgi */}
              {cardSide === "bottom" && (
                <svg
                  viewBox="0 0 16 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{
                    width: "2.1cqw",
                    height: "4.2cqw",
                    left: "0",
                    top: "0",
                    transform: "translate(-50%, 0.2cqw)",
                  }}
                  className="absolute drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
                >
                  <line
                    x1="8"
                    y1="27"
                    x2="8"
                    y2="3"
                    stroke="#FAF8F5"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                  />
                  <line
                    x1="8"
                    y1="27"
                    x2="8"
                    y2="3"
                    stroke="#C85A32"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4.5 7L8 2L11.5 7"
                    stroke="#C85A32"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {/* Etiket kartı */}
              <div
                style={{
                  ...cardContainerStyle,
                  padding: "0.6cqw 1.0cqw",
                  borderRadius: mobileAppMode ? "1.3cqw" : "0.75cqw",
                }}
                className="absolute w-max whitespace-nowrap bg-[#FAF8F5]/95 border border-[#1E2D24]/35 text-[#1E2D24] shadow-[0_2px_10px_rgba(30,45,36,0.28)]"
              >
                {cardSide === "left" && (
                  <span
                    style={{
                      width: "1.8cqw",
                      height: "0.35cqw",
                      left: "100%",
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                    className="absolute bg-[#C85A32]"
                  />
                )}
                {cardSide === "right" && (
                  <span
                    style={{
                      width: "1.8cqw",
                      height: "0.35cqw",
                      right: "100%",
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                    className="absolute bg-[#C85A32]"
                  />
                )}
                <div
                  style={{ fontSize: "1.6cqw", lineHeight: 1.15 }}
                  className="font-semibold text-[#1E2D24]"
                >
                  Maison Pet Veteriner Kliniği
                </div>
                {" "}
                <div
                  style={{ fontSize: "1.35cqw", lineHeight: 1.2, marginTop: "0.2cqw" }}
                  className="font-medium text-[#3F4D44]"
                >
                  Mersinaki Cad. No: 93
                </div>
              </div>
            </div>
          </div>

          <span className="sr-only">
            {MAP_LINK_LABEL}
          </span>
        </a>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-[#3F4D44]">
        <span>{MAISON.klinik.adres}</span>
        <a
          href={MAISON.klinik.yolTarifi}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center font-medium text-[#1E2D24] underline underline-offset-2 hover:text-[#3F4D44]"
        >
          Yol tarifi
        </a>
      </figcaption>

      {showDirectionsButton && (
        <div className="flex justify-start">
          <a
            href={MAISON.klinik.yolTarifi}
            target="_blank"
            rel="noopener noreferrer"
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium text-center transition-colors ${
              mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
            }`}
          >
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Haritada Yol Tarifi Aç</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      )}
    </figure>
  );
};
