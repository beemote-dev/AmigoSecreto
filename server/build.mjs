import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = { body: read('../index.html'), type: 'text/html; charset=utf-8' };
const assets = {
  '/': page,
  '/index.html': page,
  '/styles.css': { body: read('../styles.css'), type: 'text/css; charset=utf-8' },
  '/app.js': { body: read('../app.js'), type: 'text/javascript; charset=utf-8' },
};

const output = new URL('../dist/server/', import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(new URL('index.js', output), [
  `const assets = ${JSON.stringify(assets)};`,
  read('./reveal.mjs'),
  read('./worker.mjs'),
].join('\n'));
