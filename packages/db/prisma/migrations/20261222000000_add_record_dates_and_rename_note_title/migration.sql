-- AlterTable
ALTER TABLE "Book" ADD COLUMN     "publishedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "LibraryEntry" ADD COLUMN     "finishedAt" TIMESTAMP(3),
ADD COLUMN     "recordCreatedAt" TIMESTAMP(3),
ADD COLUMN     "recordUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "startedAt" TIMESTAMP(3);

-- 한줄평(comment)은 실제로 기록 제목으로 쓰이고 있어서 이름을 바꾼다
ALTER TABLE "LibraryEntry" RENAME COLUMN "comment" TO "noteTitle";

-- Backfill: 기존 항목은 실제 시각을 알 수 없어서 추정치로 채운다
-- 읽기 시작일은 서재에 담은 시각, 완독일은 마지막 수정 시각으로 본다
UPDATE "LibraryEntry"
SET "startedAt" = "createdAt"
WHERE "status" IN ('READING', 'ON_HOLD', 'COMPLETED');

UPDATE "LibraryEntry"
SET "finishedAt" = "updatedAt"
WHERE "status" = 'COMPLETED';

-- 별점·제목·노트 중 하나라도 있는 항목만 기록 시각을 채운다
UPDATE "LibraryEntry"
SET "recordCreatedAt" = "createdAt",
    "recordUpdatedAt" = "updatedAt"
WHERE "rating" IS NOT NULL
   OR ("noteTitle" IS NOT NULL AND "noteTitle" <> '')
   OR ("note" IS NOT NULL AND "note" <> '');

-- 리뷰어 뱃지(한줄평 10개 이상)는 제목으로 바뀌면서 의미가 없어져 삭제한다
UPDATE "User" SET "selectedBadgeCode" = NULL WHERE "selectedBadgeCode" = 'REVIEWER';
DELETE FROM "UserBadge" WHERE "badgeCode" = 'REVIEWER';
