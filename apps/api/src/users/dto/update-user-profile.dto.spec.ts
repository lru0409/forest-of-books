import 'reflect-metadata';

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { UpdateUserProfileDto } from './update-user-profile.dto';

describe('UpdateUserProfileDto', () => {
  const validateProfile = (body: Record<string, unknown>) =>
    validate(plainToInstance(UpdateUserProfileDto, body));

  it('보내지 않은 필드는 검사하지 않음', async () => {
    await expect(validateProfile({})).resolves.toEqual([]);
  });

  it.each(['가나', '책벌레Book1', 'a'.repeat(12)])(
    '2~12자의 한글, 영문, 숫자 닉네임은 통과: %s',
    async (nickname) => {
      await expect(validateProfile({ nickname })).resolves.toEqual([]);
    },
  );

  it.each(['', '가', 'a'.repeat(13), '책 벌레', '책벌레!', 'ㄱㄴㄷ', '책벌레\n', 123])(
    '가입 규칙에 맞지 않는 닉네임은 거부: %j',
    async (nickname) => {
      const errors = await validateProfile({ nickname });
      expect(errors.map((error) => error.property)).toEqual(['nickname']);
    },
  );

  it.each(['', '가'.repeat(160)])('160자 이하 소개는 통과: %j', async (bio) => {
    await expect(validateProfile({ bio })).resolves.toEqual([]);
  });

  it.each(['가'.repeat(161), 123])('160자를 넘거나 문자열이 아닌 소개는 거부: %j', async (bio) => {
    const errors = await validateProfile({ bio });
    expect(errors.map((error) => error.property)).toEqual(['bio']);
  });

  it.each(['nickname', 'bio', 'profileImage', 'preferredGenres'])(
    '%s에 null을 보내면 거부',
    async (field) => {
      const errors = await validateProfile({ [field]: null });
      expect(errors.map((error) => error.property)).toEqual([field]);
    },
  );
});
