import { IsString, IsArray, IsEnum, IsEmail, IsUUID, MaxLength } from 'class-validator';

import { Genre } from '@repo/db';
import { BIO_MAX_LENGTH } from '../constants/auth.constant';
import { IsProfileImageUrl } from '../validators/is-profile-image-url.decorator';
import { IsValidNickname } from '../validators/is-valid-nickname.decorator';
import { IsValidPassword } from '../validators/is-valid-password.decorator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsUUID()
  emailVerificationId!: string;

  @IsString()
  emailVerificationCode!: string;

  @IsValidPassword()
  password!: string;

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
