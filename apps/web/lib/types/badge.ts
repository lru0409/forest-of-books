import type { LucideIcon } from 'lucide-react';

export interface Badge {
  code: string;
  icon: LucideIcon;
  bgGradient: string;
  glowColor: string;
  title: string;
  description: string;
}

export interface EarnedBadge {
  badgeCode: string;
  earnedAt: string;
}

export interface UserBadges {
  earned: EarnedBadge[];
  selectedBadgeCode: string | null;
}
