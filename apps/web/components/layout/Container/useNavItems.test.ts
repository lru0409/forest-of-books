import { describe, expect, it } from 'vitest';

import { isNavItemActive } from './useNavItems';

describe('isNavItemActive', () => {
  describe('community (/)', () => {
    it.each(['/', '/books/book-1', '/posts/entry-1', '/rankings/books', '/rankings/users'])(
      'is active on %s',
      (pathname) => {
        expect(isNavItemActive(pathname, '/')).toBe(true);
      },
    );

    it.each(['/notes', '/profile', '/books', '/books/', '/posts'])(
      'is not active on %s',
      (pathname) => {
        expect(isNavItemActive(pathname, '/')).toBe(false);
      },
    );

    it("is active on another user's profile", () => {
      expect(isNavItemActive('/profile/other-id', '/', 'me-id')).toBe(true);
    });

    it('is active on any user profile when logged out', () => {
      expect(isNavItemActive('/profile/other-id', '/')).toBe(true);
    });

    it.each(['/profile/me-id', '/profile/edit'])(
      'is not active on own profile page %s',
      (pathname) => {
        expect(isNavItemActive(pathname, '/', 'me-id')).toBe(false);
      },
    );
  });

  describe('profile (/profile)', () => {
    it.each(['/profile', '/profile/edit', '/profile/me-id'])(
      'is active on %s for own id',
      (pathname) => {
        expect(isNavItemActive(pathname, '/profile', 'me-id')).toBe(true);
      },
    );

    it("is not active on another user's profile", () => {
      expect(isNavItemActive('/profile/other-id', '/profile', 'me-id')).toBe(false);
    });

    it('does not match a user profile path when logged out', () => {
      expect(isNavItemActive('/profile/other-id', '/profile')).toBe(false);
    });
  });

  describe('other items', () => {
    it('matches by prefix', () => {
      expect(isNavItemActive('/notes/add', '/notes')).toBe(true);
      expect(isNavItemActive('/settings/password', '/settings')).toBe(true);
      expect(isNavItemActive('/saved', '/saved')).toBe(true);
    });

    it('does not match unrelated paths', () => {
      expect(isNavItemActive('/profile', '/notes')).toBe(false);
    });
  });
});
