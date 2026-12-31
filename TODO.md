# TODO

## 인증 (Auth)

- [ ] httpOnly 쿠키 기반 토큰 관리로 전환
  - access token을 httpOnly 쿠키로 발급 (`apps/api/src/auth/auth.service.ts`)
  - refresh token 발급/로테이션 추가
  - `apps/api/src/auth/guards/jwt-auth.guard.ts`에서 쿠키 기반 토큰 파싱으로 변경
  - `apps/web/store/authStore.ts`는 user 상태만 남기고 토큰은 store에서 제거 (XSS 방지)
  - `apps/web/lib/api-request.ts`: `credentials: 'include'` 기본값화, 수동 Authorization 헤더 첨부 제거
  - 로그아웃 API(`POST /auth/logout`) 추가: 쿠키 삭제 + refresh token 폐기. 지금 로그아웃은 클라이언트 상태만 지움
  - 비밀번호를 재설정·변경하면 기존 refresh token을 모두 폐기: 지금은 이미 로그인된 다른 기기가 토큰 만료(7일)까지 유지됨
- [ ] 인증 이메일 발신 도메인 실제 값으로 교체: 환경변수 `API_EMAIL_FROM`, `messageId`에 고정된 `@forest-of-books` (`apps/api/src/auth/email-verification.service.ts`)

## 보안/입력 검증

- [ ] `POST /library`의 `book`을 서버가 검증하지 않아 임의 정보로 isbn을 선점/오염시킬 수 있음 (먼저 등록된 값이 모두에게 공유됨)
  - 국립중앙도서관 서지정보(이미 장르 추정에 사용) 조회로 isbn 정보 검증, isbn 형식 검증, 신뢰할 수 없는 책은 공유하지 않기, 어드민 수정 기능 중 검토
- [ ] 프로필 수정 시 닉네임 형식을 서버가 검증하지 않음: 가입할 때는 2~12자 한글·영문·숫자로 제한하지만 `PATCH /users/me`는 문자열인지만 검사해, API를 직접 호출하면 규칙에 맞지 않는 닉네임이 저장됨
  - `apps/api/src/users/dto/update-user-profile.dto.ts`에 가입 DTO(`register.dto.ts`)와 같은 `@Matches` 규칙 적용

## 독서 기록

- [ ] 독서 진행률: 읽은 쪽수(또는 퍼센트) 기록, 서재·카드에 진행 바 표시
  - 카카오 책 검색 응답에 쪽수가 없어서 전체 쪽수 입력 방식 결정 필요 (직접 입력 또는 퍼센트만)
- [ ] 연간 독서 목표: "올해 N권 읽기" 목표를 정하고 완독할 때마다 진행률 표시 (예: 프로필에 12/24권 · 50% 진행 바)
  - 올해 완독 수는 완독일(`finishedAt`) 기준으로 센다
  - DB: `ReadingGoal(userId, year, targetCount)`. 목표 설정 화면, 진행 표시, 달성 뱃지 검토
- [ ] 독서 노트에서 열린 책을 책장에서 찾기 쉽게 하기 (`LibraryShelf.tsx`)
  - 프로필에서 책을 눌러 `/notes?item=`으로 들어오면, 그 책이 책장에서 보이는 위치로 스크롤 조정
  - 상세 패널(`BookDetailAside`)에 열려 있는 책을 책장에서 강조 표시. 스크린리더도 알 수 있게 `aria-current` 등 함께 적용

## 커뮤니티

- [ ] 전역 검색: 검색어 하나로 유저(닉네임), 책(제목), 포스트(공개 노트의 제목·본문)를 함께 찾기. 지금은 랭킹에 없는 유저를 찾아서 팔로우할 방법도 없음
  - 화면: `/search?q=` 페이지에 전체/유저/책/포스트 탭. 진입은 사이드바 메뉴와 모바일 헤더의 돋보기
  - API: `GET /search/users`, `/search/books`, `/search/posts`로 분리. 부분 일치, 1자부터, 비로그인 허용. 유저·책은 앞부분 일치 먼저 최대 20개, 포스트는 최신순 커서 페이지네이션
  - 본문은 HTML로 저장돼 그대로 검색하면 태그 이름이 걸리고, 서식이 섞인 단어는 못 찾음. 평문 컬럼 `LibraryEntry.noteText`를 추가해 저장할 때 함께 채우고 기존 노트는 마이그레이션에서 변환
  - 비공개 서재에만 있는 책이나 직접 입력한 책의 제목이 노출되지 않도록 ISBN이 있거나 공개 노트가 있는 책만 검색
  - 검색어의 `%`, `_`는 일반 문자로 처리(이스케이프)
  - 노트가 많아지면 인덱스 필요 (로컬 측정: 1,000자 노트 2만 개에서 본문 검색 약 0.6초). `pg_trgm`은 두 글자 한글 검색어에 효과가 없어 PGroonga 등 검토
- [ ] 인기 책의 좋아요 수가 책 자체가 받은 좋아요로 오해될 수 있음
  - 지금 숫자는 최근 30일 동안 쓰인 공개 노트들의 좋아요 합 (`apps/api/src/community/rankings/rankings.service.ts`의 `getPopularBooks`)
  - 임시로 패널에 '최근 30일 공개 노트 기준' 안내와 스크린리더 라벨('공개 노트', '노트 좋아요')을 달아둠
  - 책 자체에 좋아요를 누르는 기능을 추가하고, 인기 책 목록에는 그 수를 보여주는 방식 검토 (순위 기준을 바꿀지도 함께 결정)

- [ ] 프로필에 등록한 책을 모두 보여주기: 지금은 기록이 비공개면 책 자체가 남에게 보이는 프로필에서 빠짐
  - 공개 전환 문구는 '이 기록을 공개할까요?'라서, 책까지 숨겨진다는 것을 알기 어려움
  - 바꿀 기준: 책과 읽기 상태는 항상 보이고, 별점·노트는 공개했을 때만 보임
  - API: `library.service.ts`의 유저 서재 조회에서 `isPublic` 조건 제거, 책 상세로 이동할 수 있게 응답에 `bookId` 추가. 별점·노트가 응답에 섞이지 않는지 테스트로 확인. DB 변경은 필요 없음
  - 웹: 남의 프로필에서 책을 누르면 공개 노트가 있을 때는 포스트로, 없을 때는 책 상세로 이동 (`BookList.tsx`)
  - 웹: 공개 노트가 있는 책을 목록에서 구분해 보여줄지, 어떤 모양으로 할지 결정 (`BookShelf.tsx`). 지금은 공개 여부와 읽기 상태를 목록에 표시하지 않음
  - 안내: 책 등록 화면에 '등록한 책과 읽기 상태는 프로필에 보여요. 별점과 노트는 공개할 때만 보여요.' 문구 추가
  - 이미 비공개로 등록한 책도 보이게 되므로 배포 전에 진행
- [ ] 책마다 프로필에서 숨기기: 위 작업 이후 추가. 기본값은 공개이고, 숨긴 책은 본인에게만 보임
  - DB: `LibraryEntry`에 숨김 여부 컬럼 추가 (노트 공개 여부 `isPublic`과 별개)
  - 노트를 공개한 책을 숨기면 노트도 함께 숨길지 결정 필요

### 커뮤니티 로드맵 (코어 이후 단계)

- [ ] 소셜: 댓글(1단계 평면, 대댓글 없음, 본인/노트 주인 삭제), 알림(좋아요·댓글·팔로우, 웹소켓 없이 폴링), 알림 벨과 목록
  - DB: `Comment`, `Notification`(type, actor, entry, readAt). 좋아요·댓글·팔로우 서비스에서 알림 생성
- [ ] 안전: 신고 + 관리자 조치, 스포일러, 비속어 필터
  - DB/API: `User.role`(USER/ADMIN), `Report`(대상 종류/ID, 사유, 상태), 노트·댓글 `hiddenAt`, `LibraryEntry.isSpoiler`, 관리자 가드
  - 비속어: 서버 금칙어 검사, 걸리면 `PROFANITY_DETECTED` errorCode로 거절 (노트/댓글 생성·수정)
  - 웹: 신고 모달, 스포일러 접힘 카드, 최소 관리자 화면 `/admin/reports` (신고 메뉴에 shadcn `dropdown-menu` 추가해서 사용)
- [ ] 에디터: 글자 가림(스포일러) 마크 추가 (`apps/web/app/notes/[entryId]/write/_components/NoteEditor`, 서버 sanitize 허용 태그도 함께 갱신)
- [ ] 추천 탭 점수 정렬: 지금은 '선호 장르 또는 팔로잉' 필터 + 최신순. 점수 기반 정렬은 커서 페이지네이션과 함께 설계 필요
- [ ] 인기 탭 페이지 넘기는 중 좋아요 수가 바뀌면 중복/누락이 생길 수 있음 (최근 30일 `likeCount` 정렬, 1차 허용한 상태)
- [ ] 조회 기록(`EntryView`)이 지워지지 않고 계속 쌓임: 같은 날 중복 조회 판정에만 쓰이므로 이틀 이상 지난 기록을 매일 정리 (`apps/api/src/community/posts/posts.service.ts`의 `recordView`)
  - Cloud Run에서는 `@Cron` 실행이 보장되지 않으므로 Cloud Scheduler 전환 작업('배포')과 함께 진행
- [ ] 인기 책/유저 집계가 요청마다 쿼리로 계산됨. 트래픽이 늘면 `@nestjs/schedule` 크론으로 집계 후 캐시 테이블 검토
- [ ] 초기 활성화용 봇 계정: 실사용자가 적어도 피드가 비어 보이지 않도록 봇 계정이 주기적으로 책을 등록하고 공개 노트를 올리게 자동화
  - DB: `User.isBot`(또는 `role`). 카드에 눈에 띄는 '봇' 표시는 하지 않되, 프로필 소개에 '책의 숲 운영팀 큐레이션 계정' 정도로 밝혀두기 (들켰을 때 신뢰 하락 방지)
  - 생성: 카카오 책 검색으로 책 선정 → Claude API로 한줄평·노트 작성 → 서비스 로직으로 등록. Cloud Scheduler로 하루 N건 실행
  - 범위: 노트 게시만. 실사용자에게 좋아요·팔로우·댓글 등 상호작용은 하지 않기 (댓글은 사용자 노트를 외부 LLM으로 보내야 해서 개인정보 처리방침 문제도 있음)
  - 뱃지·인기 순위·추천 집계에서는 봇 제외 (실사용자 순위 진입 기회와 실사용 지표 보호)
  - AI 기본법(2026.1 시행)의 생성형 AI 결과물 표시 의무가 개인 비상업 서비스에도 적용되는지 확인. 수익화하면 표시광고법상 기만 광고 여부도 재검토

## 뱃지

- [ ] 뱃지 판정을 이벤트 방식으로 전환 (`@nestjs/event-emitter`)
  - 현재는 서재·팔로우·좋아요·조회·저장 서비스가 `BadgesService.evaluateSafely`를 직접 await로 호출함 (판정 시간만큼 응답이 늦어지고, 4개 서비스가 뱃지 모듈에 의존)
  - 각 서비스는 `library.entry.created` 같은 이벤트만 발행하고, 뱃지 쪽 리스너가 받아 판정하도록 분리
  - 비동기로 돌리면 응답 직후 조회 시 새 뱃지가 아직 없을 수 있음. 뱃지 획득 알림(토스트)을 만들 때 함께 고려
  - 재시도·유실 방지가 필요해지면 작업 큐(BullMQ + Redis) 검토
- 보류 뱃지
  - [ ] 댓글부자: 댓글을 많이 남김. 댓글 기능 구현 후 추가
  - [ ] 인기 독서가: 인기 유저 순위 진입. 다른 유저의 팔로우로도 순위가 바뀌어 판정 시점을 잡기 어려움
  - [ ] 인생책: 별점 5점 다수. 호평가와 겹쳐서 함께 검토
  - [ ] 로판덕후/추리광/SF 탐험가: 특정 장르 등록 비중이 압도적. 장르 enum에 세부 장르가 없어 현재 분류로는 판정 불가
  - [ ] 장문가: 노트 평균 글자 수 상위권
  - [ ] 호평가: 높은 별점(4~5점) 위주로 많이 부여
  - [ ] 얼리어답터: 출간 30일 이내에 서재에 담은 책이 5권 이상 (`entry.createdAt - book.publishedAt <= 30일`, 출간일 없는 책은 제외). 출간일은 저장하고 있어 바로 진행 가능

## 책 상세

- [ ] 진입 전에 이미 아는 책 정보로 먼저 그리고, 추가 정보만 로딩 처리
  - 피드, 순위, 커뮤니티 패널, 노트 상세에서 책을 눌러 들어오면 제목·저자·표지·장르는 이미 있음
  - 그 정보로 헤더를 바로 그리고, 통계(평균 별점, 읽는 중, 다 읽음), 내 노트, 공개 노트 목록만 스켈레톤
  - 주소로 바로 들어오거나 새로고침하면 넘겨받은 정보가 없으므로 전체 로딩은 그대로 필요
  - 넘기는 방법 검토: 클라이언트 캐시(TanStack Query `initialData`/`placeholderData`) 또는 이동 직전 store에 책 요약 저장. 쿼리스트링은 주소가 지저분해지고 위조 가능해서 제외

## 테스트

- [ ] 웹 테스트 프레임워크 도입 (Vitest + Testing Library, E2E는 Playwright)
- [ ] Cloud Run/Vercel CD 도입 시 main 룰셋에 PR 필수 + `ci` status check 필수 추가

## 공통 컴포넌트화

- [ ] 폼 필드: 라벨 + 힌트 + 에러 메시지 (`settings/password`, `settings/delete-account`, `signup`, `notes/add` 수동 등록)
- [ ] 알림/확인 모달 호출 중복 (`settings/delete-account`, `settings/password`, `notes/add`, `notes/[entryId]/write`, `notes` 패널, `signup`)
  - 자주 쓰는 알림은 `useCommonDialog`로 모아둠. 화면마다 `Modal`을 직접 조립하는 나머지를 정리

## 디자인

- [ ] 전체 화면 디자인 통일: 모든 화면을 돌며 글꼴(sans/serif 사용처), 색, 간격, 분위기가 페이지마다 다른 부분을 맞추기
  - 먼저 화면별 현황을 캡처해 기준(타이포 스케일, 제목·본문 글꼴 규칙, 카드·여백 규칙)을 정하고 적용
  - '공통 컴포넌트화' 항목들과 겹치므로 함께 진행 검토

## 배포

- [ ] Cloud Run 배포 시 헬스체크 probe 등록: startup probe에 `GET /health` 연결
  - liveness probe는 `/health`(DB 확인 포함)에 연결하지 않기: DB 장애 때 정상 컨테이너까지 재시작되는 문제. 필요하면 DB를 확인하지 않는 경로를 따로 둠
- [ ] Vercel 웹 배포: 프로젝트 생성, 모노레포 Root Directory `apps/web`, 환경변수(`NEXT_PUBLIC_BASE_URL`, API 주소 등) 설정
  - 배포 후 대시보드에서 Analytics, Speed Insights 각각 Enable (코드는 추가 완료)
  - Hobby 플랜은 비상업 용도만 허용: 수익화 계획이 생기면 Pro 업그레이드 또는 Cloudflare(OpenNext) 이전

- [ ] 매일 도는 정리 작업을 Cloud Scheduler로 전환: Cloud Run은 요청이 없으면 인스턴스가 꺼져 `@Cron` 실행이 보장되지 않음
  - 대상: 만료된 이메일 인증 코드 정리(`email-verification.service.ts`), 고아 프로필 이미지 정리(`upload.service.ts`)

## 운영/어드민

- [ ] 에러 모니터링 도입 (Sentry 등): API·웹 런타임 에러 수집
- [ ] API 문서화: `@nestjs/swagger`로 Swagger UI 제공 (운영 환경 노출 여부 결정 필요)
  - `helmet` 기본 CSP가 Swagger UI의 인라인 스크립트·스타일을 막으므로 Swagger 경로만 CSP 완화 필요
- [ ] 어드민 페이지: 고아 프로필 이미지 수동 정리 트리거 (`apps/api/src/upload/upload.service.ts`)
- [ ] 어드민 페이지: 만료된 이메일 인증 코드 수동 정리 트리거 (`apps/api/src/auth/email-verification.service.ts`)

- [ ] 계정 연동(이메일 계정 + 소셜 등)을 도입할지 고민 필요
