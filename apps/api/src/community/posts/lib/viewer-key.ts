import { createHash } from 'node:crypto';

// 조회 기록(EntryView)에서 같은 조회자를 구분하는 키. 탈퇴 시 유저 키로 기록을 지우므로 형식을 한곳에서 관리한다
export function toUserViewerKey(userId: string): string {
  return `user:${userId}`;
}

// 비로그인 조회자는 IP 원문을 저장하지 않도록 해시한다
export function toIpViewerKey(ip: string): string {
  return `ip:${createHash('sha256').update(ip).digest('hex')}`;
}
