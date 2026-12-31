import { IsValidNickname } from '../validators/is-valid-nickname.decorator';

export class CheckNicknameDto {
  @IsValidNickname()
  nickname!: string;
}
