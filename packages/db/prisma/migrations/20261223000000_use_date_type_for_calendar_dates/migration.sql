-- 출간일, 읽기 시작일, 완독일은 시각이 없는 날짜라 DATE로 바꾼다
-- 기존 값은 한국 시각을 UTC로 저장한 timestamp라서, 9시간을 더해 한국 날짜로 변환한다

-- AlterTable
ALTER TABLE "Book" ALTER COLUMN "publishedAt" SET DATA TYPE DATE
  USING ("publishedAt" + interval '9 hours')::date;

-- AlterTable
ALTER TABLE "LibraryEntry" ALTER COLUMN "startedAt" SET DATA TYPE DATE
  USING ("startedAt" + interval '9 hours')::date,
ALTER COLUMN "finishedAt" SET DATA TYPE DATE
  USING ("finishedAt" + interval '9 hours')::date;
