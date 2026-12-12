export function formatDate(value) {
  return new Date(value).toLocaleDateString([], { dateStyle: 'medium' });
}

/** For example: Tue, Dec 15, 2026, 2:00 PM to 3:30 PM */
export function formatTimeRange(start, end) {
  const startText = new Date(start).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const endText = new Date(end).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `${startText} to ${endText}`;
}
