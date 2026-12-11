import { noteHtmlToText, sanitizeNoteHtml } from './note-html';

describe('note-html', () => {
  describe('sanitizeNoteHtml', () => {
    it('에디터가 만드는 태그는 그대로 둠 (빈 태그는 self-closing으로 직렬화)', () => {
      const html =
        '<h2>제목</h2><p><strong>굵게</strong> <em>기울임</em> <s>취소</s><br>줄바꿈</p>' +
        '<ul><li>하나</li></ul><ol><li>둘</li></ol><hr><h3>소제목</h3>';

      expect(sanitizeNoteHtml(html)).toBe(
        '<h2>제목</h2><p><strong>굵게</strong> <em>기울임</em> <s>취소</s><br />줄바꿈</p>' +
          '<ul><li>하나</li></ul><ol><li>둘</li></ol><hr /><h3>소제목</h3>',
      );
    });

    it('script 태그는 내용째 제거', () => {
      expect(sanitizeNoteHtml('<p>안녕</p><script>alert(1)</script>')).toBe('<p>안녕</p>');
    });

    it('on* 속성과 허용 외 속성은 제거', () => {
      expect(sanitizeNoteHtml('<p onclick="alert(1)" class="x" style="color:red">안녕</p>')).toBe(
        '<p>안녕</p>',
      );
    });

    it('허용 외 태그는 벗기고 글자는 남김', () => {
      expect(
        sanitizeNoteHtml(
          '<p><a href="javascript:alert(1)">링크</a><img src=x onerror=alert(1)></p>',
        ),
      ).toBe('<p>링크</p>');
    });

    it('인용구의 숫자 data-page는 유지', () => {
      const html = '<blockquote data-page="123"><p>책 속 문장</p></blockquote>';

      expect(sanitizeNoteHtml(html)).toBe(html);
    });

    it('인용구 data-page의 앞자리 0은 떼서 저장', () => {
      expect(sanitizeNoteHtml('<blockquote data-page="007"><p>문장</p></blockquote>')).toBe(
        '<blockquote data-page="7"><p>문장</p></blockquote>',
      );
    });

    it.each([
      ['0', '0'],
      ['6자리 이상', '123456'],
      ['음수', '-1'],
    ])('인용구 data-page가 1~99999가 아니면 제거 (%s)', (_, page) => {
      expect(sanitizeNoteHtml(`<blockquote data-page="${page}"><p>문장</p></blockquote>`)).toBe(
        '<blockquote><p>문장</p></blockquote>',
      );
    });

    it('인용구의 숫자가 아닌 data-page와 다른 속성은 제거', () => {
      expect(
        sanitizeNoteHtml('<blockquote data-page="x&quot;" cite="u"><p>문장</p></blockquote>'),
      ).toBe('<blockquote><p>문장</p></blockquote>');
    });

    it.each([
      ['빈 문자열', ''],
      ['빈 문단', '<p></p>'],
      ['공백 문단들', '<p> </p><p></p>'],
      ['구분선만', '<hr>'],
      ['스크립트만', '<script>alert(1)</script>'],
    ])('글자가 없으면 null (%s)', (_, html) => {
      expect(sanitizeNoteHtml(html)).toBeNull();
    });
  });

  describe('noteHtmlToText', () => {
    it('문단은 줄바꿈으로 구분', () => {
      expect(noteHtmlToText('<p>첫 문단</p><p>둘째 문단</p>')).toBe('첫 문단\n둘째 문단');
    });

    it('엔티티는 디코드', () => {
      expect(noteHtmlToText('<p>A &amp; B &lt;C&gt;</p>')).toBe('A & B <C>');
    });

    it('제목은 대문자로 바꾸지 않음', () => {
      expect(noteHtmlToText('<h2>Hello</h2>')).toBe('Hello');
    });

    it('인용구는 접두어 없이 본문만', () => {
      expect(noteHtmlToText('<blockquote data-page="12"><p>문장</p></blockquote>')).toBe('문장');
    });

    it('글머리 목록은 번호 목록과 같은 들여쓰기의 • 접두어', () => {
      expect(noteHtmlToText('<ul><li><p>하나</p></li><li><p>둘</p></li></ul>')).toBe(
        ' • 하나\n • 둘',
      );
      expect(noteHtmlToText('<ol><li><p>하나</p></li><li><p>둘</p></li></ol>')).toBe(
        ' 1. 하나\n 2. 둘',
      );
    });

    it('목록과 인용구 앞뒤도 문단처럼 줄바꿈 한 번', () => {
      expect(
        noteHtmlToText(
          '<p>앞</p><ul><li><p>가</p></li></ul><ol><li><p>나</p></li></ol>' +
            '<blockquote><p>인용</p></blockquote><p>뒤</p>',
        ),
      ).toBe('앞\n • 가\n 1. 나\n인용\n뒤');
    });

    it('강조·취소선은 글자만 남기고 br은 줄바꿈', () => {
      expect(
        noteHtmlToText('<p><strong>굵게</strong> <em>기울</em> <s>취소</s><br />다음</p>'),
      ).toBe('굵게 기울 취소\n다음');
    });

    it('빈 문단이 여러 개여도 빈 줄은 하나까지만', () => {
      expect(noteHtmlToText('<p>a</p><p></p><p></p><p></p><p>b</p>')).toMatch(/^a\n{1,2}b$/);
    });
  });
});
