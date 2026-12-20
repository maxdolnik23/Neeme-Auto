import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openState, visitDays } from './open.ts';

const at = (iso: string) => openState(new Date(iso)); // Tartu is +02:00 in winter, +03:00 in summer

test('open state follows the hours in Tartu time', () => {
  assert.deepEqual(at('2027-01-13T10:00+02:00'), { when: 'open', time: '17:00' }); // Wednesday
  assert.deepEqual(at('2027-01-13T08:59+02:00'), { when: 'today', time: '09:00' });
  assert.deepEqual(at('2027-01-13T17:00+02:00'), { when: 'tomorrow', time: '09:00' });
  assert.deepEqual(at('2027-01-16T14:59+02:00'), { when: 'open', time: '15:00' }); // Saturday
  assert.deepEqual(at('2027-01-16T15:00+02:00'), { when: 'monday', time: '09:00' });
  assert.deepEqual(at('2027-01-17T12:00+02:00'), { when: 'tomorrow', time: '09:00' }); // Sunday
  assert.deepEqual(at('2027-07-14T16:30+03:00'), { when: 'open', time: '17:00' }); // summer time
});

test('never claims to be open on a holiday', () => {
  assert.equal(at('2026-12-24T11:00+02:00'), null);
  assert.equal(at('2027-03-26T11:00+02:00'), null); // Good Friday
  assert.equal(at('2027-04-30T18:00+03:00'), null); // May Day is next
});

test('visit days skip Sundays, holidays and hours already gone', () => {
  const days = (iso: string) => visitDays(new Date(iso)).map((d) => `${d.iso} ${d.times[0]}-${d.times.at(-1)}`);
  // Saturday 19 December at 12:30: 14:00 is still possible, then straight past Sunday and Christmas.
  assert.deepEqual(days('2026-12-19T12:30+02:00'), ['2026-12-19 14:00-14:00', '2026-12-21 10:00-16:00', '2026-12-22 10:00-16:00', '2026-12-28 10:00-16:00']);
  assert.equal(days('2026-12-19T13:30+02:00')[0], '2026-12-21 10:00-16:00'); // half an hour isn't enough to get there
  assert.equal(days('2027-07-14T23:30+03:00')[0], '2027-07-15 10:00-16:00'); // late evening, summer time
});
