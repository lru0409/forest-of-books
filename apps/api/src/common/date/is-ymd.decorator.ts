import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches } from 'class-validator';

// 시각 없는 날짜 'YYYY-MM-DD'만 통과시킨다. 2019-02-30처럼 없는 날짜도 거른다
export function IsYmd(): PropertyDecorator {
  return applyDecorators(Matches(/^\d{4}-\d{2}-\d{2}$/), IsISO8601({ strict: true }));
}
