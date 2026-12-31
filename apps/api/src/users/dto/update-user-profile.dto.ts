import { IsArray, IsEnum, IsString, MaxLength, ValidateIf } from 'class-validator';

import { Genre } from '@repo/db';

import { BIO_MAX_LENGTH } from 'src/auth/constants/auth.constant';
import { IsProfileImageUrl } from 'src/auth/validators/is-profile-image-url.decorator';
import { IsValidNickname } from 'src/auth/validators/is-valid-nickname.decorator';

export class UpdateUserProfileDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsValidNickname()
  nickname?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(BIO_MAX_LENGTH)
  bio?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsProfileImageUrl()
  profileImage?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @IsEnum(Genre, { each: true })
  preferredGenres?: Genre[];
}
