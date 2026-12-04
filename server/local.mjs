import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import worker from '../dist/server/index.js';

const drawJson = readFileSync(new URL('../.sorteio.local.json', import.meta.url), 'utf8');
const database = new DatabaseSync(':memory:');
database.exec(readFileSync(new URL('../drizzle/0000_attempt_limits.sql', import.meta.url), 'utf8'));
const port = Number(process.env.PORT ?? 8765);

createServer(async (incoming, outgoing) => {
  try {
    const headers = new Headers(incoming.headers);
    headers.set('CF-Connecting-IP', incoming.socket.remoteAddress);
    const request = new Request(new URL(incoming.url, `http://127.0.0.1:${port}`), {
      method: incoming.method,
      headers,
    });
    const response = await worker.fetch(request, {
      DRAW_JSON: drawJson,
      DB: {
        prepare: sql => ({
          bind: (...args) => ({ first: () => database.prepare(sql).get(...args) }),
        }),
      },
    });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500);
    outgoing.end();
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
