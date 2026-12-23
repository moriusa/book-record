import { readingQuestions, readingTypes } from "./readingQuiz";

// Only opt in plain, single-link paragraphs. Keep microCMS's original anchor
// (including target, rel and tracking parameters) and its text intact.
const standaloneLink =
  /<p>\s*(<a\s+href=(["'])([^"'<>]+)\2(?:\s+(?:target|rel|title)=(?:"[^"<>]*"|'[^'<>]*'))*\s*>)(<strong>[^<]+<\/strong>|[^<]+)<\/a>\s*<\/p>/gi;

function sitePath(href: string) {
  const path = href.split(/[?#]/, 1)[0];
  if (/^https:\/\/tsumihon\.com$/i.test(path)) return "/";
  const local = path.replace(/^https:\/\/tsumihon\.com(?=\/)/i, "");
  if (!local.startsWith("/") || local.startsWith("//") || /[\\&\s]/.test(local)) {
    return null;
  }
  return local;
}

function serviceLinkStyle(path: string) {
  if (path === "/") return "article-home";
  if (/^\/books\/search\/?$/.test(path)) return "article-search";
  if (/^\/books\/(?:\d{13}|\d{9}[\dXx])\/?$/.test(path)) return "article-book";
  return "article-page";
}

export function renderArticleLinks(html: string) {
  return html.replace(standaloneLink, (paragraph, anchor, _quote, href, label) => {
    const path = sitePath(href);
    if (!path || !label.trim()) return paragraph;

    if (/^\/reading-quiz\/?$/.test(path)) {
      return `<p class="article-link article-quiz">${anchor}
        <span class="article-link-kicker">全${readingQuestions.length}問　·　${readingTypes.length}タイプ</span>
        <span class="article-quiz-title">あなたはどんな読書家？</span>
        <span class="article-quiz-copy">「物語に泊まる」派？<br>それとも「一文を集める」派？</span>
        <span class="article-quiz-action">${label}</span>
      </a></p>`;
    }
    if (/^\/blog\/[a-z0-9_-]+\/?$/i.test(path)) {
      return `<p class="article-link article-next">${anchor}
        <span><span class="article-link-kicker">関連記事</span>${label}</span>
      </a></p>`;
    }
    return `<p class="article-link article-service ${serviceLinkStyle(path)}">${anchor}<span>${label}</span></a></p>`;
  });
}
