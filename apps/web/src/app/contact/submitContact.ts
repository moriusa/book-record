"use server";

import { contactForm, useCustomForm } from "./destination";
import { device, message, topic, topics } from "./contactFields";

// Google can return a form or a challenge with HTTP 200. Accept only the
// confirmation page, never a redirect or an echoed field on a form.
function isReceipt(html: string) {
  if (/<form\b/i.test(html)) return false;
  return (
    />\s*(?:Your response has been recorded\.|回答を記録しました。)\s*</i.test(
      html,
    ) ||
    (html.includes(`href="${contactForm}viewform?`) &&
      html.includes("usp=form_confirm"))
  );
}

export async function submitContact(data: FormData) {
  if (!useCustomForm || !(data instanceof FormData)) return "invalid";

  const selected = topics.find((item) => item.value === data.get(topic));
  const text = data.get(message);
  const email = data.get("emailAddress");
  const platform = data.get(device) ?? "";
  if (
    !selected ||
    typeof text !== "string" ||
    !text.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof platform !== "string"
  )
    return "invalid";

  const body = new URLSearchParams({
    [topic]: selected.value,
    [message]: text,
    emailAddress: email,
    [device]: platform,
    [topic + "_sentinel"]: "",
    fvv: "1",
    pageHistory: "0",
  });
  try {
    const response = await fetch(contactForm + "formResponse?hl=en", {
      method: "POST",
      body,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (response.status === 200 && isReceipt(await response.text()))
      return selected.art;
  } catch {
    // A lost response doesn't mean that Google didn't receive the letter.
    // Don't log contact data or automatically submit it again.
  }
  return "unconfirmed";
}
