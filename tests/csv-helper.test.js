import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCsvDocument, escapeCsvCell } from '../server/utils/csvHelper.js';
import { hoursBetween, toMonthKey } from '../server/utils/dateHelper.js';

describe('Server CSV & Date Helpers', () => {
  it('escapes commas and quotes in CSV cells', () => {
    assert.equal(escapeCsvCell('Hello, "World"'), '"Hello, ""World"""');
    const doc = buildCsvDocument(['Name', 'Note'], [['Eventify', 'All, Good']]);
    assert.equal(doc, 'Name,Note\nEventify,"All, Good"');
  });

  it('computes hours between ISO dates and formats month key', () => {
    const t1 = '2026-06-10T12:00:00.000Z';
    const t2 = '2026-06-10T00:00:00.000Z';
    assert.equal(hoursBetween(t1, t2), 12);
    assert.equal(toMonthKey(t1), '2026-06');
  });
});
