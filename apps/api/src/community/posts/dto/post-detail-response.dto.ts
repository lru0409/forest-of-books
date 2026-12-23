import { PostWithBookItemResponseDto } from './post-item.dto';

export class PostDetailResponseDto extends PostWithBookItemResponseDto {
  note!: string | null;
  recordCreatedAt!: Date | null; // 별점·제목·노트가 처음 기록된 시각. 기록이 없으면 null
}
