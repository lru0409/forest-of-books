import { Genre } from '@repo/db';

export class UserProfileResponseDto {
  id!: string;
  nickname!: string;
  bio!: string;
  profileImage!: string;
  selectedBadgeCode!: string | null;
  preferredGenres!: Genre[];
  createdAt!: Date;
  followerCount!: number;
  followingCount!: number;
  isFollowing!: boolean;
}
