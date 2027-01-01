import { once } from 'events';
import { request } from 'https';
import { type AddressInfo, createServer, type Socket } from 'net';

import { TimeoutAgent } from './timeout-agent';

describe('TimeoutAgent', () => {
  it('서버가 응답하지 않으면 제한 시간 뒤 요청을 에러로 끝냄', async () => {
    const sockets: Socket[] = [];
    const server = createServer((socket) => {
      sockets.push(socket);
      socket.on('error', () => undefined);
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;

    try {
      const req = request({ host: '127.0.0.1', port, agent: new TimeoutAgent(200) });
      const startedAt = Date.now();
      req.end();
      const [error] = (await once(req, 'error').catch((e: unknown) => [e])) as [Error];

      expect(error.message).toBe('Request timed out after 200ms');
      expect(Date.now() - startedAt).toBeLessThan(350); // 소켓 활동으로 제한 시간이 늘어나지 않음
    } finally {
      sockets.forEach((socket) => socket.destroy());
      server.close();
    }
  });
});
