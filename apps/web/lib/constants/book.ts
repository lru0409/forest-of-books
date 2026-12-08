import { Circle, CheckCircle2, PauseCircle, PlayCircle, type LucideIcon } from 'lucide-react';

import type { Genre } from '../types/book';
import type { ReadingStatus } from '../types/library';

export const GENRE_LABELS: Record<Genre, string> = {
  LITERATURE: '문학',
  PHILOSOPHY_PSYCHOLOGY_RELIGION: '철학·심리·종교',
  SELF_DEVELOPMENT: '자기계발',
  SOCIAL_POLITICS: '사회·정치',
  ECONOMICS_BUSINESS: '경제·경영',
  SCIENCE: '과학',
  TECHNOLOGY_IT: '기술·IT',
  HEALTH_LIFESTYLE: '건강·생활',
  ART_CULTURE: '예술·대중문화',
  LANGUAGE: '언어·외국어',
  HISTORY: '역사·인물',
  TRAVEL: '여행·지리',
  CHILDREN: '어린이',
  TEEN: '청소년',
  COMICS: '만화',
  OTHER: '기타',
};

export const GENRES = Object.keys(GENRE_LABELS) as Genre[];

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  NOT_STARTED: '읽지 않음',
  READING: '읽는 중',
  COMPLETED: '완독',
  ON_HOLD: '보류',
};

export const READING_STATUS_ICONS: Record<ReadingStatus, LucideIcon> = {
  NOT_STARTED: Circle,
  READING: PlayCircle,
  COMPLETED: CheckCircle2,
  ON_HOLD: PauseCircle,
};

export const READING_STATUS_STYLES: Record<ReadingStatus, string> = {
  NOT_STARTED: 'border border-primary/15 bg-muted text-foreground',
  READING: 'border border-transparent bg-secondary text-white',
  COMPLETED: 'border border-transparent bg-primary text-primary-foreground',
  ON_HOLD: 'border border-dashed border-secondary bg-transparent text-primary',
};

export const READING_STATUSES = Object.keys(READING_STATUS_LABELS) as ReadingStatus[];

export const BOOK_COLORS: string[] = [
  '#A27873',
  '#B78C6D',
  '#A0967D',
  '#81766A',
  '#717B72',
  '#93A07B',
  '#719677',
  '#648789',
  '#667D8C',
  '#6180A1',
  '#7C7392',
  '#A77F8E',
];
