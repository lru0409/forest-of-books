import { applyDecorators } from '@nestjs/common';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export function IsValidNickname() {
  return applyDecorators(
    IsString(),
    MinLength(2),
    MaxLength(12),
    Matches(/^[가-힣a-zA-Z0-9]{2,12}$/, {
      message: '닉네임은 2~12자의 한글, 영문, 숫자만 입력해 주세요.',
    }),
  );
}
