import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { loopGuard } = require('../js/loopguard.js');

const run = (code, limit) => new Function(loopGuard(code, limit, 0))();

test('無限 while ループは LOOP_LIMIT で止まる', () => {
  assert.throws(() => run('while(true){}', 1000), /LOOP_LIMIT/);
});
test('1文だけの for ループも止まる', () => {
  assert.throws(() => run('for(;;) x = 1; var x;', 1000), /LOOP_LIMIT/);
});
test('do-while も止まる', () => {
  assert.throws(() => run('do { } while (true)', 1000), /LOOP_LIMIT/);
});
test('ネストしたループの結果は変わらない', () => {
  const r = run('let s=0; for (let i=0;i<10;i++){ for (const j of [1,2]) { s+=j; } } return s;');
  assert.equal(r, 30);
});
test('文字列とコメントの中は書き換えない', () => {
  const src = 'const a = "for(;;){}"; // while(true){}\nconst b = `while(x){}`; /* for(;;) */ return a + b;';
  assert.equal(run(src), 'for(;;){}while(x){}');
});
test('ガードを入れても行数は変わらない', () => {
  const src = 'let s = 0;\nfor (let i = 0; i < 3; i++)\n  s += i;\nwhile (s < 10) {\n s++;\n}';
  assert.equal(loopGuard(src).split('\n').length, src.split('\n').length);
});
test('for...of の1文ループも動く', () => {
  assert.equal(run('let s=0; for (const v of [1,2,3]) s += v; return s;'), 6);
});
test('正規表現リテラル内の for( は書き換えない', () => {
  assert.equal(run('return /for\\(/.test("for(");'), true);
});
test('if の中の while も動く', () => {
  assert.equal(run('let n=0; if (true) while (n < 5) n++; return n;'), 5);
});
