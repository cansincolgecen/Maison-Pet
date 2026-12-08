import React, { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import MAISON, { YorumKaydi } from "../data";

interface ReviewsPageProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAnnounce: (message: string) => void;
  mobileAppMode?: boolean;
}

interface FormErrors {
  rating?: string;
  petType?: string;
  comment?: string;
}

const MAX_COMMENT_LENGTH = 400;
const MIN_COMMENT_LENGTH = 10;

export const ReviewsPage: React.FC<ReviewsPageProps> = ({
  headingRef,
  onAnnounce,
  mobileAppMode = false,
}) => {
  const [reviews, setReviews] = useState<YorumKaydi[]>(() => [...MAISON.yorumlar]);
  const [rating, setRating] = useState<number>(0);
  const [petType, setPetType] = useState<"Kedi" | "Köpek" | null>(null);
  const [authorName, setAuthorName] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const catButtonRef = useRef<HTMLButtonElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const submitTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleStarKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentStar: number
  ) => {
    let nextStar: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      nextStar = currentStar >= 5 ? 1 : currentStar + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      nextStar = currentStar <= 1 ? 5 : currentStar - 1;
    } else if (event.key === "Home") {
      nextStar = 1;
    } else if (event.key === "End") {
      nextStar = 5;
    }

    if (nextStar !== null) {
      event.preventDefault();
      setRating(nextStar);
      if (errors.rating) {
        setErrors((prev) => ({ ...prev, rating: undefined }));
      }
      starRefs.current[nextStar - 1]?.focus();
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedComment = comment.trim();
    const nextErrors: FormErrors = {};

    if (rating < 1 || rating > 5) {
      nextErrors.rating = "Lütfen 1 ile 5 arasında bir puan seçin.";
    }
    if (!petType) {
      nextErrors.petType = "Lütfen dostunuzun Kedi mi Köpek mi olduğunu seçin.";
    }
    if (trimmedComment.length < MIN_COMMENT_LENGTH) {
      nextErrors.comment = "Yorumunuz en az 10 karakter olmalı.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.rating) {
        starRefs.current[0]?.focus();
      } else if (nextErrors.petType) {
        catButtonRef.current?.focus();
      } else if (nextErrors.comment) {
        commentRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    submitTimerRef.current = window.setTimeout(() => {
      const safeName = authorName.trim() || "Misafir";
      const newReview: YorumKaydi = {
        ad: safeName,
        tur: petType!,
        puan: rating,
        metin: trimmedComment.slice(0, MAX_COMMENT_LENGTH),
      };

      setReviews((prev) => [newReview, ...prev]);
      setRating(0);
      setPetType(null);
      setAuthorName("");
      setComment("");
      setIsSubmitting(false);

      const message = "Yorumunuz eklendi, teşekkürler.";
      setToastMessage(message);
      onAnnounce(message);

      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
      }, 4000);
    }, 600);
  };

  const remainingChars = MAX_COMMENT_LENGTH - comment.length;

  return (
    <div className="flex-1 min-w-0">
      <div
        className={`max-w-[1200px] w-full mx-auto px-4 sm:px-6 flex flex-col ${
          mobileAppMode ? "py-4 gap-6" : "py-8 sm:py-12 gap-8"
        }`}
      >
        {/* 1) Breadcrumb + Sayfa başlığı */}
        {mobileAppMode ? (
          <h1
            id="reviews-heading"
            ref={headingRef}
            tabIndex={-1}
            className="sr-only"
          >
            Hasta Yorumları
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
                  Hasta Yorumları
                </li>
              </ol>
            </nav>

            <h1
              id="reviews-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] outline-none"
            >
              Hasta Yorumları
            </h1>
          </header>
        )}

        {/* 2) Puan özeti */}
        <section aria-label="Genel puan özeti">
          <div
            className={`px-6 py-6 bg-[#EFECE6]/55 border border-[#E2DDD5] flex flex-wrap items-baseline gap-x-5 gap-y-1 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            <span className="font-display text-4xl sm:text-5xl font-semibold text-[#1E2D24] lining-nums tabular-nums">
              {MAISON.klinik.puan.toFixed(1)} / 5.0
            </span>
            <span className="text-base text-[#55645B] lining-nums tabular-nums">
              {MAISON.klinik.yorumSayisi} Foça&apos;lı evcil hayvan sahibi
            </span>
          </div>
        </section>

        {/* 3) Yorum listesi */}
        <section aria-label="Hasta sahibi yorumları">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((yorum, index) => (
              <article
                key={`${yorum.ad}-${yorum.tur}-${index}`}
                className={`p-6 bg-[#FAF8F5] border border-[#E2DDD5] flex flex-col justify-between gap-4 ${
                  mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div
                    role="img"
                    aria-label={`5 üzerinden ${yorum.puan}`}
                    className="inline-flex items-center gap-1 text-[#1E2D24]"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= yorum.puan
                            ? "fill-[#1E2D24] text-[#1E2D24]"
                            : "fill-transparent text-[#E2DDD5]"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="sr-only">5 üzerinden {yorum.puan}</span>
                  </div>

                  <p className="text-sm text-[#1E2D24] leading-relaxed break-words">
                    {yorum.metin}
                  </p>
                </div>

                <p className="text-xs font-medium text-[#3F4D44]">
                  {yorum.ad} • {yorum.tur} sahibi
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 4) Klinik Deneyiminizi Değerlendirin formu */}
        <section
          aria-labelledby="review-form-heading"
          className="pt-8 border-t border-[#E2DDD5]"
        >
          <div
            className={`max-w-[680px] p-6 sm:p-8 bg-[#FAF8F5] border border-[#E2DDD5] flex flex-col gap-6 ${
              mobileAppMode ? "rounded-[16px]" : "rounded-[4px]"
            }`}
          >
            <h2
              id="review-form-heading"
              className="font-display text-3xl font-semibold text-[#1E2D24]"
            >
              Klinik Deneyiminizi Değerlendirin
            </h2>

            {toastMessage && (
              <div
                className={`px-4 py-3 bg-[#EFECE6] border border-[#1E2D24] text-sm font-medium text-[#1E2D24] ${
                  mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                }`}
              >
                {toastMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {/* Puan */}
              <div className="flex flex-col gap-1.5">
                <span id="rating-label" className="text-sm font-medium text-[#1E2D24]">
                  Puan <span aria-hidden="true">*</span>
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="rating-label"
                  aria-invalid={Boolean(errors.rating)}
                  aria-describedby={errors.rating ? "rating-error" : undefined}
                  className="inline-flex items-center gap-1"
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isChecked = rating === star;
                    const isFilled = star <= rating;
                    const isTabStop = isChecked || (rating === 0 && star === 1);

                    return (
                      <button
                        key={star}
                        ref={(el) => {
                          starRefs.current[star - 1] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={isChecked}
                        aria-label={`${star} yıldız`}
                        tabIndex={isTabStop ? 0 : -1}
                        onClick={() => {
                          setRating(star);
                          if (errors.rating) {
                            setErrors((prev) => ({ ...prev, rating: undefined }));
                          }
                        }}
                        onKeyDown={(e) => handleStarKeyDown(e, star)}
                        className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center border border-transparent hover:bg-[#EFECE6] transition-colors cursor-pointer ${
                          mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                        }`}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            isFilled
                              ? "fill-[#1E2D24] text-[#1E2D24]"
                              : "fill-transparent text-[#55645B]"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
                {errors.rating && (
                  <p
                    id="rating-error"
                    role="alert"
                    className="text-xs font-medium text-[#A33A22]"
                  >
                    {errors.rating}
                  </p>
                )}
              </div>

              {/* Dostunuz */}
              <div className="flex flex-col gap-1.5">
                <span id="pet-type-label" className="text-sm font-medium text-[#1E2D24]">
                  Dostunuz <span aria-hidden="true">*</span>
                </span>
                <div
                  role="group"
                  aria-labelledby="pet-type-label"
                  aria-describedby={errors.petType ? "pet-type-error" : undefined}
                  className="flex items-center gap-2.5"
                >
                  {(["Kedi", "Köpek"] as const).map((type, idx) => {
                    const isSelected = petType === type;
                    return (
                      <button
                        key={type}
                        ref={idx === 0 ? catButtonRef : undefined}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setPetType(type);
                          if (errors.petType) {
                            setErrors((prev) => ({ ...prev, petType: undefined }));
                          }
                        }}
                        className={`min-h-[44px] px-5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                          mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                        } ${
                          isSelected
                            ? "bg-[#1E2D24] text-[#FAF8F5] border border-[#1E2D24]"
                            : "bg-[#FAF8F5] text-[#1E2D24] border border-[#E2DDD5] hover:bg-[#EFECE6]"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
                {errors.petType && (
                  <p
                    id="pet-type-error"
                    role="alert"
                    className="text-xs font-medium text-[#A33A22]"
                  >
                    {errors.petType}
                  </p>
                )}
              </div>

              {/* Adınız (isteğe bağlı) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="review-author"
                  className="text-sm font-medium text-[#1E2D24]"
                >
                  Adınız (isteğe bağlı)
                </label>
                <input
                  id="review-author"
                  type="text"
                  autoComplete="name"
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Örn. Selin K."
                  className={`min-h-[44px] px-3.5 py-2 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                />
              </div>

              {/* Yorumunuz */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="review-comment"
                    className="text-sm font-medium text-[#1E2D24]"
                  >
                    Yorumunuz <span aria-hidden="true">*</span>
                  </label>
                  <span
                    id="review-comment-counter"
                    className="text-xs text-[#3F4D44] lining-nums tabular-nums"
                  >
                    Kalan karakter: {remainingChars}
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  ref={commentRef}
                  rows={4}
                  maxLength={MAX_COMMENT_LENGTH}
                  value={comment}
                  onChange={(e) => {
                    const nextVal = e.target.value.slice(0, MAX_COMMENT_LENGTH);
                    setComment(nextVal);
                    if (errors.comment && nextVal.trim().length >= MIN_COMMENT_LENGTH) {
                      setErrors((prev) => ({ ...prev, comment: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.comment)}
                  aria-describedby={
                    errors.comment
                      ? "review-comment-error review-comment-counter"
                      : "review-comment-counter"
                  }
                  placeholder="Kliniğimizdeki deneyiminizi paylaşın (en az 10 karakter)"
                  className={`p-3.5 bg-[#FAF8F5] border border-[#E2DDD5] text-sm text-[#1E2D24] placeholder:text-[#55645B]/70 resize-y ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                />
                {errors.comment && (
                  <p
                    id="review-comment-error"
                    role="alert"
                    className="text-xs font-medium text-[#A33A22]"
                  >
                    {errors.comment}
                  </p>
                )}
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-disabled={isSubmitting}
                  className={`min-h-[44px] px-6 py-2.5 bg-[#1E2D24] hover:bg-[#2B3E32] disabled:opacity-60 disabled:cursor-not-allowed text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer ${
                    mobileAppMode ? "rounded-[12px]" : "rounded-[4px]"
                  }`}
                >
                  {isSubmitting ? "Gönderiliyor..." : "Yorumu Gönder"}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* 5) Alt koyu zeytin Randevu Al düğmesi */}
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
