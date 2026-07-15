// Local-calendar date formatting. Avoids Date#toISOString(), which converts to UTC
// and silently shifts dates backward in timezones ahead of UTC (e.g. CEST).
export function toLocalDateString(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
