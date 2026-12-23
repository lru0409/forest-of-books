import { Genre } from '@repo/db';
import { CursorPageResponseDto } from 'src/common/pagination/cursor-page-response.dto';

export class PostAuthorDto {
  id!: string;
  nickname!: string;
  profileImage!: string;
  isFollowing!: boolean;
}

export class BookSummaryDto {
  id!: string;
  title!: string;
  author!: string;
  publisher!: string | null;
  coverUrl!: string | null;
  genre!: Genre;
}

export class PostItemResponseDto {
  entryId!: string;
  user!: PostAuthorDto;
  rating!: number | null;
  noteTitle!: string | null;
  notePreview!: string | null; // 노트 본문 앞부분. 잘렸으면 끝에 '…'가 붙는다.
  sharedAt!: Date | null; // 처음 공개한 시각
  likeCount!: number;
  viewCount!: number;
  isLiked!: boolean;
  isBookmarked!: boolean;
}

export class PostWithBookItemResponseDto extends PostItemResponseDto {
  book!: BookSummaryDto;
  myLibraryEntryId!: string | null; // 조회자의 서재에 같은 책이 있으면 그 항목 id
}

export class PostListResponseDto extends CursorPageResponseDto(PostItemResponseDto) {}
