# 책의 숲 (Forest of Books)

책을 좋아하는 사람들이 독서 경험을 기록하고 교류하는 플랫폼입니다.
기획, 디자인, 프론트엔드, 백엔드, 배포까지 전체 개발 과정을 혼자 경험하기 위한 개인 프로젝트입니다.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

## 스크린샷

|               서재               |             피드              |             포스트 상세              |
| :------------------------------: | :---------------------------: | :----------------------------------: |
| ![서재](docs/images/library.png) | ![피드](docs/images/feed.png) | ![포스트 상세](docs/images/post.png) |

## 주요 기능

- **서재**: 내가 추가한 책과 그 기록(한줄평, 평점, 노트, 공개 여부, 책등 색상, 독서 상태) 조회
- **책 검색·등록**: 외부 책 정보로 검색해 서재에 추가, 직접 등록
- **피드**: 추천, 인기, 팔로잉, 최신 탭. 커서 기반 무한 스크롤
- **커뮤니티**: 좋아요, 팔로우, 인기 책·인기 유저 랭킹, 책 상세 페이지
- **프로필·설정**: 프로필 수정, 비밀번호 변경, 회원 탈퇴
- **인증**: 이메일 인증 가입, 이메일/비밀번호 로그인, 네이버·카카오·구글 소셜 로그인

## 개발 현황

| 상태      | 내용                                                          |
| :-------- | :------------------------------------------------------------ |
| 구현 완료 | 인증, 서재, 피드, 좋아요, 팔로우, 랭킹, 프로필·설정, 책 상세  |
| 진행 중   | 북마크(저장함), 노트 작성(위지윅 에디터 추가), 배포 환경 구성 |

- 세부 계획과 진행 사항은 [TODO.md](TODO.md)에서 관리합니다.

## 기술 스택

| 영역         | 기술                                                                                                     |
| :----------- | :------------------------------------------------------------------------------------------------------- |
| 모노레포     | pnpm 9 workspace, Turborepo                                                                              |
| 프론트엔드   | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui(Radix UI), Zustand             |
| 백엔드       | NestJS 11, Passport(JWT, Google, Kakao, Naver), class-validator, Throttler, Schedule, bcrypt, Nodemailer |
| 데이터베이스 | PostgreSQL, Prisma, Supabase(DB 호스팅, 프로필 이미지 스토리지)                                          |
| 테스트       | Jest + Supertest(API), Vitest + Testing Library(웹)                                                      |
| 도구         | ESLint, Prettier                                                                                         |
| 배포 예정    | 웹 Vercel, API Railway, DB Supabase                                                                      |

## 프로젝트 구조

```
apps/web                    Next.js 프론트엔드
apps/api                    NestJS 백엔드 (feature module 단위)
packages/db                 Prisma 스키마, 마이그레이션, 공유 DB 클라이언트(@repo/db)
packages/eslint-config      공유 ESLint 설정
packages/typescript-config  공유 TypeScript 설정
TODO.md                     진행 중·예정 작업 목록
```

## 로컬 실행

### 요구 사항

- Node.js 22 이상 (`.nvmrc` 참고)
- pnpm 9
- PostgreSQL (로컬 인스턴스 또는 별도 개발용 DB)

### 실행

```bash
# 1. 의존성 설치
pnpm install

# 2. 환경변수 파일 준비 (값은 직접 채웁니다)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp packages/db/.env.example packages/db/.env

# 3. DB 마이그레이션 적용 (packages/db/.env의 DATABASE_URL이 개발용 DB를 가리키는지 먼저 확인)
pnpm --filter @repo/db db:migrate:deploy

# 4. 전체 앱 실행 (web: 3000, api: 3001)
pnpm dev
```

### 환경변수

값은 저장소에 포함하지 않습니다. 이름과 용도는 다음과 같습니다.

| 파일                                | 변수                                         | 용도                                                 |
| :---------------------------------- | :------------------------------------------- | :--------------------------------------------------- |
| `apps/web/.env`                     | `NEXT_PUBLIC_API_URL`                        | API 서버 주소                                        |
| `apps/web/.env`                     | `NEXT_PUBLIC_BASE_URL`                       | 웹 서비스 주소 (기본 프로필 이미지 URL 생성에 사용)  |
| `apps/api/.env`                     | `API_PORT`, `API_FRONTEND_URL`               | API 포트, CORS·리다이렉트용 웹 주소                  |
| `apps/api/.env`                     | `API_JWT_SECRET`                             | JWT 서명 키                                          |
| `apps/api/.env`                     | `API_NAVER_*`, `API_KAKAO_*`, `API_GOOGLE_*` | 소셜 로그인 (CLIENT_ID, CLIENT_SECRET, CALLBACK_URL) |
| `apps/api/.env`                     | `API_SMTP_*`, `API_EMAIL_FROM`               | 이메일 인증 코드 발송                                |
| `apps/api/.env`                     | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`  | 프로필 이미지 스토리지                               |
| `apps/api/.env`                     | `API_KAKAO_REST_KEY`                         | 책 검색 (카카오 책 검색 API)                         |
| `apps/api/.env`                     | `API_NLK_CERT_KEY`                           | 책 장르 추정 (국립중앙도서관 ISBN 서지정보 API)      |
| `apps/api/.env`, `packages/db/.env` | `DATABASE_URL`                               | DB 연결                                              |
| `packages/db/.env`                  | `DIRECT_URL`                                 | 마이그레이션용 직접 연결                             |

## 테스트와 품질 확인

```bash
pnpm --filter api test        # API 단위 테스트 (Jest)
pnpm --filter web test        # 웹 단위 테스트 (Vitest)
pnpm lint                     # 전체 린트
pnpm check-types              # 전체 타입 검사
```

실제 DB를 쓰는 e2e 테스트는 `TEST_DATABASE_URL`이 `localhost` 또는 `127.0.0.1`일 때만 실행됩니다. 운영 DB를 건드리지 않도록 막아 둔 안전장치입니다.

```bash
cd apps/api
TEST_DATABASE_URL=postgresql://<user>@localhost:5432/forest_of_books_test \
  pnpm exec jest --config ./test/jest-e2e.json <테스트 이름> --forceExit
```
