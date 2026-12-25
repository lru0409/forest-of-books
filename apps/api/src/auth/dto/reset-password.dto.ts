import { IsEmail, IsString } from 'class-validator';

import { IsValidPassword } from '../validators/is-valid-password.decorator';

export class ResetPasswordDto {
  @IsEmail()
  email!: string;

  @IsString()
  code!: string;

  @IsValidPassword()
  newPassword!: string;
}
