export class EarnedBadgeResponseDto {
  badgeCode!: string;
  earnedAt!: Date;
}

export class UserBadgesResponseDto {
  earned!: EarnedBadgeResponseDto[];
  selectedBadgeCode!: string | null;
}
