import assert from "node:assert/strict";
import { calendarFile } from "./calendar.ts";
import { barbers, bookingsOn, exampleBookings, isShopOpen, readBookings, withBooking, type Booking } from "./shop.ts";
import { addDays, freeTimes, overlaps, pauseOf, toClock, workdays, workHours, type Barber } from "./times.ts";

process.env.TZ = "Europe/Berlin";

const barber: Barber = {
  id: "ines",
  name: "Ines",
  hours: { "2": ["09:00", "13:00"], "3": ["09:00", "13:00"], "6": ["09:00", "13:00"] },
  break: ["11:00", "11:30"],
  closedDates: ["12-30"],
};
const tuesday = "2026-12-29";
const sunday = new Date(2026, 11, 27, 10, 0);
const clocks = (...args: Parameters<typeof freeTimes>) => freeTimes(...args).map(toClock);

assert.deepEqual(clocks(barber, tuesday, 60, [], sunday), ["09:00", "10:00", "11:30"]);
assert.deepEqual(clocks(barber, tuesday, 45, [], sunday), ["09:00", "09:45", "11:30", "12:15"]);
assert.deepEqual(clocks(barber, tuesday, 90, [], sunday, 15), ["09:00", "09:15", "09:30", "11:30"]);

const taken = [{ id: "a", barber: "ines", date: tuesday, start: 9 * 60 + 30, minutes: 45 }];
assert.deepEqual(clocks(barber, tuesday, 30, taken, sunday), ["09:00", "10:15", "11:30", "12:00", "12:30"]);
assert.deepEqual(clocks({ ...barber, id: "otto" }, tuesday, 60, taken, sunday), ["09:00", "10:00", "11:30"]);

assert.deepEqual(clocks(barber, tuesday, 60, [], new Date(2026, 11, 29, 9, 50)), ["10:00", "11:30"]);
assert.deepEqual(clocks(barber, tuesday, 60, [], new Date(2026, 11, 31, 8, 0)), []);
assert.deepEqual(clocks(barber, "2026-12-28", 30, [], sunday), []);
assert.deepEqual(clocks(barber, "2026-12-30", 30, [], sunday), []);
assert.deepEqual(clocks(barber, tuesday, 300, [], sunday), []);

assert.deepEqual(workdays(barber, sunday, 3), ["2026-12-29", "2027-01-02", "2027-01-05"]);
assert.deepEqual(workdays(barber, new Date(2026, 11, 29, 13, 0), 1), ["2027-01-02"]);

const beforeSummerTime = new Date(2027, 2, 27, 23, 30);
assert.deepEqual(workdays(barber, beforeSummerTime, 2), ["2027-03-30", "2027-03-31"]);
assert.deepEqual(clocks(barber, "2027-03-30", 60, [], beforeSummerTime), ["09:00", "10:00", "11:30"]);
assert.equal(addDays("2027-03-28", 1), "2027-03-29");
assert.equal(addDays("2026-10-25", 1), "2026-10-26");

for (let day = 0; day < 400; day++) {
  const date = addDays("2026-10-01", day);
  const bookings = exampleBookings(date);
  assert.equal(bookings.length > 0, isShopOpen(date), date);
  assert.ok(!bookings.some((a) => bookings.some((b) => overlaps(a, b))), date);
  for (const booking of bookings) {
    const owner = barbers.find(({ id }) => id === booking.barber)!;
    const hours = workHours(owner, date)!;
    const pause = pauseOf(owner);
    assert.ok(booking.start >= hours.opens && booking.start + booking.minutes <= hours.closes, date);
    assert.ok(booking.start >= pause.end || booking.start + booking.minutes <= pause.start, date);
  }
}

const start = freeTimes(barbers[0], tuesday, 30, bookingsOn(tuesday, []), sunday)[0];
const mine: Booking = {
  id: "mine",
  barber: "ines",
  date: tuesday,
  start,
  minutes: 30,
  cut: "buzz",
  beard: "none",
  name: "Ada",
  phone: "123456",
};
const saved = withBooking([], mine)!;
assert.ok(bookingsOn(tuesday, saved).some(({ id }) => id === "mine"));
assert.equal(withBooking(saved, { ...mine, id: "other", start: start + 15 }), null);
assert.equal(withBooking(saved, { ...mine, start })!.length, 1);
const cancelled = withBooking(saved, { ...mine, cancelled: true })!;
const replaced = withBooking(cancelled, { ...mine, id: "other" })!;
assert.equal(withBooking(replaced, mine), null);

const example = exampleBookings(tuesday)[0];
const without = withBooking([], { ...example, cancelled: true })!;
assert.equal(bookingsOn(tuesday, without).length, exampleBookings(tuesday).length - 1);

assert.deepEqual(readBookings("{broken"), []);
assert.deepEqual(readBookings("null"), []);
assert.deepEqual(readBookings(JSON.stringify([null, 3, { id: "x" }, { ...mine, start: "9" }, mine])), [mine]);

const file = calendarFile({ ...mine, date: "2027-03-28", start: 9 * 60 }, sunday);
assert.ok(file.includes("DTSTART:20270328T090000\r\n") && file.includes("DTEND:20270328T093000\r\n"));

console.log("Free times, overlaps, examples and calendar file are correct.");
