import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

/** A wall-clock time in the workspace's time zone, as date and time inputs hold it. */
export interface Slot {
  /** yyyy-MM-dd */
  date: string;
  /** HH:mm */
  time: string;
}

export function toSlot(instant: string | Date, timeZone: string): Slot {
  return {
    date: formatInTimeZone(instant, timeZone, "yyyy-MM-dd"),
    time: formatInTimeZone(instant, timeZone, "HH:mm"),
  };
}

/** UTC, ISO 8601. Null while the inputs are empty or incomplete. */
export function fromSlot({ date, time }: Slot, timeZone: string): string | null {
  if (!date || !time) return null;
  const instant = fromZonedTime(`${date}T${time}`, timeZone);
  return Number.isNaN(instant.getTime()) ? null : instant.toISOString();
}

export function formatInstant(instant: string, timeZone: string): string {
  return formatInTimeZone(instant, timeZone, "EEE d MMM, h:mm a");
}

const HOUR = 60 * 60 * 1000;

/**
 * A sensible time on the given day: 10 in the morning, or the next full hour
 * when that has passed. Null when the day is over.
 */
export function suggestInstant(
  date: string,
  timeZone: string,
  now = Date.now(),
): string | null {
  const morning = fromSlot({ date, time: "10:00" }, timeZone);
  if (morning && Date.parse(morning) > now) return morning;
  const next = new Date(Math.ceil((now + 1) / HOUR) * HOUR);
  return toSlot(next, timeZone).date === date ? next.toISOString() : null;
}
