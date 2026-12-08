import React from "react";
import { LogoVaryanti, useAppState } from "../context/AppStateContext";

interface MaisonLogoProps {
  compact?: boolean;
  iconSize?: number;
  showSubtext?: boolean;
  iconOnly?: boolean;
  className?: string;
  variant?: LogoVaryanti;
}

export const MaisonLogoMark: React.FC<{
  variant: LogoVaryanti;
  size: number;
  className?: string;
}> = ({ variant, size, className = "shrink-0" }) => {
  const renderMark = () => {
    switch (variant) {
      case "gestalt-yuva":
        return (
          <>
            {/* Keskin 45 derece mimari çatı kirişi (yan duvar ve zemin yok) */}
            <path
              d="M14 54L60 16l46 38l-6.5 7.5L60 28.5L20.5 61.5z"
              fill="#1E2D24"
            />
            {/* Sol: Sağ tarafa bakan yalın geometrik kedi profili */}
            <path
              d="M27 100c0-15.5 4.5-25.5 10.5-31.5V54l7 5.5a11 11 0 0 1 5 0l6-5.5v9.5c2.8 1.4 4 3.4 2.8 5.2c-1 1.6-3.2 2-5.2 2.4c-2.2 4.5 1.8 13.5 3.4 28.9z"
              fill="#1E2D24"
            />
            {/* Sağ: Kediye bakan yalın geometrik köpek profili (ortada kalp/yuva negatif alanı) */}
            <path
              d="M64.5 100c1.4-14.2 5.4-22.2 3.2-27.5c-2.2-.8-4.8-1.4-5.4-3.4c-.6-2 1.6-4.2 4.6-5.6C69.5 54 75.5 49 82.5 51c5.2 1.5 9.5 6.8 10.5 15c1.2 9.5 1 20 1 34z"
              fill="#1E2D24"
            />
            {/* Köpek kulağı için yalın geometrik negatif alan ayrımı */}
            <path
              d="M78.5 57.5c3.5 2.5 4.5 10.5 1.2 15.5c-3.2-.5-4-8.5-1.2-15.5z"
              fill="#FAF8F5"
            />
          </>
        );

      case "gestalt-monogram":
        return (
          <>
            {/* Çatıyla bütünleşen keskin mimari M monogramı; açık boşlukları göz birleştirir */}
            <path
              d="M14 52L60 16l46 36l-6.5 7.5L60 28.5L20.5 59.5z"
              fill="#1E2D24"
            />
            {/* Sol ve sağ mimari sütunlar (tabansız) */}
            <path d="M24 54l12-9.5V100H24z" fill="#1E2D24" />
            <path d="M84 44.5L96 54v46H84z" fill="#1E2D24" />
            {/* Ortada süzülen V takozu: sütunlarla M formunu tamamlar */}
            <path d="M44 46l16 26l16-26v16L60 88L44 62z" fill="#1E2D24" />
          </>
        );

      case "gestalt-zeytin":
        return (
          <>
            {/* Üstte açık mimari çatı kirişi */}
            <path
              d="M22 49L60 18l38 31l-6 7L60 30L28 56z"
              fill="#1E2D24"
            />
            {/* Ortada yalın bakım/yuva mührü */}
            <path
              d="M60 83C47.5 74.5 43 66 43 59.5A9.5 9.5 0 0 1 60 54a9.5 9.5 0 0 1 17 5.5c0 6.5-4.5 15-17 23.5z"
              fill="#1E2D24"
            />
            {/* Alttan çemberi tamamlayan simetrik Foça zeytin yaprakları */}
            <path
              d="M57 104C33 95 19 77 20 56c16 6 30 21 37 42z"
              fill="#1E2D24"
            />
            <path
              d="M63 104c24-9 38-27 37-48c-16 6-30 21-37 42z"
              fill="#1E2D24"
            />
            <path
              d="M55 100Q38 82 26 64M65 100Q82 82 94 64"
              fill="none"
              stroke="#FAF8F5"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        );

      case "mevcut":
      default:
        return (
          <>
            <path d="M10 56L60 14l50 42h-12v48H22V56z" fill="#1E2D24" />
            <g
              fill="none"
              stroke="#FAF8F5"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="45" cy="80" r="13" />
              <path d="M34 72L36 60L43 67M56 72L54 60L47 67" />
              <path d="M41 80h.1M49 80h.1M44 86q1 1.6 2 0" />
              <ellipse cx="78" cy="82" rx="12" ry="14" />
              <path d="M67 74q-9 4-6 17q5-1 7-9M89 74q9 4 6 17q-5-1-7-9" />
              <path d="M74 80h.1M82 80h.1M77 88h2" />
            </g>
          </>
        );
    }
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      role="img"
      aria-label="Maison Pet logosu"
      width={size}
      height={size}
      className={className}
    >
      {renderMark()}
    </svg>
  );
};

export const MaisonLogo: React.FC<MaisonLogoProps> = ({
  compact = false,
  iconSize,
  showSubtext,
  iconOnly = false,
  className = "",
  variant,
}) => {
  const { logoVaryanti } = useAppState();
  const activeVariant = variant ?? logoVaryanti;
  const resolvedSize = iconSize ?? (compact ? 32 : 56);
  const shouldShowSubtext = showSubtext ?? !compact;

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-3 select-none shrink-0 whitespace-nowrap ${className}`}>
      <MaisonLogoMark variant={activeVariant} size={resolvedSize} />

      {!iconOnly && (
        <div className="flex flex-col leading-none min-w-0">
          <span
            className={`font-display font-semibold text-[#1E2D24] whitespace-nowrap ${
              compact || !shouldShowSubtext
                ? "text-sm sm:text-lg tracking-[0.1em] sm:tracking-[0.14em]"
                : "text-xl tracking-[0.14em]"
            }`}
          >
            MAISON PET
          </span>
          {shouldShowSubtext && (
            <span className="mt-1 text-[0.625rem] font-medium tracking-[0.16em] text-[#3F4D44] whitespace-nowrap">
              VETERİNER KLİNİĞİ • FOÇA
            </span>
          )}
        </div>
      )}
    </div>
  );
};
