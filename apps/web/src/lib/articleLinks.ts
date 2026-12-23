import { readingQuestions, readingTypes } from "./readingQuiz";

// Only opt in plain, single-link paragraphs. Keep microCMS's original anchor
// (including target, rel and tracking parameters) and its text intact.
const standaloneLink =
  /<p>\s*(<a\s+href=(["'])([^"'<>]+)\2(?:\s+(?:target|rel|title)=(?:"[^"<>]*"|'[^'<>]*'))*\s*>)(<strong>[^<]+<\/strong>|[^<]+)<\/a>\s*<\/p>/gi;

export function renderArticleLinks(html: string) {
  return html.replace(standaloneLink, (paragraph, anchor, _quote, href, label) => {
    if (!label.trim()) return paragraph;

    const path = href
      .split(/[?#]/, 1)[0]
      .replace(/^https:\/\/tsumihon\.com(?=\/)/i, "");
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
    return paragraph;
  });
}
