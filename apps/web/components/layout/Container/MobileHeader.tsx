import Link from 'next/link';

import { LoginButton } from './LoginButton';

export function MobileHeader() {
  return (
    <header className="bg-primary text-primary-foreground sticky top-0 z-40 flex items-center justify-between px-4 py-3 shadow-sm md:hidden">
      <Link href="/" className="font-serif text-xl font-bold">
        책의 숲
      </Link>
      <LoginButton placement="header" />
    </header>
  );
}
