"use client";

import type { BookStatus } from "@/types/book";
import { useEffect, useRef } from "react";
import {
  Controller,
  type Control,
  type UseFormRegister,
  type UseFormWatch,
} from "react-hook-form";
import { RiCheckLine } from "react-icons/ri";
import { getToday } from "./recordDate";
import { bookStatusOptions, StatusHint } from "./StatusStamp";
import { StatusSeal } from "./StatusSeal";
import {
  BindingBook,
  BindingSprig,
  Daybreak,
  MemoQuill,
  RatingLandscape,
} from "./JournalDetails";
import { JournalHorizon } from "./JournalLandscape";

export type BookFormValues = {
  status: BookStatus;
  completedAt: string | null;
  rating: number | null;
  review: string | null;
};

type Props = {
  control: Control<BookFormValues>;
  register: UseFormRegister<BookFormValues>;
  watch: UseFormWatch<BookFormValues>;
};

const prompts: Record<BookStatus, string> = {
  WANT_TO_READ: "この本が気になったきっかけは？",
  READING: "心に留まった一節や、次に読むページなど",
  COMPLETED: "読み終えた今、心に残っていることは？",
  ON_HOLD: "本を手にした日のことや、読みたい季節など",
};

export function BookFieldBadge({ required = false }: { required?: boolean }) {
  return (
    <small className={required ? "record-form-required" : undefined}>
      {required ? "必須" : "任意"}
    </small>
  );
}

export function BookSubmit({
  editing,
  pending,
  error,
}: {
  editing?: boolean;
  pending: boolean;
  error: string | null;
}) {
  return (
    <div className="record-form-actions">
      {error && (
        <p role="alert" className="mb-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} aria-busy={pending}>
        <BindingSprig />
        <span className="record-form-imprint">
          <BindingBook editing={editing} pending={pending} />
          <span>
            {editing
              ? pending
                ? "保存中…"
                : "変更を保存"
              : pending
                ? "登録中…"
                : "本棚に追加"}
          </span>
        </span>
        <BindingSprig />
        <span className="record-form-ribbon" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function BookFormFields({ control, register, watch }: Props) {
  const status = watch("status");
  const selectedStar = useRef<HTMLButtonElement>(null);

  // A software keyboard may shrink only the visual viewport after the browser
  // has already scrolled the focused field into view.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let frame = 0;
    const revealField = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const input = document.activeElement;
        if (
          viewport.scale !== 1 ||
          !input?.matches(".record-form-sheet :is(input, textarea)")
        )
          return;
        const rect = input.getBoundingClientRect();
        const bottom = viewport.offsetTop + viewport.height;
        if (rect.height + 32 <= viewport.height && rect.bottom > bottom - 16) {
          window.scrollBy({
            top: rect.bottom - bottom + 16,
            behavior: "instant",
          });
        }
      });
    };
    viewport.addEventListener("resize", revealField);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", revealField);
    };
  }, []);

  return (
    <>
      <fieldset className="record-form-status">
        <legend className="record-form-label">
          読書ステータス <BookFieldBadge required />
        </legend>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <div className="record-form-options">
              {bookStatusOptions.map(({ value, label, compact }) => (
                <button
                  key={value}
                  ref={field.value === value ? field.ref : undefined}
                  type="button"
                  data-status={value}
                  aria-pressed={field.value === value}
                  onClick={() => field.onChange(value)}
                >
                  <StatusSeal status={value} className="record-form-seal" />
                  <span className={compact ? "record-form-long" : undefined}>
                    {label}
                  </span>
                  {compact && (
                    <span className="record-form-short">{compact}</span>
                  )}
                  <span className="record-form-landscape" aria-hidden="true">
                    <JournalHorizon status={value} />
                  </span>
                  {field.value === value && (
                    <RiCheckLine
                      className="record-form-check"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        />
        <StatusHint />
        {status === "COMPLETED" && (
          <Controller
            name="completedAt"
            control={control}
            defaultValue={getToday()}
            render={({ field }) => (
              <div className="record-form-date">
                <label className="record-form-label" htmlFor="completedAt">
                  読み終わった日 <BookFieldBadge />
                </label>
                <div className="record-form-calendar">
                  <span className="record-form-weekday" id="completed-weekday">
                    {field.value
                      ? "日月火水木金土"[
                          new Date(field.value + "T12:00:00").getDay()
                        ]
                      : "–"}
                    {field.value && <span className="sr-only">曜日</span>}
                  </span>
                  <input
                    {...field}
                    value={field.value ?? ""}
                    id="completedAt"
                    aria-describedby="completed-weekday"
                    type="date"
                    className="record-form-input"
                  />
                  <button
                    type="button"
                    onClick={() => field.onChange(getToday())}
                  >
                    <Daybreak />
                    今日
                  </button>
                </div>
              </div>
            )}
          />
        )}
      </fieldset>

      <Controller
        name="rating"
        control={control}
        render={({ field }) => (
          <div
            className="record-form-score"
            role="group"
            aria-labelledby="rating-label"
          >
            <div className="record-form-rating">
              <span className="record-form-label" id="rating-label">
                この本の評価 <BookFieldBadge />
              </span>
              <span className="record-form-points" aria-hidden="true">
                {field.value ? `${field.value}点` : null}
              </span>
              <button
                className="record-form-clear"
                type="button"
                disabled={!field.value}
                onClick={() => {
                  selectedStar.current?.focus({ preventScroll: true });
                  field.onChange(null);
                }}
              >
                評価を消す
              </button>
            </div>
            <div className="record-form-stars">
              <RatingLandscape rating={field.value} />
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  ref={field.value === rating ? selectedStar : undefined}
                  type="button"
                  onClick={() =>
                    field.onChange(field.value === rating ? null : rating)
                  }
                  aria-label={`${rating}点`}
                  aria-pressed={field.value === rating}
                  data-lit={rating <= (field.value ?? 0)}
                >
                  <svg aria-hidden="true" viewBox="0 0 40 40">
                    <path
                      d="M20 4 24.9 14.7 36.5 16 28 24 30.2 35.2 20 29.5 9.8 35.2 12 24 3.5 16 15.1 14.7Z"
                      stroke="currentColor"
                      strokeWidth="2.25"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        )}
      />

      <label className="record-form-note">
        <span className="record-form-label">
          感想・メモ <BookFieldBadge />
        </span>
        <span className="record-form-paper">
          <textarea
            id="review"
            rows={4}
            {...register("review")}
            className="record-form-input"
            placeholder={prompts[status]}
          />
          <MemoQuill />
        </span>
      </label>
    </>
  );
}
