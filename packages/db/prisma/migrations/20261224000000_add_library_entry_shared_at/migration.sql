-- AlterTable
ALTER TABLE "LibraryEntry" ADD COLUMN     "sharedAt" TIMESTAMP(3);

-- Backfill: 기존 공개 노트는 실제 공개 시각을 알 수 없어서 서재에 담은 시각으로 채운다 (지금 피드 순서 유지)
UPDATE "LibraryEntry" SET "sharedAt" = "createdAt" WHERE "isPublic" = true;

-- DropIndex
DROP INDEX "LibraryEntry_bookId_isPublic_createdAt_id_idx";

-- DropIndex
DROP INDEX "LibraryEntry_isPublic_createdAt_id_idx";

-- CreateIndex
CREATE INDEX "LibraryEntry_isPublic_sharedAt_id_idx" ON "LibraryEntry"("isPublic", "sharedAt" DESC, "id");

-- CreateIndex
CREATE INDEX "LibraryEntry_bookId_isPublic_sharedAt_id_idx" ON "LibraryEntry"("bookId", "isPublic", "sharedAt" DESC, "id");
