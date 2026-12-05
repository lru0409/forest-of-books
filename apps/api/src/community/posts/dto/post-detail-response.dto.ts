import { PostWithBookItemResponseDto } from './post-item.dto';

export class PostDetailResponseDto extends PostWithBookItemResponseDto {
  note!: string | null;
}
