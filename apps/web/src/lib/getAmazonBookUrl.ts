function amazonSearch(params: URLSearchParams) {
  const associateTag = process.env.AMAZON_ASSOCIATE_TAG?.trim();

  if (associateTag) {
    params.set("tag", associateTag);
  }

  return `https://www.amazon.co.jp/s?${params}`;
}

export const getAmazonBookUrl = (isbn: string) =>
  amazonSearch(new URLSearchParams({ i: "stripbooks", k: isbn.replace(/[-\s]/g, "") }));

export const getAmazonProductSearchUrl = (keywords: string) =>
  amazonSearch(new URLSearchParams({ k: keywords }));

export const isAmazonAffiliateEnabled = () =>
  Boolean(process.env.AMAZON_ASSOCIATE_TAG?.trim());
