# forest-of-books

책을 좋아하는 사람들이 독서 경험을 기록하고 교류하는 플랫폼. 개인 학습 프로젝트로, 전체 개발 프로세스(기획→디자인→개발→테스트→배포→운영) 경험이 목표.

## 모노레포 구조

```
apps/web       Next.js 16 (FE) → Vercel 배포
apps/api       NestJS 11 (BE)  → Cloud Run 배포
packages/db    Prisma + PostgreSQL → Supabase 호스팅
packages/eslint-config   공유 ESLint 설정
packages/typescript-config  공유 TypeScript 설정
```

## 공통 명령어

```bash
pnpm dev          # 전체 앱 개발 서버 실행
pnpm build        # 전체 빌드
pnpm lint         # 전체 린트
pnpm format       # Prettier 포맷
```

## 패키지 매니저

**pnpm 9만 사용** (npm, yarn 사용 금지). 새 패키지 설치 시:

```bash
pnpm add <pkg> --filter web      # apps/web에만
pnpm add <pkg> --filter api      # apps/api에만
pnpm add -w <pkg>                # 루트에
```

## 코드 컨벤션

- **Prettier**: singleQuote, trailingComma: all, printWidth: 100, tabWidth: 2
- **TypeScript**: strict mode, no any
- **공유 설정 패키지**: `@repo/eslint-config`, `@repo/typescript-config` 사용
- **네이밍**: 이름만 보고 용도를 구분할 수 있게 짓는다. 새 코드의 이름이 기존 코드와 상충되거나 헷갈리면, 새 이름만 맞추지 말고 기존 코드의 이름 변경도 고려한다 (예: `sendPasswordResetCode`를 추가하면 기존 `sendCode`는 `sendSignupCode`로 변경)
- **기존 구조 참고**: 새 훅이나 컴포넌트를 만들기 전에 비슷한 기존 훅·컴포넌트를 먼저 찾아 상태 관리, 반환값, 핸들러 구조를 맞춘다. 기존 코드에 없는 타입, 상수, 헬퍼는 꼭 필요할 때만 추가한다 (예: 폼 훅은 `useChangePasswordForm`, `useManualBookForm` 참고)
- **상수**: 상수를 추가할 때는 기존 상수 선언 관례를 먼저 확인하고 별도 폴더·파일로 분리할지 검토한다. 새 파일은 상수 하나에만 맞는 좁은 이름 대신 관련 상수를 함께 담을 수 있는 이름을 먼저 고려한다 (예: `signup-time-limit.constant.ts` 대신 `auth.constant.ts`). 상수 폴더·파일을 새로 만들 때는 같은 모듈에 상수로 빼거나 그 파일로 옮기면 좋을 값이 더 있는지 찾아 함께 정리한다

## MVP 범위 (Phase 1)

- 독서 기록: 책 검색과 등록, 독서 상태 관리, 노트(위지윅)와 별점/한줄평 기록
- 커뮤니티: 피드, 팔로우, 좋아요/댓글, 프로필
- 인증: 이메일/비밀번호 + 네이버·카카오·구글 OAuth

## 환경 분리

`development` / `staging` / `production` 3단계. CI/CD는 GitHub Actions.
