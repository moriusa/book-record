"use client";

import type { BookStatus } from "@/types/book";
import {
  Controller,
  type Control,
  type UseFormRegister,
  type UseFormWatch,
} from "react-hook-form";
import { LuBookPlus } from "react-icons/lu";
import { RiCheckLine } from "react-icons/ri";
import { getToday } from "./recordDate";
import { StatusStamp, filterOptions } from "./StatusStamp";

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
        {editing ? (
          <RiCheckLine aria-hidden="true" />
        ) : (
          <LuBookPlus aria-hidden="true" />
        )}
        {editing
          ? pending
            ? "保存中…"
            : "変更を保存"
          : pending
            ? "登録中…"
            : "本棚に追加"}
      </button>
    </div>
  );
}

export default function BookFormFields({ control, register, watch }: Props) {
  const status = watch("status");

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
              {filterOptions.map(
                ({ value, label }) =>
                  value !== "ALL" && (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={field.value === value}
                      onClick={() => field.onChange(value)}
                    >
                      <StatusStamp status={value} />
                      {label}
                      {field.value === value && (
                        <RiCheckLine aria-hidden="true" />
                      )}
                    </button>
                  ),
              )}
            </div>
          )}
        />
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
          <div role="group" aria-labelledby="rating-label">
            <div className="record-form-rating">
              <span className="record-form-label" id="rating-label">
                この本の評価 <BookFieldBadge />
              </span>
              {field.value && (
                <button
                  className="record-form-clear"
                  type="button"
                  onClick={() => field.onChange(null)}
                >
                  評価を消す
                </button>
              )}
            </div>
            <div className="record-form-stars">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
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
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    {field.value === rating && (
                      <path
                        fill="currentColor"
                        d="M33 0Q34 5 37 6 34 7 33 12 32 7 29 6 32 5 33 0M4 26l2 4-2 4-2-4Z"
                      />
                    )}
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
        <textarea
          id="review"
          rows={4}
          {...register("review")}
          className="record-form-input"
          placeholder={prompts[status]}
        />
      </label>
    </>
  );
}
