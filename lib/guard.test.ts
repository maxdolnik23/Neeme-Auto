import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adminOnly, bodyWithin, crossSite, formGuard, imageKind, isAdmin, limited, scriptJson } from './guard.ts';

const req = (h: Record<string, string> = {}, body?: string) => new Request('https://nemm.ee/api/x', { method: 'POST', headers: h, body });
const basic = (s: string) => 'Basic ' + btoa(s);

test('admin: locked without a password, open only for the right one', () => {
  delete process.env.ADMIN_PASSWORD;
  const can = (authorization: string | null, ip = '3.3.3.3') => isAdmin(new Headers({ 'x-forwarded-for': ip, ...(authorization && { authorization }) }));
  assert.equal(can(basic('neeme:')), false);
  process.env.ADMIN_PASSWORD = 'õige-parool'.replace('õ', 'o');
  assert.equal(can(basic('neeme:oige-parool')), true);
  for (const bad of [null, '', 'Basic', 'Basic %%%', basic('neeme:oige-paroo'), basic('neeme:oige-parool1'), basic('admin:oige-parool'), 'Bearer x']) assert.equal(can(bad), false, String(bad));
  for (let i = 0; i < 10; i++) can(basic('neeme:vale'), '4.4.4.4');
  assert.equal(can(basic('neeme:oige-parool'), '4.4.4.4'), false, 'locked for the right password too');
  assert.equal(can(basic('neeme:oige-parool'), '4.4.4.5'), true, 'another address is not locked');
});

test('admin API: a right password sent by another website is refused', () => {
  const authorization = basic('neeme:oige-parool');
  assert.equal(adminOnly(req({ authorization, 'sec-fetch-site': 'same-origin' })), null);
  assert.equal(adminOnly(req({ authorization, 'sec-fetch-site': 'cross-site' }))?.status, 403);
  assert.equal(adminOnly(req({ authorization, origin: 'https://evil.example', host: 'nemm.ee' }))?.status, 403);
  assert.equal(adminOnly(req({ 'x-middleware-subrequest': 'middleware:middleware:middleware' }))?.status, 401);
  assert.equal(crossSite(req({ origin: 'https://nemm.ee', host: 'nemm.ee' })), false);
});

test('forms: stop after the limit, per address, and start again later', () => {
  for (let i = 0; i < 6; i++) assert.equal(formGuard(req({ 'x-forwarded-for': `9.9.9.${i}, 1.1.1.1` }), 't', 6, 300), null);
  assert.equal(formGuard(req({ 'x-forwarded-for': '8.8.8.8, 1.1.1.1' }), 't', 6, 300)?.status, 429); // made-up first address doesn't help
  assert.equal(formGuard(req({ 'x-forwarded-for': '2.2.2.2' }), 't', 6, 300), null);
  assert.equal(limited('w', 1, 1000, 0), false);
  assert.equal(limited('w', 1, 1000, 10), true);
  assert.equal(limited('w', 1, 1000, 1001), false);
});

test('body: too big is refused even without a content-length, a normal one arrives whole', async () => {
  assert.equal(await bodyWithin(req({}, 'x'.repeat(50)), 40), null);
  assert.equal(await (await bodyWithin(req({}, '{"a":"õ"}'), 40))!.text(), '{"a":"õ"}');
});

test('photos are judged by content, page data cannot close its script tag', () => {
  assert.equal(imageKind(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'jpg');
  assert.equal(imageKind(new TextEncoder().encode('<svg onload=alert(1)>')), null);
  assert.equal(imageKind(new TextEncoder().encode('<?php echo 1;')), null);
  const html = scriptJson({ name: '</script><script>alert(1)</script>' });
  assert.ok(!html.includes('<'));
  assert.equal(JSON.parse(html).name, '</script><script>alert(1)</script>');
});
