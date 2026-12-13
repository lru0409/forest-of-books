import Blockquote from '@tiptap/extension-blockquote';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    bookQuote: {
      setQuotePage: (page: string | null) => ReturnType; // 현재 인용구의 쪽수를 바꾼다.
    };
  }
}

// 책 속 문장 인용. 기본 인용구에 쪽수(data-page)를 붙일 수 있게 확장한다
export const BookQuote = Blockquote.extend({
  addAttributes() {
    return {
      page: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-page'),
        renderHTML: (attributes) =>
          attributes.page ? { 'data-page': attributes.page as string } : {},
      },
    };
  },

  addCommands() {
    return {
      ...this.parent?.(),
      setQuotePage:
        (page) =>
        ({ commands }) =>
          commands.updateAttributes(this.name, { page }),
    };
  },
});
