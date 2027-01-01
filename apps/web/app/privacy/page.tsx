import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';

import { PageHeader } from '@/components/common';
import { NarrowPageLayout } from '@/components/layout';
import { buildPageMetadata } from '@/lib/metadata';
import {
  BROWSER_STORAGE_ITEMS,
  COLLECTED_ITEMS,
  CONTACT_EMAIL,
  EFFECTIVE_DATE,
  MAIL_PROCESSOR,
  OVERSEAS_TRANSFERS,
  type PolicyItem,
  PRIVACY_OFFICER_NAME,
  PROCESSORS,
} from './constants';

export const metadata: Metadata = buildPageMetadata('개인정보 처리방침');

const SECTIONS: { id: string; title: string; content: ReactNode }[] = [
  {
    id: 'items',
    title: '처리 목적, 항목, 보유 기간',
    content: (
      <>
        <p>
          서비스 제공에 필요한 최소한의 개인정보만 처리하며, 아래 목적 외에는 이용하지 않습니다.
          모두 별도 동의 없이 각 항목에 적은 법적 근거에 따라 처리합니다.
        </p>
        <PolicyItemList items={COLLECTED_ITEMS} />
      </>
    ),
  },
  {
    id: 'children',
    title: '만 14세 미만 아동',
    content: (
      <p>
        「개인정보 보호법」은 만 14세 미만 아동을 보호하기 위해, 아동의 개인정보를 처리할 때
        보호자(법정대리인)의 동의를 받고 확인하도록 정하고 있습니다. 책의 숲은 아직 보호자 동의를
        확인하는 절차를 마련하지 못해 만 14세 이상만 가입할 수 있습니다. 만 14세 미만 아동이 가입한
        사실을 알게 되면 해당 계정과 개인정보를 삭제합니다.
      </p>
    ),
  },
  {
    id: 'public',
    title: '다른 사람에게 공개되는 정보',
    content: (
      <>
        <p>아래 정보는 로그인하지 않은 사람도 볼 수 있습니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            프로필: 닉네임, 소개, 프로필 이미지, 선호 장르, 뱃지, 가입일, 팔로워와 팔로잉 목록
          </li>
          <li>공개로 설정한 독서 기록: 책, 별점, 노트 제목과 내용</li>
        </ul>
        <p>
          소개나 노트에 건강, 신념, 정치적 견해 같은 민감한 정보를 적으면 함께 공개될 수 있습니다.
          독서 기록은 처음에 비공개로 저장되며, 내 서재에서 언제든지 공개 여부를 바꿀 수 있습니다.
          소개는 프로필 수정에서 지울 수 있습니다.
        </p>
      </>
    ),
  },
  {
    id: 'deletion',
    title: '파기 절차와 방법',
    content: (
      <>
        <p>
          보유 기간이 끝나거나 목적을 이룬 개인정보는 지체 없이 복구할 수 없는 방법으로 삭제합니다.
          다른 법령에 따라 따로 보관하는 개인정보는 없습니다.
        </p>
        <p>
          회원 탈퇴를 하면 계정, 프로필, 독서 기록, 팔로우, 좋아요, 저장, 뱃지, 로그인하고 조회한
          기록을 데이터베이스에서 바로 삭제합니다. 다음 정보는 바로 삭제되지 않습니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>프로필 이미지 파일: 하루 한 번 실행하는 정리 작업에서 삭제합니다.</li>
          <li>접속 기록: 1번 항목에 적은 기간이 지나면 삭제합니다.</li>
          <li>
            서비스에 등록된 책 정보(제목, 저자 등): 누가 등록했는지 알 수 없는 상태로 남습니다.
          </li>
          <li>브라우저에 저장된 노트 임시저장과 화면 설정: 브라우저에서 직접 지울 수 있습니다.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'processors',
    title: '처리위탁',
    content: (
      <>
        <p>서비스 운영을 위해 아래 업체에 개인정보 처리를 맡기고 있습니다.</p>
        <PolicyRows rows={[...PROCESSORS, MAIL_PROCESSOR]} />
        <p>업체나 맡기는 업무가 바뀌면 이 처리방침에서 알립니다.</p>
      </>
    ),
  },
  {
    id: 'overseas',
    title: '국외 이전',
    content: (
      <>
        <p>처리위탁에 따라 개인정보가 아래와 같이 국외로 이전될 수 있습니다.</p>
        <PolicyItemList items={OVERSEAS_TRANSFERS} />
        <p>
          국외 이전을 원하지 않으면 회원 탈퇴를 하거나 문의처로 요청할 수 있습니다. 서비스 운영에
          필요한 이전이므로 거부하면 서비스를 이용할 수 없습니다. 이용 통계와 성능 측정은 브라우저의
          추적 차단 기능으로 막아도 서비스를 그대로 이용할 수 있습니다.
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: '안전성 확보 조치',
    content: (
      <ul className="list-disc space-y-1 pl-5">
        <li>비밀번호와 인증 코드는 원래 값을 알 수 없게 변환해 저장합니다.</li>
        <li>브라우저와 서버 사이의 통신을 암호화합니다.</li>
        <li>로그인, 가입, 인증 코드 요청 횟수를 제한해 무단 접근 시도를 막습니다.</li>
        <li>계정 정보와 비공개 기록은 로그인한 본인만 볼 수 있게 확인합니다.</li>
      </ul>
    ),
  },
  {
    id: 'browser-storage',
    title: '쿠키와 브라우저 저장소',
    content: (
      <>
        <p>
          로그인 유지와 작성 중인 내용 보관을 위해 쿠키와 브라우저 저장소를 사용합니다. 둘 다
          이용자의 브라우저에 작은 데이터를 저장하는 기술입니다.
        </p>
        <PolicyRows rows={BROWSER_STORAGE_ITEMS} />
        <p>
          브라우저 설정에서 쿠키와 사이트 데이터를 지우거나 저장을 막을 수 있습니다. 막으면 로그인,
          가입, 임시저장을 이용하지 못할 수 있습니다.
        </p>
        <p>
          방문 통계와 속도 측정에는 Vercel의 스크립트를 사용하며, 광고에는 이용하지 않습니다. 책
          표지를 불러올 때는 표지를 제공하는 외부 서버에 IP 주소와 브라우저 정보가 전달됩니다.
        </p>
      </>
    ),
  },
  {
    id: 'rights',
    title: '이용자의 권리와 행사 방법',
    content: (
      <>
        <p>
          이용자와 법정대리인은 언제든지 개인정보 열람, 정정, 삭제, 처리정지를 요구할 수 있습니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            열람과 수정: <PolicyLink href="/settings">설정</PolicyLink>과{' '}
            <PolicyLink href="/profile/edit">프로필 수정</PolicyLink>에서 직접 할 수 있습니다.
          </li>
          <li>
            독서 기록 수정과 삭제: <PolicyLink href="/notes">내 서재</PolicyLink>에서 직접 할 수
            있습니다.
          </li>
          <li>
            전체 삭제: <PolicyLink href="/settings/delete-account">회원 탈퇴</PolicyLink>로 직접 할
            수 있습니다.
          </li>
          <li>
            그 밖의 요청: 아래 문의처로 보내면 본인이나 정당한 대리인인지 확인한 뒤 10일 안에
            답변합니다.
          </li>
        </ul>
        <p>법에서 정한 경우에는 열람이나 처리정지 요구가 제한될 수 있습니다.</p>
      </>
    ),
  },
  {
    id: 'contact',
    title: '개인정보 보호책임자와 문의처',
    content: (
      <PolicyRows
        rows={[
          { label: '보호책임자', value: PRIVACY_OFFICER_NAME },
          { label: '이메일', value: CONTACT_EMAIL },
        ]}
      />
    ),
  },
  {
    id: 'changes',
    title: '처리방침의 변경',
    content: (
      <>
        <p>
          내용이 바뀌면 시행 시기와 바뀐 내용을 이 페이지에서 알리고, 이전 처리방침도 볼 수 있게
          합니다.
        </p>
        <PolicyRows rows={[{ label: '시행일', value: EFFECTIVE_DATE }]} />
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <NarrowPageLayout backFallbackHref="/">
      <PageHeader title="개인정보 처리방침" />

      <article className="mt-4 text-sm leading-relaxed break-keep text-black">
        <p>
          책의 숲은 이용자의 개인정보를 보호하기 위해 「개인정보 보호법」 제30조에 따라 다음과 같이
          개인정보 처리방침을 정하고 공개합니다.
        </p>

        <nav
          aria-label="목차"
          className="border-border/15 text-primary my-8 rounded-2xl border bg-white px-5 py-4"
        >
          <ol className="list-decimal space-y-1.5 pl-5">
            {SECTIONS.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="underline-offset-4 hover:underline">
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {SECTIONS.map(({ id, title, content }, index) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`} className="mb-10 scroll-mt-6">
            <h2 id={`${id}-title`} className="text-primary mb-3 text-lg font-semibold">
              {index + 1}. {title}
            </h2>
            <div className="flex flex-col gap-3">{content}</div>
          </section>
        ))}
      </article>
    </NarrowPageLayout>
  );
}

function PolicyItemList({ items }: { items: PolicyItem[] }) {
  return items.map(({ title, rows }) => (
    <div key={title}>
      <h3 className="text-primary mb-2 font-semibold">{title}</h3>
      <PolicyRows rows={rows} />
    </div>
  ));
}

function PolicyRows({ rows }: { rows: PolicyItem['rows'] }) {
  return (
    <dl className="border-border/15 divide-border/15 divide-y rounded-2xl border bg-white">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex gap-4 px-4 py-2.5">
          <dt className="text-primary w-24 shrink-0 font-medium">{label}</dt>
          <dd className="min-w-0 flex-1 wrap-anywhere">
            {value ?? <strong className="text-destructive font-semibold">배포 전 입력 필요</strong>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PolicyLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-primary font-medium underline underline-offset-4">
      {children}
    </Link>
  );
}
