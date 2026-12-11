import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateOffer, availableBatches, batchEnd } from './workshop-dates.js';
import { WORKSHOP } from './data.js';

const now = Date.parse('2026-12-11T10:00:00+05:30');
const availability = (batches) => ({ workshops: { strength: { batches } } });

test('admin-added strength dates replace local dates and keep live seat counts', () => {
  const offer = calculateOffer(WORKSHOP, availability([
    { date: '2027-04-25', seats_taken: 3, seats_left: 22 },
    { date: '2027-03-28', seats_taken: 1, seats_left: 24 },
  ]), now);
  assert.equal(offer.batch.date, '2027-03-28');
  assert.deepEqual(offer.upcoming.map((batch) => batch.date), ['2027-03-28', '2027-04-25']);
  assert.equal(offer.seatsLeft, 24);
  assert.equal(offer.price, 599);
});

test('an empty or expired schedule closes bookings without reviving local dates', () => {
  for (const batches of [[], [{ date: '2026-01-01' }]]) {
    const offer = calculateOffer(WORKSHOP, availability(batches), now);
    assert.equal(offer.noBatches, true);
    assert.equal(offer.soldOut, true);
    assert.equal(offer.batch.date, '');
    assert.deepEqual(offer.upcoming, []);
    assert.equal(offer.early, false);
  }
});

test('combo dates use each admin schedule, including an explicitly closed workshop', () => {
  const data = { workshops: { cupping: { batches: [{ date: '2027-03-14' }] }, peptide: { batches: [] } } };
  assert.deepEqual(availableBatches(data, 'cupping', ['2027-01-10'], now).map((batch) => batch.date), ['2027-03-14']);
  assert.deepEqual(availableBatches(data, 'peptide', ['2027-01-17'], now), []);
});

test('sold-out dates are skipped and ₹599 remains the fee after the old early-bird cutoff', () => {
  const data = availability([{ date: '2027-03-28', seats_left: 0 }, { date: '2027-04-25', seats_left: 25 }]);
  assert.equal(calculateOffer(WORKSHOP, data, now).batch.date, '2027-04-25');
  const cutoff = batchEnd('2027-04-25') - WORKSHOP.earlyBirdDays * 864e5;
  assert.equal(calculateOffer(WORKSHOP, data, cutoff).price, 599);
  assert.equal(calculateOffer(WORKSHOP, data, cutoff + 1).price, 599);
  assert.equal(calculateOffer(WORKSHOP, data, cutoff).early, false);
});

test('a batch added for today displays ₹599 without an early-bird promotion', () => {
  const offer = calculateOffer(WORKSHOP, availability([{ date: '2026-12-11', seats_left: 25 }]), now);
  assert.equal(offer.price, 599);
  assert.equal(offer.full, 599);
  assert.equal(offer.early, false);
});
