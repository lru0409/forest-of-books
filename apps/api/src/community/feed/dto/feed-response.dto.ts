import { CursorPageResponseDto } from 'src/common/pagination/cursor-page-response.dto';
import { PostWithBookItemResponseDto } from 'src/community/posts/dto';

export class FeedResponseDto extends CursorPageResponseDto(PostWithBookItemResponseDto) {}
