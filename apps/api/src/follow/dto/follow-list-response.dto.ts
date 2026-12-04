import { CursorPageResponseDto } from 'src/common/pagination/cursor-page-response.dto';

export class FollowUserResponseDto {
  id!: string;
  nickname!: string;
  bio!: string;
  profileImage!: string;
  isFollowing!: boolean;
}

export class FollowListResponseDto extends CursorPageResponseDto(FollowUserResponseDto) {}
