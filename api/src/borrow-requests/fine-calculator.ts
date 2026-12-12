const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Returns the fine for a borrowed book. Each day late, including a part of a
 * day, costs `ratePerDay`. A book returned on time costs nothing.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const msLate = returnDate.getTime() - dueDate.getTime();
  if (msLate <= 0) {
    return 0;
  }
  const daysLate = Math.ceil(msLate / MS_PER_DAY);
  return Math.round(daysLate * ratePerDay * 100) / 100;
}
