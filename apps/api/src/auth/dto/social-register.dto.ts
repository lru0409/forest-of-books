import { IsString, IsArray, IsEnum, MaxLength } from 'class-validator';

import { Genre } from '@repo/db';
import { BIO_MAX_LENGTH } from '../constants/auth.constant';
import { IsProfileImageUrl } from '../validators/is-profile-image-url.decorator';
import { IsValidNickname } from '../validators/is-valid-nickname.decorator';

export class SocialRegisterDto {
  @IsValidNickname()
  nickname!: string;

  @IsString()
  @MaxLength(BIO_MAX_LENGTH)
  bio!: string;

  @IsProfileImageUrl()
  profileImageUrl!: string;

  @IsArray()
  @IsEnum(Genre, { each: true })
  preferredGenres!: Genre[];
}
