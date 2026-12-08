import React, { useEffect, useRef, useState } from "react";
import { useAppState } from "../context/AppStateContext";
import MAISON from "../data";

interface PhoneCallFallbackNoticeProps {
  mobileAppMode?: boolean;
  hasBottomActionBar?: boolean;
}

export const PhoneCallFallbackNotice: React.FC<
  PhoneCallFallbackNoticeProps
> = ({ mobileAppMode = false, hasBottomActionBar = false }) => {
  const {
    aramaKurtarmaGorunur,
    aramaKurtarmaAnahtari,
    aramaKurtarmaKapat,
  } = useAppState();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "selected">(
    "idle"
  );
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setCopyStatus("idle");
  }, [aramaKurtarmaAnahtari, aramaKurtarmaGorunur]);

  if (!aramaKurtarmaGorunur) {
    return null;
  }

  const selectPhoneNumber = () => {
    const node = numberRef.current;
    if (!node || typeof window === "undefined") return;
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const handleCopyClick = async () => {
    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== "function"
      ) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(MAISON.klinik.telefonGorunen);
      setCopyStatus("copied");
    } catch {
      selectPhoneNumber();
      setCopyStatus("selected");
    }
  };

  const positionClass = mobileAppMode
    ? hasBottomActionBar
      ? "bottom-[calc(9.5rem+env(safe-area-inset-bottom))] left-4 right-[4.75rem]"
      : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-4 right-[4.75rem]"
    : "bottom-[calc(4.25rem+env(safe-area-inset-bottom))] md:bottom-6 left-4 md:left-6 right-[4.75rem] md:right-auto md:max-w-md";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`fixed ${positionClass} z-[60] flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#FAF8F5] text-[#1E2D24] border border-[#1E2D24]/30 ${
        mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
      } shadow-md`}
    >
      <p className="text-sm leading-snug text-[#1E2D24] min-w-0">
        Arama başlamadıysa numara:{" "}
        <span
          ref={numberRef}
          className="font-semibold text-[#1E2D24] lining-nums tabular-nums whitespace-nowrap select-all"
        >
          {MAISON.klinik.telefonGorunen}
        </span>
      </p>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleCopyClick}
          className={`min-h-[44px] inline-flex items-center justify-center px-3.5 py-2 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
          }`}
        >
          {copyStatus === "copied" ? "Kopyalandı" : "Kopyala"}
        </button>
        <button
          type="button"
          onClick={aramaKurtarmaKapat}
          className={`min-h-[44px] inline-flex items-center justify-center px-3 py-2 bg-[#EFECE6] hover:bg-[#E2DDD5] text-[#1E2D24] border border-[#E2DDD5] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
          }`}
        >
          Kapat
        </button>
      </div>
    </div>
  );
};
