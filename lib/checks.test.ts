// Run: npm test   (Node 22.18+/24 runs .ts directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFeed, carsFor } from './feed.ts';

const base = {
  id: 'a1', slug: 'audi-a3', status: 'active', make: 'Audi', model: 'A3 <Sportback> & Co', variant: '',
  year: 2015, firstReg: '2015-04', mileage: 157500, fuel: 'bensiin + CNG', gearbox: 'automaat', drive: 'esivedu',
  body: 'luukpära', engine: '1.4', powerKw: 81, color: 'sinine', price: 14500, vatIncluded: false, carTax: 100,
  description: '', equipment: ['Püsikiirusehoidja'], flaws: [], photos: ['/cars/a/1.jpg'], tour: [],
  portals: { auto24: true, autoportaal: false }, createdAt: '', updatedAt: '',
} as const;

test('feed only carries real, active cars ticked for that portal', () => {
  const cars = [
    base,
    { ...base, id: 'sold', status: 'sold' },
    { ...base, id: 'demo', demo: true },
    { ...base, id: 'ap-only', portals: { auto24: false, autoportaal: true } },
  ] as never[];
  assert.deepEqual(carsFor(cars, 'auto24').map((c: { id: string }) => c.id), ['a1']);
  assert.deepEqual(carsFor(cars, 'autoportaal').map((c: { id: string }) => c.id), ['ap-only']);
});

test('feed escapes XML and uses absolute URLs', () => {
  const xml = buildFeed([base] as never[], 'auto24', 'https://neeme.ee/');
  assert.match(xml, /<model>A3 &lt;Sportback&gt; &amp; Co<\/model>/);
  assert.match(xml, /<image>https:\/\/neeme\.ee\/cars\/a\/1\.jpg<\/image>/);
  assert.match(xml, /<url>https:\/\/neeme\.ee\/autod\/audi-a3<\/url>/);
});
