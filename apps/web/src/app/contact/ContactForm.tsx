"use client";

import { useState, useRef, useTransition } from "react";
import { RiCheckLine } from "react-icons/ri";
import { BookFieldBadge } from "@/components/ui/BookFormFields";
import "@/components/ui/journal.css";
import { PostageArt, FlyingLetter } from "./PostageArt";
import ClearDraft from "./ClearDraft";
import {
  device,
  message,
  topic,
  topics,
  defaultPrompt,
  type Stamp,
} from "./contactFields";
import { submitContact } from "./submitContact";
import styles from "./contact.module.css";

export default function ContactForm({
  onSent,
}: {
  onSent: (stamp: Stamp) => void;
}) {
  const [selection, setSelection] = useState<(typeof topics)[number]>();
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"invalid" | "unconfirmed" | null>(null);
  const [sending, startTransition] = useTransition();
  const submitting = useRef(false);

  function send(data: FormData) {
    if (submitting.current) return;
    submitting.current = true;
    setStatus(null);
    startTransition(async () => {
      try {
        const result = await submitContact(data);
        if (result === "invalid" || result === "unconfirmed") setStatus(result);
        else onSent(result);
      } catch {
        setStatus("unconfirmed");
      } finally {
        submitting.current = false;
      }
    });
  }

  return (
    <form
      method="post"
      className={styles.form}
      onSubmit={(event) => {
        // Keep uncontrolled fields intact on failure, including the long message.
        event.preventDefault();
        send(new FormData(event.currentTarget));
      }}
      onInvalid={(event) => {
        const field = event.target;
        if (
          !(
            field instanceof HTMLInputElement ||
            field instanceof HTMLTextAreaElement
          )
        )
          return;
        event.preventDefault();
        setErrors((current) => ({ ...current, [field.name]: true }));
        if (
          field ===
          event.currentTarget.querySelector("input:invalid, textarea:invalid")
        )
          field.focus();
      }}
      onChange={(event) => {
        const field = event.target;
        if (
          !(
            field instanceof HTMLInputElement ||
            field instanceof HTMLTextAreaElement
          )
        )
          return;
        if (field instanceof HTMLTextAreaElement) {
          field.setCustomValidity(
            field.value.trim() ? "" : "お問い合わせ内容を入力してください。",
          );
        }
        if (errors[field.name] && field.validity.valid)
          setErrors((current) => ({ ...current, [field.name]: false }));
      }}
      onReset={(event) => {
        event.currentTarget.querySelector("textarea")?.setCustomValidity("");
        setErrors({});
        setStatus(null);
        setSelection(undefined);
      }}
    >
      <fieldset disabled={sending}>
        <legend className="record-form-label">
          お問い合わせの種類
          <BookFieldBadge required />
        </legend>
        <div className={styles.topics}>
          {topics.map((item) => (
            <label key={item.art} className={styles.choice}>
              <input
                type="radio"
                name={topic}
                value={item.value}
                required
                aria-describedby={errors[topic] ? "topic-error" : undefined}
                onChange={() => setSelection(item)}
              />
              <RiCheckLine aria-hidden="true" />
              <PostageArt kind={item.art} />
              {item.label}
            </label>
          ))}
        </div>
        {errors[topic] && (
          <p className={styles.error} id="topic-error" role="alert">
            種類をひとつ選んでください。
          </p>
        )}
      </fieldset>
      <div>
        <label className="record-form-label" htmlFor="contact-message">
          お問い合わせ内容
          <BookFieldBadge required />
        </label>
        <textarea
          id="contact-message"
          name={message}
          required
          rows={4}
          readOnly={sending}
          className={`record-form-input ${styles.paper}`}
          placeholder={selection?.prompt ?? defaultPrompt}
          aria-invalid={errors[message]}
          aria-describedby={errors[message] ? "message-error" : undefined}
        />
        {errors[message] && (
          <p className={styles.error} id="message-error" role="alert">
            お問い合わせ内容を入力してください。
          </p>
        )}
      </div>
      <div className={styles.details}>
        <div>
          <label className="record-form-label" htmlFor="contact-email">
            メールアドレス
            <BookFieldBadge required />
          </label>
          <input
            id="contact-email"
            name="emailAddress"
            type="email"
            autoComplete="email"
            readOnly={sending}
            className="record-form-input"
            placeholder="you@example.com"
            required
            pattern=".+@.+\..+"
            aria-invalid={errors.emailAddress}
            aria-describedby={errors.emailAddress ? "email-error" : undefined}
          />
          {errors.emailAddress && (
            <p className={styles.error} id="email-error" role="alert">
              返信先のメールアドレスを正しく入力してください。
            </p>
          )}
        </div>
        <div>
          <label className="record-form-label" htmlFor="contact-device">
            利用端末・ブラウザ
            <BookFieldBadge />
          </label>
          <input
            id="contact-device"
            name={device}
            readOnly={sending}
            className="record-form-input"
            placeholder="例）iPhone、Safari"
          />
        </div>
      </div>
      <div className={styles.actions}>
        {status ? (
          <p className={styles.problem} role="alert">
            {status === "invalid"
              ? "入力内容をご確認ください。送信されていません。"
              : "送信結果を確認できませんでした。すでに届いている可能性があります。入力内容はこの画面に残しています。"}
          </p>
        ) : (
          <p role="status">
            {sending
              ? "お手紙を届けています…"
              : "送信内容は Google フォームで取り扱います。"}
          </p>
        )}
        <button type="submit" className={styles.send} disabled={sending}>
          <FlyingLetter />
          {sending ? "送信中…" : "お問い合わせを送信"}
        </button>
        <ClearDraft disabled={sending} stamp={selection?.art} />
      </div>
    </form>
  );
}
