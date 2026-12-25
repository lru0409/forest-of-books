import { IsEmail, IsString } from 'class-validator';

export class VerifySignupCodeDto {
  @IsEmail()
  email!: string;

  @IsString()
  code!: string;
}
