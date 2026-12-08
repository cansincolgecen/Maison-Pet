import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { GorselSlot } from "../data";

export interface SafeImageProps {
  src?: string | null;
  alt: string;
  slot?: GorselSlot;
  aspectRatio?: "4/3" | "1/1" | "16/9" | "auto";
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  fallback?: React.ReactNode;
  roundedClassName?: string;
}

const ASPECT_CLASSES: Record<NonNullable<SafeImageProps["aspectRatio"]>, string> = {
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "16/9": "aspect-video",
  auto: "",
};

function FallbackLineIllustration({ slot }: { slot?: GorselSlot }) {
  if (slot?.startsWith("ekip-")) {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="w-16 h-16 text-[#55645B]"
        aria-hidden="true"
      >
        <circle cx="60" cy="44" r="16" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M32 94C32 78.5 44.5 68 60 68C75.5 68 88 78.5 88 94"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M48 72L60 84L72 72"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (slot?.startsWith("cihaz-")) {
    return (
      <svg
        viewBox="0 0 140 100"
        fill="none"
        className="w-20 h-16 text-[#55645B]"
        aria-hidden="true"
      >
        <rect
          x="22"
          y="18"
          width="96"
          height="56"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M34 48H48L54 34L62 58L69 40L75 48H106"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M48 82H92"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M70 74V82"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (slot === "hizmet-cerrahi" || slot === "hizmet-lab") {
    return (
      <svg
        viewBox="0 0 140 100"
        fill="none"
        className="w-20 h-16 text-[#55645B]"
        aria-hidden="true"
      >
        <path
          d="M46 26C46 21 52 18 58 18H82C88 18 94 21 94 26"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M70 18V42M54 42H86M36 78H104"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <rect
          x="44"
          y="54"
          width="52"
          height="24"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>
    );
  }

  if (slot === "hizmet-otel" || slot === "hizmet-kuafor" || slot === "hizmet-agiz") {
    return (
      <svg
        viewBox="0 0 140 100"
        fill="none"
        className="w-20 h-16 text-[#55645B]"
        aria-hidden="true"
      >
        <path
          d="M34 52L70 24L106 52"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M42 46V80H98V46"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M58 68C58 62.5 63.4 58 70 58C76.6 58 82 62.5 82 68"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 140 100"
      fill="none"
      className="w-20 h-16 text-[#55645B]"
      aria-hidden="true"
    >
      <path
        d="M30 48L70 20L110 48"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M38 43V80H102V43"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M54 68V60C54 57 55.8 54.5 58 53.8L59.5 49.5L62.2 53.3C64 53.5 65.4 54.6 66 56"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M68 68V60.5C68 58 69.5 56 71.5 55.2L72.2 51L75.2 54.4C76.8 54 78.4 54 80 54.4L83 51L83.7 55.5C85 56.6 85.8 58.4 85.8 60.5V68"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  slot,
  aspectRatio = "4/3",
  className = "",
  imgClassName = "",
  priority = false,
  fallback,
  roundedClassName = "rounded-[4px]",
}) => {
  const [hasError, setHasError] = useState(false);
  const [, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    setHasError(false);
    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setHasError(true);
      }
    } else {
      setLoaded(false);
    }
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  const showFallback = !src || hasError;
  const aspectClass = ASPECT_CLASSES[aspectRatio];

  if (showFallback) {
    const isDecorative = alt.trim() === "";
    return (
      <div
        role={isDecorative ? undefined : "img"}
        aria-label={isDecorative ? undefined : alt}
        aria-hidden={isDecorative ? true : undefined}
        className={`relative flex flex-col items-center justify-center bg-[#EFECE6] border border-[#E2DDD5] overflow-hidden select-none text-center ${
          fallback ? "p-1" : "p-6"
        } ${roundedClassName} ${aspectClass} ${className}`}
      >
        {fallback ?? <FallbackLineIllustration slot={slot} />}
        {!isDecorative && <span className="sr-only">{alt}</span>}
      </div>
    );
  }

  return (
    <div
      className={`relative bg-[#EFECE6] border border-[#E2DDD5] overflow-hidden ${roundedClassName} ${aspectClass} ${className}`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover opacity-100 ${imgClassName}`}
      />
    </div>
  );
};
