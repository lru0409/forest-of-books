-- 장르를 ISBN 부가기호로 판별할 수 있는 분류로 재구성한다.
-- 기존 값은 가장 가까운 새 장르로 옮긴다 (소설·시·에세이 → 문학 등).

-- 1. 기존 값을 text로 바꿔 enum 의존을 끊는다
ALTER TABLE "Book" ALTER COLUMN "genre" TYPE TEXT USING ("genre"::TEXT);
ALTER TABLE "User" ALTER COLUMN "preferredGenres" TYPE TEXT[] USING ("preferredGenres"::TEXT[]);

-- 2. 새 enum으로 교체
DROP TYPE "Genre";
CREATE TYPE "Genre" AS ENUM (
  'LITERATURE',
  'PHILOSOPHY_PSYCHOLOGY_RELIGION',
  'SELF_DEVELOPMENT',
  'SOCIAL_POLITICS',
  'ECONOMICS_BUSINESS',
  'SCIENCE',
  'TECHNOLOGY_IT',
  'HEALTH_LIFESTYLE',
  'ART_CULTURE',
  'LANGUAGE',
  'HISTORY',
  'TRAVEL',
  'CHILDREN',
  'TEEN',
  'COMICS',
  'OTHER'
);

-- 3. 기존 값을 새 장르 이름으로 옮긴다
CREATE FUNCTION pg_temp.map_legacy_genre(value TEXT) RETURNS TEXT AS $$
  SELECT CASE value
    WHEN 'NOVEL' THEN 'LITERATURE'
    WHEN 'POETRY' THEN 'LITERATURE'
    WHEN 'ESSAY' THEN 'LITERATURE'
    WHEN 'HUMANITIES' THEN 'PHILOSOPHY_PSYCHOLOGY_RELIGION'
    WHEN 'SCIENCE_TECHNOLOGY' THEN 'SCIENCE'
    WHEN 'CHILDREN_TEEN' THEN 'CHILDREN'
    ELSE value
  END
$$ LANGUAGE SQL IMMUTABLE;

UPDATE "Book" SET "genre" = pg_temp.map_legacy_genre("genre");

-- 선호 장르는 합쳐지면서 중복이 생길 수 있어 한 번씩만 남긴다 (처음 나온 순서 유지)
UPDATE "User" SET "preferredGenres" = ARRAY(
  SELECT mapped
  FROM (
    SELECT pg_temp.map_legacy_genre(value) AS mapped, MIN(position) AS first_position
    FROM unnest("preferredGenres") WITH ORDINALITY AS item(value, position)
    GROUP BY mapped
  ) AS deduped
  ORDER BY first_position
)
WHERE "preferredGenres" IS NOT NULL;

-- 4. 새 enum 타입으로 되돌린다
ALTER TABLE "Book" ALTER COLUMN "genre" TYPE "Genre" USING ("genre"::"Genre");
ALTER TABLE "User" ALTER COLUMN "preferredGenres" TYPE "Genre"[] USING ("preferredGenres"::"Genre"[]);
