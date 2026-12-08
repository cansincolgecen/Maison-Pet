import React, { useId } from "react";
import MAISON from "../data";

const InstagramBrandIcon: React.FC = () => {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-8 h-8 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="15%"
          y1="95%"
          x2="85%"
          y2="5%"
        >
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="25%" stopColor="#FA7E1E" />
          <stop offset="52%" stopColor="#D62976" />
          <stop offset="78%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        fill={`url(#${gradientId})`}
      />
      <rect
        x="5.75"
        y="5.75"
        width="12.5"
        height="12.5"
        rx="3.4"
        stroke="#FFFFFF"
        strokeWidth="1.6"
      />
      <circle
        cx="12"
        cy="12"
        r="2.9"
        stroke="#FFFFFF"
        strokeWidth="1.6"
      />
      <circle cx="15.55" cy="8.45" r="0.9" fill="#FFFFFF" />
    </svg>
  );
};

const YouTubeBrandIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-8 h-8 shrink-0"
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="4.5"
      width="21"
      height="15"
      rx="4.2"
      fill="#FF0000"
    />
    <polygon points="10,8.75 16,12 10,15.25" fill="#FFFFFF" />
  </svg>
);

const WhatsAppBrandIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-8 h-8 shrink-0"
    aria-hidden="true"
  >
    <path
      d="M12 2.25C6.62 2.25 2.25 6.53 2.25 11.82C2.25 13.71 2.81 15.48 3.78 16.96L2.45 21.55L7.23 20.26C8.64 21.02 10.27 21.45 12 21.45C17.38 21.45 21.75 17.17 21.75 11.88C21.75 6.59 17.38 2.25 12 2.25Z"
      fill="#25D366"
    />
    <path
      d="M9.18 7.98C9.39 7.52 9.61 7.5 9.88 7.5H10.46C10.67 7.5 10.94 7.6 11.08 7.92L11.79 9.6C11.9 9.86 11.86 10.12 11.67 10.33L11.07 10.98C11.64 12.01 12.48 12.85 13.52 13.42L14.17 12.82C14.38 12.63 14.64 12.59 14.9 12.7L16.58 13.41C16.9 13.55 17 13.82 17 14.03V14.61C17 14.88 16.98 15.1 16.52 15.31C15.92 15.59 14.85 15.79 13.38 15.07C11.66 14.23 10.27 12.84 9.43 11.12C8.71 9.65 8.91 8.58 9.18 7.98Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const SocialIconLinks: React.FC = () => {
  const linkClassName =
    "w-12 h-12 min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-full bg-[#EFECE6] hover:bg-[#E7E2D8] border border-[#E2DDD5] hover:border-[#1E2D24]/40 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E2D24] focus-visible:outline-offset-2";

  return (
    <div className="flex items-center gap-3">
      <a
        href={MAISON.klinik.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram, yeni sekmede açılır"
        title="Instagram"
        className={linkClassName}
      >
        <InstagramBrandIcon />
      </a>

      <a
        href={MAISON.klinik.youtube}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube, yeni sekmede açılır"
        title="YouTube"
        className={linkClassName}
      >
        <YouTubeBrandIcon />
      </a>

      <a
        href={MAISON.klinik.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp, yeni sekmede açılır"
        title="WhatsApp"
        className={linkClassName}
      >
        <WhatsAppBrandIcon />
      </a>
    </div>
  );
};
