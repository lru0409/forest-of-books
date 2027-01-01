import { Agent } from 'https';

// 타임아웃 옵션이 없는 라이브러리의 HTTPS 요청에 쓴다. 제한 시간 안에 응답이 끝나지 않으면 연결을 끊어 요청을 에러로 끝낸다
export class TimeoutAgent extends Agent {
  constructor(private readonly timeoutMs: number) {
    super();
  }

  override createConnection(...args: Parameters<Agent['createConnection']>) {
    const socket = super.createConnection(...args);
    // socket.setTimeout은 전송 중이면 시간이 늘어나므로, 연결을 시작한 때부터 재는 타이머를 쓴다
    const timer = setTimeout(
      () => socket?.destroy(new Error(`Request timed out after ${this.timeoutMs}ms`)),
      this.timeoutMs,
    );
    socket?.once('close', () => clearTimeout(timer));
    return socket;
  }
}
