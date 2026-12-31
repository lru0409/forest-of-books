import { IsEmail, IsString, IsUUID } from 'class-validator';

import { IsValidPassword } from '../validators/is-valid-password.decorator';

export class ResetPasswordDto {
  @IsEmail()
  email!: string;

  @IsUUID()
  verificationId!: string;

  @IsString()
  code!: string;

  @IsValidPassword()
  newPassword!: string;
}
