import { describe, expect, it } from '@jest/globals';
import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-03-10T12:00:00Z');

  it('charges nothing when the book is returned early', () => {
    expect(calculateFine(dueDate, new Date('2026-03-08T12:00:00Z'), 0.5)).toBe(0);
  });

  it('charges nothing when the book is returned exactly on time', () => {
    expect(calculateFine(dueDate, dueDate, 0.5)).toBe(0);
  });

  it('charges the daily rate for each day late', () => {
    expect(calculateFine(dueDate, new Date('2026-03-13T12:00:00Z'), 0.5)).toBe(1.5);
  });

  it('counts part of a day as a full day', () => {
    expect(calculateFine(dueDate, new Date('2026-03-10T12:01:00Z'), 0.5)).toBe(0.5);
  });

  it('rounds the fine to two decimal places', () => {
    // 3 * 0.1 is 0.30000000000000004 in JavaScript.
    expect(calculateFine(dueDate, new Date('2026-03-13T12:00:00Z'), 0.1)).toBe(0.3);
  });
});
