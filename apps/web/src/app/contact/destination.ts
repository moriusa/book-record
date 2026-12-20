export const googleFormEmbedUrl = process.env.NEXT_PUBLIC_GOOGLE_FORM_EMBED_URL;
// The field IDs and exact choice values in contactFields belong to this form.
// If a different form is configured, use its own fields instead.
export const contactForm =
  "https://docs.google.com/forms/d/e/1FAIpQLSdOwn6DJTyiCnQ8JlFX0X33RwPJIbt_AfbRn7LgROXad6ncdw/";
export const useCustomForm =
  googleFormEmbedUrl?.split(/[?#]/)[0] === contactForm + "viewform";
