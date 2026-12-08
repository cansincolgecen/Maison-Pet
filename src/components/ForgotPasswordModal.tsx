import React from "react";
import { ExternalLink, MessageCircle, Phone } from "lucide-react";
import MAISON from "../data";
import { AccessibleModal } from "./AccessibilityPrimitives";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  mobileAppMode?: boolean;
}

const WHATSAPP_RESET_TEXT =
  "Merhaba, Hasta Paneli şifremi sıfırlamak istiyorum. Ad soyad: ";

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  titleId,
  mobileAppMode = false,
}) => {
  const whatsappResetUrl = `${MAISON.klinik.whatsapp}?text=${encodeURIComponent(
    WHATSAPP_RESET_TEXT
  )}`;

  const radiusClass = mobileAppMode ? "rounded-[12px]" : "rounded-[4px]";

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId={titleId}
      title="Şifremi unuttum"
      mobileAppMode={mobileAppMode}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col gap-6">
        <p className="text-sm text-[#1E2D24] leading-relaxed">
          Şifre sıfırlama kliniğimiz tarafından yapılır.
        </p>

        <div className="flex flex-col gap-3">
          <a
            href={whatsappResetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1E2D24] hover:bg-[#2B3E32] text-[#FAF8F5] text-sm font-semibold transition-colors ${radiusClass}`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp ile bildir</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={`tel:${MAISON.klinik.telefon}`}
            className={`min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#1E2D24] border border-[#1E2D24] text-sm font-medium transition-colors ${radiusClass}`}
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kliniği Ara</span>
          </a>
        </div>
      </div>
    </AccessibleModal>
  );
};
