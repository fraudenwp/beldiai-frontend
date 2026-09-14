// Timestamps from the backend are UTC instants ("...Z"). They are always
// shown on the municipality's clock rather than in whatever zone the viewer's
// device or the rendering server happens to run in: a server-rendered page
// then matches the hydrated one, and everyone reads the same time for the
// same event.
const TIME_ZONE = "Europe/Istanbul";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "short",
  timeZone: TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: TIME_ZONE,
});

const longDateTimeFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});

/** "14.09.2026" */
export function formatDate(timestamp: string): string {
  return dateFormatter.format(new Date(timestamp));
}

/** "14.09.2026 12:28:06" */
export function formatDateTime(timestamp: string): string {
  return dateTimeFormatter.format(new Date(timestamp));
}

/** "14 Eylül 2026 12:28" */
export function formatDateTimeLong(timestamp: string): string {
  return longDateTimeFormatter.format(new Date(timestamp));
}
