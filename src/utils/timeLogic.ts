//----------------------------------------------------------
// A pure formatting helper for getting the current time
export const formatCurrentTime = (now: Date) => {
  return {
    currentHours: now.getHours().toString().padStart(2, "0"),
    currentMinutes: now.getMinutes().toString().padStart(2, "0"),
    currentSeconds: now.getSeconds().toString(),
  };
};
//----------------------------------------------------------



// ---------------------------------------------------------
// A pure routing helper for calculating progress percentage
export const determineProgress = (
  now: Date,
  isQuickTaskActive: boolean,
  quickTaskStart: Date | null,
  quickTaskEnd: Date | null,
  dayStart: number,
  dayEnd: number,
): number => {
  if (isQuickTaskActive && quickTaskStart && quickTaskEnd) {
    return calculateQuickTaskProgress(quickTaskStart, now, quickTaskEnd);
  }
  return calculateDayProgress(dayStart, now, dayEnd);
};

// Calculate progress for the Quick Task.
//
// Deliberately returns the RAW fractional percent — NO Math.round.
// The daemon ticks once per second and the ring re-renders on each
// tick, so fractional values advance the ring smoothly every second.
// Rounding to integers made the visuals jagged: the ring stalled on
// one integer, then jumped — noticeable on short tasks and settings
// previews (a second is a meaningful slice of a 10-minute task).
//
// The original worry — that a long float would cause an expensive
// re-render every second — doesn't hold: the clock (Time.tsx) already
// re-renders once per second anyway, re-rendering a two-element SVG
// circle is trivially cheap, and Zustand's selector equality skips
// re-renders whenever the value is unchanged.
export const calculateQuickTaskProgress = (
  start: Date,
  now: Date,
  end: Date,
): number => {
  const diff = end.getTime() - start.getTime();
  const elapsed = now.getTime() - start.getTime();

  if (diff <= 0) {
    return 0;
  }

  return (elapsed / diff) * 100;
};

// Calculate progress for the day.
//
// Like calculateQuickTaskProgress, returns the raw fractional percent
// (no Math.round) so the ring never stalls-and-jumps. For a full day
// the per-second delta is tiny either way; the precision matters for
// the same reason as above — smoothness is worth more than a rounded,
// tidier-looking number in the store.
export const calculateDayProgress = (
  dayStart: number,
  now: Date,
  dayEnd: number,
): number => {
  const minutesInDay = 1440;
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  let minutesDuration: number;

  if (dayEnd > dayStart) {
    // Case 1: Normal case (e.g. 09:00 to 17:00). Duration is simply End - Start.
    minutesDuration = dayEnd - dayStart;
  } else if (dayEnd < dayStart) {
    // Case 2: Wrap-around case (e.g. 23:00 to 01:00). Duration crosses midnight.
    // Duration is (minutes left in the first day) + (minutes passed in the next day).
    minutesDuration = minutesInDay - dayStart + dayEnd;
  } else {
    // Case 3: Start time equals End time (e.g., 03:00 to 03:00).
    // We treat this as a full 24-hour cycle for progress calculation.
    minutesDuration = minutesInDay;
  }

  if (minutesDuration <= 0) {
    // Fallback
    const elapsed = minutesNow - dayStart;
    return (elapsed / minutesInDay) * 100;
  }

  // Calculate the elapsed time from the start of the window up to 'now'.
  const elapsedFromStart = minutesNow - dayStart;

  // Calculate progress as a percentage of the duration.
  return (elapsedFromStart / minutesDuration) * 100;
};
//----------------------------------------------------------



//----------------------------------------------------------
// Get the current date string (26 MAY WED)
export function getDateString(now: Date) {
  const options: Intl.DateTimeFormatOptions = {
    day: "numeric", // ex 13
    month: "short", // ex May
    weekday: "short", // ex Wed
  };
  return now.toLocaleDateString("en-US", options).toUpperCase();
}
//----------------------------------------------------------



//----------------------------------------------------------
// Offset the date with provided hours and minutes
export function calculateEndTime(now: Date, hours: number, minutes: number) {
  const offsetMs = hours * 60 * 60 * 1000 + minutes * 60 * 1000;
  const endTime = new Date(now.getTime() + offsetMs);
  return endTime;
}
//----------------------------------------------------------



//----------------------------------------------------------
// A beeper interval of 0:00 is treated as "no repeating beeps".
// It only ever produces the one-shot confirmation beep when the
// beeper is turned ON — never a repeating schedule (which would
// beep every second).
export function isValidBeeperInterval(hours: number, minutes: number): boolean {
  return hours > 0 || minutes > 0;
}
//----------------------------------------------------------
