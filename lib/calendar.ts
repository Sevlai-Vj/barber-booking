import { barbers, byId, lookName, type Booking } from "./shop.ts";
import { toClock } from "./times.ts";

function stamp(date: string, minutes: number) {
  return `${date.replaceAll("-", "")}T${toClock(minutes).replace(":", "")}00`;
}

export function calendarFile(booking: Booking, now: Date) {
  const barber = byId(barbers, booking.barber).name;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mind the Ears//Demo//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@mind-the-ears.example`,
    `DTSTAMP:${now.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`,
    `DTSTART:${stamp(booking.date, booking.start)}`,
    `DTEND:${stamp(booking.date, booking.start + booking.minutes)}`,
    `SUMMARY:${lookName(booking.cut, booking.beard)} with ${barber}`,
    "LOCATION:Mind the Ears (demo)",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
