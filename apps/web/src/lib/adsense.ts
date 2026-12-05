export const adsensePublisherId =
  process.env.ADSENSE_PUBLISHER_ID?.trim().match(/^(?:ca-)?(pub-\d{16})$/)?.[1];

export const adsenseBlogFooterSlot =
  process.env.ADSENSE_BLOG_FOOTER_SLOT?.trim().match(/^\d+$/)?.[0];
