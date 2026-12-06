// Run: npm test   (Node 22.18+/24 runs .ts directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { config, handleLead, handlePending, handleUpdate, parseLead, readLeads, toE164, type Lead } from './leads.ts';

type Hit = { headers: http.IncomingHttpHeaders; body: any; url: string };

/** Local stand-in for the n8n webhook and the Telegram API. delayMs > timeout = a hung n8n. */
async function mock(delayMs = 0) {
  const hits: Hit[] = [];
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      hits.push({ headers: req.headers, body: JSON.parse(raw || '{}'), url: req.url || '' });
      const t = setTimeout(() => res.end('{"ok":true}'), delayMs);
      res.on('close', () => clearTimeout(t));
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  return { url, hits, close: () => (server.closeAllConnections(), new Promise((r) => server.close(r))) };
}

function setup(hook: string, tg = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'neeme-lead-'));
  const cfg = { ...config(), file: path.join(dir, 'leads.json'), hook, secret: 's3cret', telegram: { token: tg && 'TEST', chat: '42', api: tg } };
  const deferred: Promise<void>[] = [];
  const defer = (task: () => Promise<void>) => void deferred.push(task()); // like after(): starts, never awaited by the response
  const post = (body: unknown) => handleLead(new Request('http://x/api/leads', { method: 'POST', body: JSON.stringify(body) }), defer, cfg);
  return { cfg, deferred, post, log: () => readLeads(cfg.file) };
}

const valid = { name: 'Mari Maasikas', phone: '5123 4567', email: 'Mari@Kodu.ee', car: 'Audi A3 2015', when: '2026-11-28T14:00', message: 'Kas talverehvid on?', website: '' };

test('phone numbers become E.164, Estonian by default', () => {
  assert.equal(toE164('5123 4567'), '+37251234567');
  assert.equal(toE164('+372 5123 4567'), '+37251234567');
  assert.equal(toE164('0037251234567'), '+37251234567');
  assert.equal(toE164('+45 50 13 72 50'), '+4550137250');
  assert.equal(toE164('4550137250'), '+4550137250'); // foreign without + stays foreign
  assert.equal(toE164('12'), '');
  assert.equal(toE164('mari@kodu.ee'), '');
});

test('validation: name and an email are required, phone is optional; nothing saved otherwise', async () => {
  const { post, log, deferred } = setup('');
  for (const bad of [{ ...valid, name: '' }, { ...valid, email: '' }, { ...valid, email: 'mari@' }, { ...valid, email: '5123 4567' }, 'not json']) {
    const res = await post(bad);
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /nimi ja e-posti aadress/);
  }
  assert.deepEqual(await log(), []);
  assert.equal(deferred.length, 0);

  assert.equal((await post({ ...valid, phone: '123', name: 'x'.repeat(200) })).status, 200); // a bad optional phone doesn't cost the lead
  const [lead] = await log();
  assert.equal(lead.email, 'mari@kodu.ee');
  assert.equal(lead.phone, '');
  assert.equal(lead.name.length, 80);
  assert.equal((await post({ ...valid, phone: undefined })).status, 200); // no phone at all
});

test('honeypot: bot gets OK, nothing is saved or sent', async () => {
  const n8n = await mock();
  const { post, log, deferred } = setup(n8n.url);
  const res = await post({ ...valid, website: 'http://spam.example' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(deferred.length, 0);
  assert.deepEqual(await log(), []);
  assert.equal(n8n.hits.length, 0);
  await n8n.close();
});

test('payload sent to n8n: the saved lead plus the shared secret', async () => {
  const n8n = await mock();
  const { post, log, deferred } = setup(n8n.url);
  assert.equal((await post(valid)).status, 200);
  await Promise.all(deferred);
  assert.equal(n8n.hits.length, 1);
  const { headers, body } = n8n.hits[0];
  assert.equal(headers['x-lead-secret'], 's3cret');
  assert.equal(headers['content-type'], 'application/json');
  const [saved] = await log();
  assert.deepEqual(Object.keys(body).sort(), ['at', 'car', 'email', 'id', 'message', 'name', 'phone', 'when']);
  assert.equal(body.phone, '+37251234567');
  assert.equal(body.email, 'mari@kodu.ee');
  assert.equal(body.car, 'Audi A3 2015');
  assert.ok(!('website' in body));
  const { forwarded_at, ...asSaved } = saved;
  assert.deepEqual(body, asSaved); // n8n gets exactly the logged row, so its id matches for the PATCH back
  assert.ok(saved.forwarded_at && !saved.forward_error);
  await n8n.close();
});

test('slow n8n: visitor gets OK at once, hand-off gives up after ~3 s, lead logged and team told', async () => {
  const n8n = await mock(10_000);
  const tg = await mock();
  const { post, log, deferred } = setup(n8n.url, tg.url);
  let t = Date.now();
  const res = await post(valid);
  assert.ok(Date.now() - t < 1000, `response took ${Date.now() - t} ms`);
  assert.equal(res.status, 200);
  assert.equal((await log()).length, 1); // logged before the response
  t = Date.now();
  await Promise.all(deferred);
  const waited = Date.now() - t;
  assert.ok(waited >= 2900 && waited < 4500, `gave up after ${waited} ms`);
  const [lead] = await log();
  assert.match(lead.forward_error!, /did not answer within 3 s/);
  assert.equal(tg.hits.length, 1);
  assert.equal(tg.hits[0].url, '/botTEST/sendMessage');
  assert.equal(tg.hits[0].body.chat_id, '42');
  assert.match(tg.hits[0].body.text, /Mari Maasikas\nmari@kodu\.ee · \+37251234567\nAudi A3 2015\n2026-11-28T14:00\nKas talverehvid on\?/);
  await Promise.all([n8n.close(), tg.close()]);
});

test('n8n down: visitor still gets OK, lead logged with the error', async () => {
  const dead = await mock();
  await dead.close(); // nothing listens on this port now
  const tg = await mock();
  const { post, log, deferred } = setup(dead.url, tg.url);
  const res = await post(valid);
  assert.equal(res.status, 200);
  await Promise.all(deferred);
  const [lead] = await log();
  assert.equal(lead.name, 'Mari Maasikas');
  assert.ok(lead.forward_error && !lead.forwarded_at);
  assert.equal(tg.hits.length, 1);
  await tg.close();
});

const call = (method: string, url: string, secret: string | null, body?: unknown) =>
  new Request(url, { method, headers: secret === null ? {} : { 'x-lead-secret': secret }, body: body === undefined ? undefined : JSON.stringify(body) });

test('n8n marks the first reply; first_response_seconds is measured from the form submit', async () => {
  const { cfg, post, log } = setup('');
  await post(valid);
  const [lead] = await log();
  assert.equal((await handleUpdate(call('PATCH', 'http://x/api/leads', null, { id: lead.id, replied_at: true }), cfg)).status, 401);
  assert.equal((await handleUpdate(call('PATCH', 'http://x/api/leads', 'wrong!', { id: lead.id, replied_at: true }), cfg)).status, 401);
  assert.equal((await handleUpdate(call('PATCH', 'http://x/api/leads', 's3cret', { id: 'nope', replied_at: true }), cfg)).status, 404);

  const replied = new Date(Date.parse(lead.at) + 7400).toISOString();
  const res = await handleUpdate(call('PATCH', 'http://x/api/leads', 's3cret', { id: lead.id, replied_at: replied, channels: 'email' }), cfg);
  assert.deepEqual(await res.json(), { ok: true, first_response_seconds: 7.4 });
  await handleUpdate(call('PATCH', 'http://x/api/leads', 's3cret', { id: lead.id, replied_at: new Date().toISOString() }), cfg); // later replies don't move it
  const [after] = await log();
  assert.equal(after.replied_at, replied);
  assert.equal(after.reply_channels, 'email');
  assert.equal(after.first_response_seconds, 7.4);
});

test('watchdog sees only leads with no reply and no alert, older than the threshold', async () => {
  const { cfg } = setup('');
  const ago = (s: number) => new Date(Date.now() - s * 1000).toISOString();
  const base = { name: 'A', phone: '', email: 'a@b.ee', car: '', when: '', message: '' };
  const rows: Lead[] = [
    { ...base, id: 'fresh', at: ago(60) },
    { ...base, id: 'waiting', at: ago(400) },
    { ...base, id: 'replied', at: ago(400), replied_at: ago(395) },
    { ...base, id: 'alerted', at: ago(900), alerted_at: ago(500) },
    { ...base, id: '', at: ago(9000) }, // rows from before ids existed can't be marked, so they are skipped
  ];
  fs.writeFileSync(cfg.file, JSON.stringify(rows));
  assert.equal((await handlePending(call('GET', 'http://x/api/leads', null), cfg)).status, 401);
  const ids = async (q = '') => ((await (await handlePending(call('GET', `http://x/api/leads${q}`, 's3cret'), cfg)).json()).leads as Lead[]).map((l) => l.id);
  assert.deepEqual(await ids(), ['waiting']);
  assert.deepEqual(await ids('?older_than=0'), ['fresh', 'waiting']);
  await handleUpdate(call('PATCH', 'http://x/api/leads', 's3cret', { id: 'waiting', alerted_at: true }), cfg);
  assert.deepEqual(await ids(), []);
});

test('trade-in needs a plate and a phone; the plate is upper-cased', () => {
  assert.deepEqual(parseLead({ name: 'A', email: 'a@b.ee', phone: '5123 4567', kind: 'tradein' }), { error: 'Lisa telefon ja auto numbrimärk.' });
  const r = parseLead({ name: 'A', email: 'a@b.ee', phone: '5123 4567', kind: 'tradein', plate: '123 abc', lang: 'ru' });
  assert.ok('lead' in r && r.lead.plate === '123 ABC' && r.lead.kind === 'tradein' && r.lead.lang === 'ru');
});
