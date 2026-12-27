export type Barber = {
  id: string;
  name: string;
  hours: Record<string, string[] | undefined>;
  break: string[];
  closedDates: string[];
};

export type Slot = { id: string; barber: string; date: string; start: number; minutes: number };

function toMinutes(clock: string) {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

export function toClock(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function toDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(dateKey: string, count: number) {
  const date = toDate(dateKey);
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + count));
}

export function minuteOfDay(now: Date) {
  return now.getHours() * 60 + now.getMinutes();
}

export function workHours(barber: Barber, date: string) {
  const hours = barber.hours[toDate(date).getDay()];
  if (!hours || barber.closedDates.includes(date.slice(5))) return null;
  return { opens: toMinutes(hours[0]), closes: toMinutes(hours[1]) };
}

export function pauseOf(barber: Barber) {
  return { start: toMinutes(barber.break[0]), end: toMinutes(barber.break[1]) };
}

export function workdays(barber: Barber, now: Date, count: number) {
  const today = toDateKey(now);
  const days: string[] = [];
  for (let offset = 0; days.length < count && offset < 60; offset++) {
    const date = addDays(today, offset);
    const hours = workHours(barber, date);
    const isOver = date === today && hours && hours.closes <= minuteOfDay(now);
    if (hours && !isOver) days.push(date);
  }
  return days;
}

export function overlaps(a: Slot, b: Slot) {
  return (
    a.id !== b.id &&
    a.barber === b.barber &&
    a.date === b.date &&
    a.start < b.start + b.minutes &&
    b.start < a.start + a.minutes
  );
}

export function freeGaps(barber: Barber, date: string, bookings: Slot[], now: Date) {
  const hours = workHours(barber, date);
  const today = toDateKey(now);
  if (!hours || date < today) return [];

  const taken = bookings
    .filter((booking) => booking.barber === barber.id && booking.date === date)
    .map((booking) => ({ start: booking.start, end: booking.start + booking.minutes }));
  const evening = { start: hours.closes, end: hours.closes };
  const blocks = [...taken, pauseOf(barber), evening].sort((a, b) => a.start - b.start);

  const nextQuarter = Math.ceil((minuteOfDay(now) + 1) / 15) * 15;
  const gaps: { start: number; end: number }[] = [];
  let next = date === today ? Math.max(hours.opens, nextQuarter) : hours.opens;
  for (const block of blocks) {
    if (next < block.start) gaps.push({ start: next, end: block.start });
    next = Math.max(next, block.end);
  }
  return gaps;
}

export function freeTimes(barber: Barber, date: string, minutes: number, bookings: Slot[], now: Date, step = minutes) {
  const times: number[] = [];
  for (const gap of freeGaps(barber, date, bookings, now)) {
    for (let start = gap.start; start + minutes <= gap.end; start += step) times.push(start);
  }
  return times;
}
