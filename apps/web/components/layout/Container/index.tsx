import { cn } from '@/lib/utils';
import { Sidebar } from './Sidebar';
import { MobileHeader } from './MobileHeader';
import { MobileBottomNavigation } from './MobileBottomNavigation';

interface ContainerProps {
  children: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
  showBottomNav?: boolean;
}

export function Container({ children, aside, className, showBottomNav = true }: ContainerProps) {
  return (
    <div className="flex h-dvh min-w-80 flex-col md:flex-row">
      <MobileHeader />
      <Sidebar />
      <main
        className={cn(
          'relative min-h-0 min-w-0 flex-1 overflow-y-auto px-6 pt-6 pb-20 [scrollbar-gutter:stable] md:px-10 md:pt-8 md:pb-10',
          !showBottomNav && 'pb-10',
          className,
        )}
      >
        {children}
      </main>
      {aside}
      {showBottomNav && <MobileBottomNavigation />}
    </div>
  );
}
