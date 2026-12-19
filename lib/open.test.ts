import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openState } from './open.ts';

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
