import { sign } from "node:crypto";
import { unstable_cache } from "next/cache";
import { getBlogPostPreviewsByIds, type BlogPostPreview } from "./microcms";

const tokenUrl = "https://oauth2.googleapis.com/token";
const articlePath = /^\/blog\/([a-zA-Z0-9_-]+)$/;

type AnalyticsReport = {
  rowCount?: number;
  rows?: { dimensionValues?: { value?: string }[] }[];
};

async function getAnalyticsAccessToken(signal: AbortSignal) {
  const email = process.env.GA4_CLIENT_EMAIL;
  const privateKey = process.env.GA4_PRIVATE_KEY;
  if (!email || !privateKey) throw new Error("Missing GA4 credentials.");

  const encode = (claims: object) =>
    Buffer.from(JSON.stringify(claims)).toString("base64url");
  const issuedAt = Math.floor(Date.now() / 1000);
  const jwt = [
    encode({ alg: "RS256", typ: "JWT" }),
    encode({
      iss: email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: tokenUrl,
      iat: issuedAt,
      exp: issuedAt + 300,
    }),
  ].join(".");
  const signature = sign(
    "RSA-SHA256",
    Buffer.from(jwt),
    privateKey.replace(/\\n/g, "\n"),
  );
  const response = await fetch(tokenUrl, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${jwt}.${signature.toString("base64url")}`,
    }),
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error("Google rejected the GA4 credentials.");

  const { access_token: token } = (await response.json()) as {
    access_token?: string;
  };
  if (!token) throw new Error("Google did not return an access token.");
  return token;
}

const getCachedPopularBlogPosts = unstable_cache(
  async (propertyId: string, hostname: string) => {
    const signal = AbortSignal.timeout(4000);
    const token = await getAnalyticsAccessToken(signal);
    const posts: BlogPostPreview[] = [];
    let offset = 0;
    let rowCount = 0;

    do {
      const response = await fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            dateRanges: [{ startDate: "30daysAgo", endDate: "yesterday" }],
            dimensions: [{ name: "pagePath" }],
            metrics: [{ name: "screenPageViews" }],
            dimensionFilter: {
              andGroup: {
                expressions: [
                  {
                    filter: {
                      fieldName: "hostName",
                      stringFilter: { matchType: "EXACT", value: hostname },
                    },
                  },
                  {
                    filter: {
                      fieldName: "pagePath",
                      stringFilter: {
                        matchType: "FULL_REGEXP",
                        value: articlePath.source,
                        caseSensitive: true,
                      },
                    },
                  },
                ],
              },
            },
            orderBys: [
              { metric: { metricName: "screenPageViews" }, desc: true },
              {
                dimension: {
                  dimensionName: "pagePath",
                  orderType: "ALPHANUMERIC",
                },
              },
            ],
            limit: "100",
            offset: String(offset),
          }),
          cache: "no-store",
          signal,
        },
      );
      if (!response.ok) throw new Error("Could not read the GA4 report.");

      const { rows = [], rowCount: total } =
        (await response.json()) as AnalyticsReport;
      if (rows.length === 0) break;

      const ids = rows.flatMap(({ dimensionValues }) => {
        const id = articlePath.exec(dimensionValues?.[0]?.value ?? "")?.[1];
        return id ? [id] : [];
      });
      const publishedPosts = await getBlogPostPreviewsByIds(ids, signal);
      const byId = new Map(publishedPosts.map((post) => [post.id, post]));
      for (const id of ids) {
        const post = byId.get(id);
        if (post) posts.push(post);
        if (posts.length === 3) return posts;
      }

      offset += rows.length;
      rowCount = total ?? offset;
    } while (offset < rowCount);

    return posts;
  },
  ["popular-blog-posts"],
  { revalidate: 3600, tags: ["blog"] },
);

export async function getPopularBlogPosts() {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (
    !propertyId ||
    !/^\d+$/.test(propertyId) ||
    !process.env.GA4_CLIENT_EMAIL ||
    !process.env.GA4_PRIVATE_KEY
  ) {
    return [];
  }

  try {
    const hostname = new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://tsumihon.com",
    ).hostname;
    return await getCachedPopularBlogPosts(propertyId, hostname);
  } catch {
    console.warn(
      "ブログの人気記事を取得できませんでした。GA4の接続設定をご確認ください。",
    );
    return [];
  }
}
