import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeMarks, encodeMarks } from './look.ts';

test('marks survive the trip through a link, anything else is ignored', () => {
  const marks = [{ p: 2, x: 0.52, y: 0.48 }, { p: 0, x: 0, y: 1 }];
  assert.equal(encodeMarks(marks), '#m=3.52.48_1.0.100');
  assert.deepEqual(decodeMarks('#m=3.52.48_1.0.100', 5), marks);
  assert.equal(encodeMarks([]), '');
  assert.deepEqual(decodeMarks('#m=9.10.10_2.101.5_2.5_1.50.50', 5), [{ p: 0, x: 0.5, y: 0.5 }]); // no photo 9, off the photo, half a mark
  for (const bad of [null, '', '#pakkumine', '#m=<b>', '#m=1.2.3"onload']) assert.deepEqual(decodeMarks(bad, 5), []);
});
