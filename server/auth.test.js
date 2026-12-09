import test from 'node:test';
import assert from 'node:assert/strict';
import { roleForPassword, makeToken, verifyToken, readRole, configured, safeEqual } from './lib/auth.js';
import { validatePut } from './lib/validate.js';

const env = { SESSION_SECRET: 'x'.repeat(40), EDIT_PASS: 'edit-pass-1234', VIEW_PASS: 'view-pass-1234' };
const now = 1_700_000_000;

test('合言葉の役割判定', async () => {
  assert.equal(await roleForPassword(env, 'edit-pass-1234'), 'edit');
  assert.equal(await roleForPassword(env, 'view-pass-1234'), 'view');
  assert.equal(await roleForPassword(env, 'wrong'), null);
  assert.equal(await roleForPassword(env, ''), null);
  assert.equal(await roleForPassword({ ...env, VIEW_PASS: undefined }, 'view-pass-1234'), null);
});

test('設定が足りないときは使えない', () => {
  assert.equal(configured(env), true);
  assert.equal(configured({ ...env, SESSION_SECRET: 'short' }), false);
  assert.equal(configured({ ...env, EDIT_PASS: '' }), false);
});

test('セッションの署名・期限・改ざん', async () => {
  const t = await makeToken(env, 'view', now);
  assert.equal(await verifyToken(env, t, now + 10), 'view');
  assert.equal(await verifyToken(env, t, now + 10 * 60), 'view');                // 期限内（15分）
  assert.equal(await verifyToken(env, t, now + 20 * 60), null);                // 期限切れ
  // 以前の長い期間（例：30日）で発行された Cookie は、署名が正しくても無効
  const old = await makeToken(env, 'edit', now + 30 * 86400 - 900);
  assert.equal(await verifyToken(env, old, now), null);
  const [r, e, s] = t.split('.');
  assert.equal(await verifyToken(env, `edit.${e}.${s}`, now + 10), null);       // 役割の書き換え
  assert.equal(await verifyToken(env, `${r}.${Number(e) + 999999}.${s}`, now + 10), null); // 期限の書き換え
  assert.equal(await verifyToken({ ...env, SESSION_SECRET: 'y'.repeat(40) }, t, now + 10), null); // 別の鍵
  assert.equal(await verifyToken(env, 'a.b', now), null);
  assert.equal(await verifyToken(env, 'admin.9999999999.abc', now), null);
});

test('Cookieからの読み取り', async () => {
  const t = await makeToken(env, 'edit', Math.floor(Date.now() / 1000));
  const req = new Request('https://example.com/api/all', { headers: { cookie: `a=1; __Host-fam=${t}` } });
  assert.equal(await readRole(req, env), 'edit');
  const none = new Request('https://example.com/api/all');
  assert.equal(await readRole(none, env), null);
  assert.equal(await readRole(req, { ...env, SESSION_SECRET: '' }), null);
});

test('safeEqual', () => {
  assert.equal(safeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true);
  assert.equal(safeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 3])), false);
  assert.equal(safeEqual(new Uint8Array([1]), new Uint8Array([1, 2])), false);
});

test('保存内容の検証', () => {
  assert.equal(validatePut('people', 'gGPa', { name: 'たろう', live: '北海道' }), null);
  assert.equal(validatePut('people', 'gGPa', { live: '札幌' }), 'bad prefecture');
  assert.equal(validatePut('people', 'nobody', { name: 'a' }), 'bad id');
  assert.equal(validatePut('site', 'main', { heroZoom: '120', heroX: '50', heroY: '0' }), null);
  assert.equal(validatePut('site', 'main', { heroZoom: '' }), null);
  assert.equal(validatePut('site', 'main', { heroZoom: '87.5', heroX: '12.3' }), null);
  assert.equal(validatePut('site', 'main', { heroX: '12.34' }), 'bad value');
  assert.equal(validatePut('people', 'gB', { pz: '150', px: '40.5' }), null);
  assert.equal(validatePut('people', 'gB', { pz: '50' }), 'bad value');
  assert.equal(validatePut('people', 'gB', { birth: '北海道', late: '1' }), null);
  assert.equal(validatePut('people', 'gB', { birth: 'どこか' }), 'bad prefecture');
  assert.equal(validatePut('people', 'gB', { late: 'yes' }), 'bad value');
  assert.equal(validatePut('site', 'main', { heroZoom: '10' }), 'bad value');
  assert.equal(validatePut('site', 'main', { heroX: '101' }), 'bad value');
  assert.equal(validatePut('site', 'main', { heroY: 'abc' }), 'bad value');
  assert.equal(validatePut('people', 'gGPa', { heroZoom: '100' }), 'bad field');
  assert.equal(validatePut('other', 'main', { a: 'b' }), 'bad scope');
  assert.equal(validatePut('people', 'gGPa', { admin: 'x' }), 'bad field');
  assert.equal(validatePut('people', 'gGPa', { name: 1 }), 'bad value');
  assert.equal(validatePut('people', 'gGPa', { name: 'a'.repeat(2001) }), 'too long');
  assert.equal(validatePut('people', 'gGPa', {}), 'bad data');
  assert.equal(validatePut('people', 'gGPa', { photo: 'data:image/jpeg;base64,AAAA' }), null);
  assert.equal(validatePut('people', 'gGPa', { photo: 'data:text/html;base64,AAAA' }), 'bad photo');
  assert.equal(validatePut('people', 'gGPa', { photo: 'javascript:alert(1)' }), 'bad photo');
  assert.equal(validatePut('people', 'gGPa', { photo: '' }), null);
  assert.equal(validatePut('site', 'main', { message: 'x', heroPhoto: '' }), null);
  assert.equal(validatePut('site', 'main', { qa0g: 'x' }), 'bad field');
  assert.equal(validatePut('story', 't6', { title: '函館', when: '2025.08', note: 'x', photo: '' }), null);
  assert.equal(validatePut('story', 't7', { title: 'x' }), 'bad id');
  assert.equal(validatePut('site', 'main', { h0w: '1995年', h0t: '札幌で生まれる', h5w: '', h5t: 'x', j0w: '2000年', j5t: 'y' }), null);
  assert.equal(validatePut('site', 'main', { h6w: 'x' }), 'bad field');
  assert.equal(validatePut('site', 'main', { j0t: 'a'.repeat(2001) }), 'too long');
});

test('自己紹介の年表（hl・jl）：形式と上限を確認する', () => {
  const row = { w: '1995.04', t: '札幌で生まれる', c: 'よく泣いたらしい' };
  const ok = (v) => validatePut('site', 'main', { hl: v });
  assert.equal(ok(JSON.stringify([row, { w: '', t: 'x', c: '' }])), null);
  assert.equal(ok('[]'), null);
  assert.equal(ok(''), null);
  assert.equal(validatePut('site', 'main', { jl: JSON.stringify([row]) }), null);
  assert.equal(ok('not json'), 'bad value');
  assert.equal(ok('{"w":"x"}'), 'bad value');
  assert.equal(ok(JSON.stringify([{ w: 'x', z: 'y' }])), 'bad value');
  assert.equal(ok(JSON.stringify([{ w: 1 }])), 'bad value');
  assert.equal(ok(JSON.stringify([{ c: 'a'.repeat(101) }])), 'bad value');
  assert.equal(ok(JSON.stringify([{ t: 'a'.repeat(501) }])), 'bad value');
  assert.equal(ok(JSON.stringify(Array(31).fill(row))), 'bad value');
  assert.equal(ok(JSON.stringify(Array(30).fill(row))), null);
  assert.equal(ok('[{"__proto__":"x"}]'), 'bad value');
  assert.equal(validatePut('people', 'gGPa', { hl: '[]' }), 'bad field');
});

import { etagOf, etagMatches } from './lib/etag.js';

test('ETag：同じ内容は同じ印、違う内容は違う印', async () => {
  const a = await etagOf('{"a":1}');
  assert.equal(a, await etagOf('{"a":1}'));
  assert.notEqual(a, await etagOf('{"a":2}'));
  assert.match(a, /^"[0-9a-f]{32}"$/);
  assert.equal(etagMatches(a, a), true);
  assert.equal(etagMatches(`W/${a}`, a), true);          // 圧縮で弱いETagになっても一致
  assert.equal(etagMatches(`"x", ${a}`, a), true);
  assert.equal(etagMatches('"other"', a), false);
  assert.equal(etagMatches(null, a), false);
});
