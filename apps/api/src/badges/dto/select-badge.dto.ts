import { IsString, ValidateIf } from 'class-validator';

export class SelectBadgeDto {
  // null이면 대표 뱃지 해제
  @ValidateIf((_, value) => value !== null)
  @IsString()
  badgeCode!: string | null;
}
