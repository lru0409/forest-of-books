import { type Type } from '@nestjs/common';

export function CursorPageResponseDto<T>(itemType: Type<T>) {
  abstract class CursorPage {
    static readonly itemType = itemType;

    items!: T[];
    nextCursor!: string | null;
  }
  return CursorPage;
}
