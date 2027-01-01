// 값이 null이면 화면에 '배포 전 입력 필요'로 표시된다. 배포 전에 모두 채운다

export const EFFECTIVE_DATE: string | null = null; // 시행일 (예: '2027년 1월 1일')
export const PRIVACY_OFFICER_NAME: string | null = null; // 개인정보 보호책임자 이름
export const CONTACT_EMAIL: string | null = null;

const MAIL_PROCESSOR_NAME: string | null = null; // 인증 메일 발송 업체
const MAIL_PROCESSOR_CONTACT: string | null = null;
const MAIL_PROCESSOR_COUNTRY: string | null = null;
const SUPABASE_COUNTRY: string | null = null; // Supabase 프로젝트 리전이 있는 국가
const GOOGLE_CLOUD_COUNTRY: string | null = null; // Cloud Run 리전이 있는 국가

export interface PolicyItem {
  title: string;
  rows: { label: string; value: string | null }[];
}

const CONTRACT_BASIS = '개인정보 보호법 제15조 제1항 제4호 (계약 체결·이행)';
const LEGITIMATE_INTEREST_BASIS = '개인정보 보호법 제15조 제1항 제6호 (정당한 이익)';
const TRANSFER_BASIS = '개인정보 보호법 제28조의8 제1항 제3호 (계약 이행을 위한 처리위탁·보관)';
const TRANSFER_METHOD = '서비스를 이용할 때마다 암호화된 통신(HTTPS)으로 전송';

export const COLLECTED_ITEMS: PolicyItem[] = [
  {
    title: '이메일 가입과 로그인',
    rows: [
      { label: '목적', value: '회원 식별, 로그인, 비밀번호 재설정' },
      { label: '항목', value: '이메일 주소, 비밀번호(원래 값을 알 수 없게 변환해 저장)' },
      { label: '보유 기간', value: '회원 탈퇴 시까지' },
      { label: '근거', value: CONTRACT_BASIS },
    ],
  },
  {
    title: '소셜 로그인',
    rows: [
      { label: '목적', value: '회원 식별, 로그인' },
      {
        label: '항목',
        value:
          '이용자가 선택한 네이버·카카오·구글에서 받은 회원 식별번호. 제공 업체가 다른 프로필 정보를 함께 보내더라도 저장하지 않습니다.',
      },
      { label: '보유 기간', value: '회원 탈퇴 시까지' },
      { label: '근거', value: CONTRACT_BASIS },
    ],
  },
  {
    title: '이메일 인증',
    rows: [
      { label: '목적', value: '가입과 비밀번호 재설정 때 이메일 주소 확인' },
      {
        label: '항목',
        value:
          '이메일 주소, 인증 코드(원래 값을 알 수 없게 변환해 저장), 발송·만료·확인 시각, 입력 실패 횟수',
      },
      {
        label: '보유 기간',
        value:
          '가입이나 재설정을 마치면 바로 삭제합니다. 마치지 않으면 코드 만료(발송 후 10분) 또는 인증 확인 후 1시간이 지난 다음, 하루 한 번 실행하는 정리 작업에서 삭제합니다.',
      },
      { label: '근거', value: CONTRACT_BASIS },
    ],
  },
  {
    title: '프로필',
    rows: [
      { label: '목적', value: '프로필 표시, 선호 장르에 맞는 노트 추천' },
      {
        label: '항목',
        value: '닉네임, 소개, 프로필 이미지, 선호 장르, 대표 뱃지, 가입·수정 시각',
      },
      {
        label: '보유 기간',
        value:
          '회원 탈퇴 시까지. 바꾸거나 탈퇴해서 쓰지 않게 된 프로필 이미지 파일은 업로드 후 24시간이 지난 다음, 하루 한 번 실행하는 정리 작업에서 삭제합니다.',
      },
      { label: '근거', value: CONTRACT_BASIS },
    ],
  },
  {
    title: '독서 기록',
    rows: [
      { label: '목적', value: '서재와 노트 제공, 공개한 노트 공유' },
      {
        label: '항목',
        value:
          '등록한 책, 읽기 상태, 읽기 시작일과 완독일, 별점, 노트 제목과 내용, 공개 여부, 작성·수정·공개 시각',
      },
      { label: '보유 기간', value: '기록을 삭제하거나 회원 탈퇴할 때까지' },
      { label: '근거', value: CONTRACT_BASIS },
    ],
  },
  {
    title: '커뮤니티 활동',
    rows: [
      { label: '목적', value: '팔로우, 좋아요, 저장, 뱃지 기능 제공' },
      {
        label: '항목',
        value: '팔로우 관계, 좋아요한 노트, 저장한 노트, 획득한 뱃지, 각 활동의 시각',
      },
      {
        label: '보유 기간',
        value: '활동을 취소하거나 회원 탈퇴할 때까지 (뱃지는 회원 탈퇴 시까지)',
      },
      { label: '근거', value: CONTRACT_BASIS },
    ],
  },
  {
    title: '노트 조회 기록',
    rows: [
      { label: '목적', value: '같은 사람의 조회를 하루에 한 번만 세기' },
      {
        label: '항목',
        value:
          '조회한 노트와 날짜·시각, 로그인한 경우 회원 번호, 로그인하지 않은 경우 IP 주소를 변환한 값(IP 주소 원문은 저장하지 않음)',
      },
      {
        label: '보유 기간',
        value:
          '조회한 노트가 삭제될 때까지. 로그인하고 조회한 기록은 조회한 회원이 탈퇴할 때도 삭제합니다.',
      },
      { label: '근거', value: LEGITIMATE_INTEREST_BASIS },
    ],
  },
  {
    title: '접속 기록',
    rows: [
      { label: '목적', value: '과도한 요청 차단, 장애와 보안 문제 확인' },
      { label: '항목', value: 'IP 주소, 요청한 주소와 시각, 브라우저와 기기 정보' },
      {
        label: '보유 기간',
        value:
          '요청 횟수를 세기 위한 IP 주소는 서버 메모리에 최대 1시간, API 서버(Google Cloud) 기록은 30일, 웹 서버(Vercel) 기록은 1시간',
      },
      { label: '근거', value: LEGITIMATE_INTEREST_BASIS },
    ],
  },
  {
    title: '이용 통계와 성능 측정',
    rows: [
      { label: '목적', value: '방문 통계 확인, 화면 속도 개선' },
      {
        label: '항목',
        value:
          '방문한 주소와 시각, 유입 경로, 접속 지역(국가·시도·도시), 브라우저·운영체제·기기 종류, 네트워크 속도, 화면 표시 속도, 접속 정보로 만든 임시 식별값',
      },
      {
        label: '보유 기간',
        value:
          '임시 식별값은 24시간마다 바뀝니다. 나머지 통계는 Vercel의 보관 정책에 따라 보관합니다.',
      },
      { label: '근거', value: LEGITIMATE_INTEREST_BASIS },
    ],
  },
];

export const PROCESSORS: PolicyItem['rows'] = [
  { label: 'Supabase', value: '데이터베이스와 프로필 이미지 저장' },
  { label: 'Google Cloud', value: 'API 서버 운영, 서버 기록 보관' },
  { label: 'Vercel', value: '웹사이트 운영, 이용 통계와 성능 측정' },
];

export const MAIL_PROCESSOR: PolicyItem['rows'][number] = {
  label: '메일 발송 업체',
  value: MAIL_PROCESSOR_NAME,
};

export const OVERSEAS_TRANSFERS: PolicyItem[] = [
  {
    title: 'Vercel Inc.',
    rows: [
      { label: '연락처', value: 'privacy@vercel.com' },
      { label: '국가', value: '미국. 접속한 위치와 가까운 다른 국가의 서버를 거칠 수 있습니다.' },
      { label: '항목', value: '접속 기록, 이용 통계와 성능 측정 항목' },
      { label: '시기와 방법', value: TRANSFER_METHOD },
      { label: '이용 목적', value: '웹사이트 운영, 이용 통계와 성능 측정' },
      { label: '보유 기간', value: '1번 항목의 접속 기록, 이용 통계와 성능 측정에 적은 기간' },
      { label: '근거', value: TRANSFER_BASIS },
    ],
  },
  {
    title: 'Supabase Pte. Ltd.',
    rows: [
      { label: '연락처', value: 'privacy@supabase.com' },
      { label: '국가', value: SUPABASE_COUNTRY },
      {
        label: '항목',
        value: '계정, 이메일 인증, 프로필, 독서 기록, 커뮤니티 활동, 노트 조회 기록',
      },
      { label: '시기와 방법', value: TRANSFER_METHOD },
      { label: '이용 목적', value: '데이터베이스와 프로필 이미지 저장' },
      { label: '보유 기간', value: '1번 항목에 적은 기간' },
      { label: '근거', value: TRANSFER_BASIS },
    ],
  },
  {
    title: 'Google Cloud',
    rows: [
      { label: '연락처', value: 'googlekrsupport@google.com' },
      { label: '국가', value: GOOGLE_CLOUD_COUNTRY },
      { label: '항목', value: '서비스 이용 중 API 서버로 보내는 정보, 접속 기록' },
      { label: '시기와 방법', value: TRANSFER_METHOD },
      { label: '이용 목적', value: 'API 서버 운영, 서버 기록 보관' },
      { label: '보유 기간', value: '접속 기록 30일. 그 밖의 정보는 요청을 처리하는 동안만 이용' },
      { label: '근거', value: TRANSFER_BASIS },
    ],
  },
  {
    title: '메일 발송 업체',
    rows: [
      { label: '업체 이름', value: MAIL_PROCESSOR_NAME },
      { label: '연락처', value: MAIL_PROCESSOR_CONTACT },
      { label: '국가', value: MAIL_PROCESSOR_COUNTRY },
      { label: '항목', value: '이메일 주소, 인증 코드' },
      { label: '시기와 방법', value: '인증 코드를 요청할 때 메일 전송(SMTP)' },
      { label: '이용 목적', value: '인증 메일 발송' },
      { label: '보유 기간', value: null },
      { label: '근거', value: TRANSFER_BASIS },
    ],
  },
];

// 브라우저에 저장하는 값. 저장 방식이나 키를 바꾸면 함께 고친다
export const BROWSER_STORAGE_ITEMS: PolicyItem['rows'] = [
  { label: '쿠키', value: '소셜 가입 중 본인 확인. 가입을 마치거나 1시간이 지나면 삭제' },
  {
    label: '로컬 저장소',
    value:
      '로그인 유지(로그아웃하거나 탈퇴하면 삭제), 노트 임시저장과 화면 설정(직접 지울 때까지 보관)',
  },
  {
    label: '세션 저장소',
    value:
      '가입 화면 입력값(비밀번호 포함), 로그인 후 돌아갈 주소. 가입이나 이동을 마치거나 탭을 닫으면 삭제',
  },
];
