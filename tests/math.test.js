'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const Knit = require('../math.js');

test('100 masker med 17 fellinger', () => {
  const p = Knit.pattern(100, 17, false, false);
  assert.equal(p.end, 83);
  assert.deepEqual(p.steps.map(s => [s.plain, s.times]), [[4,4],[3,1],[4,7],[3,1],[4,4]]);
  assert.equal(Knit.summary(p, 17, false), 'Strikk 3 eller 4 masker mellom fellingene.');
});

test('Alle maskene brukes, og avstandene avviker med høyst én maske', () => {
  for (const inc of [false, true]) {
    for (const flat of [false, true]) {
      for (let n = 1; n <= 150; n++) {
        for (let k = 1; k <= n; k++) {
          const used = inc ? 1 : 2;
          if (k * used > n) {
            assert.throws(() => Knit.pattern(n, k, inc, flat), RangeError);
            continue;
          }
          const p = Knit.pattern(n, k, inc, flat);
          assert.equal(p.end, inc ? n+k : n-k);
          assert.equal(p.steps.reduce((sum,s) => sum + (s.plain + (s.tail ? 0 : used)) * s.times, 0), n);
          assert.equal(p.steps.reduce((sum,s) => sum + (s.tail ? 0 : s.times), 0), k);
          assert.equal(p.steps.reduce((sum,s) => sum + s.times, 0), p.total);
          if (k>1) assert.ok(p.max-p.min <= 1);
          if (flat) {
            const last = p.steps.at(-1);
            assert.ok(Math.abs(p.steps[0].plain - (last.tail ? last.plain : 0)) <= 1);
          }
        }
      }
    }
  }
});

test('Desimaltall, strikkefasthet og hele nøster', () => {
  assert.equal(Knit.number('9,5',true), 9.5);
  assert.equal(Knit.number('9.5',true), 9.5);
  assert.equal(Knit.adjust('9,5',1,true),'10,5');
  assert.equal(Knit.adjust('9999',1,false),'9999');
  assert.equal(Knit.gauge(48,21),101);
  assert.equal(Knit.gauge(0.01,0.01),1);
  assert.equal(Knit.skeins(600,120),5);
  assert.equal(Knit.skeins(601,120),6);
  assert.equal(Knit.skeins(.28,.01),28);
  for (const s of ['', '-1', '0', 'NaN', '100000', '3e2', 'a', '0x44']) {
    assert.throws(() => Knit.number(s,true),RangeError);
    assert.throws(() => Knit.number(s),RangeError);
  }
  assert.throws(() => Knit.number('3,5'),RangeError);
  assert.throws(() => Knit.pattern(3,4,true,false),RangeError);
});
