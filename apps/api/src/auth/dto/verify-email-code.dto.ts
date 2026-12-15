import { IsEmail, IsString } from 'class-validator';

export class VerifyEmailCodeDto {
  @IsEmail()
  email!: string;

  @IsString()
  code!: string;
}
