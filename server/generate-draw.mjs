import { randomInt } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const names = process.argv.slice(2);
if (names.length < 2 || names.some(name => !name.trim()) || new Set(names.map(name => name.trim())).size !== names.length) {
  console.error('Informe pelo menos dois nomes distintos.');
  process.exit(1);
}

const order = names.map(name => name.trim());
for (let index = order.length - 1; index > 0; index--) {
  const swap = randomInt(index + 1);
  [order[index], order[swap]] = [order[swap], order[index]];
}

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const codes = new Set();
const draw = order.map((participant, index) => {
  let code;
  do {
    code = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join('');
  } while (codes.has(code));
  codes.add(code);
  return { participant, code, recipient: order[(index + 1) % order.length] };
});

writeFileSync(new URL('../.sorteio.local.json', import.meta.url), JSON.stringify(draw, null, 2) + '\n', {
  flag: 'wx',
  mode: 0o600,
});
console.log('Sorteio criado em .sorteio.local.json.');
