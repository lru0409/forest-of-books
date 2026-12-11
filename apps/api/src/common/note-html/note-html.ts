import { convert } from 'html-to-text';
import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'p',
  'h2',
  'h3',
  'strong',
  'em',
  's',
  'blockquote',
  'ul',
  'ol',
  'li',
  'hr',
  'br',
];
const PAGE_PATTERN = /^[1-9]\d{0,4}$/; // 1~99999 쪽

// html을 평문으로 변환한다
export function noteHtmlToText(html: string): string {
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: 'p', options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
      {
        selector: 'h2',
        options: { uppercase: false, leadingLineBreaks: 1, trailingLineBreaks: 1 },
      },
      {
        selector: 'h3',
        options: { uppercase: false, leadingLineBreaks: 1, trailingLineBreaks: 1 },
      },
      {
        selector: 'blockquote',
        format: 'block',
        options: { leadingLineBreaks: 1, trailingLineBreaks: 1 },
      },
      {
        selector: 'ul',
        options: { itemPrefix: ' • ', leadingLineBreaks: 1, trailingLineBreaks: 1 },
      },
      { selector: 'ol', options: { leadingLineBreaks: 1, trailingLineBreaks: 1 } },
      { selector: 'hr', format: 'skip' },
    ],
  })
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '')
    .trimEnd();
}

// 허용 외 태그·속성을 걷어내고, 글자가 하나도 없으면 null로 돌려준다
export function sanitizeNoteHtml(html: string): string | null {
  const sanitized = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { blockquote: ['data-page'] },
    transformTags: {
      blockquote: (tagName, attribs) => {
        const page = attribs['data-page']?.replace(/^0+/, '');
        const nextAttribs: sanitizeHtml.Attributes = {};
        if (page && PAGE_PATTERN.test(page)) nextAttribs['data-page'] = page;
        return { tagName, attribs: nextAttribs };
      },
    },
  }).trim();
  if (noteHtmlToText(sanitized) === '') return null;
  return sanitized;
}
