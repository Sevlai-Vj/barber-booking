import data from "../data/shop.json" with { type: "json" };
import { overlaps, pauseOf, workHours, type Barber, type Slot } from "./times.ts";

type Service = { id: string; name: string; minutes: number; price: number };
type Person = Barber & { cut: string; beard: string };
export type Booking = Slot & {
  cut: string;
  beard: string;
  name: string;
  phone: string;
  hair?: string;
  mine?: boolean;
  cancelled?: boolean;
};

export const barbers: Person[] = data.barbers.map((barber) => ({ ...barber, closedDates: data.closedDates }));
export const cuts: Service[] = data.cuts;
export const beards: Service[] = data.beards;

const hairColours = ["ginger", "dark", "blond", "black", "brown", "grey"];

export function byId<Item extends { id: string }>(items: Item[], id: string) {
  return items.find((item) => item.id === id) ?? items[0];
}

export function minutesFor(cut: string, beard: string) {
  return byId(cuts, cut).minutes + byId(beards, beard).minutes;
}

export function priceFor(cut: string, beard: string) {
  return byId(cuts, cut).price + byId(beards, beard).price;
}

export function lookName(cut: string, beard: string) {
  const cutName = byId(cuts, cut).name;
  return beard === "none" ? cutName : `${cutName} and ${byId(beards, beard).name.toLowerCase()}`;
}

export function isShopOpen(date: string) {
  return barbers.some((barber) => workHours(barber, date));
}

export function exampleBookings(date: string): Booking[] {
  const dayNumber = Date.parse(date) / 86400000;
  return barbers.flatMap((barber, column) => {
    const hours = workHours(barber, date);
    if (!hours) return [];

    const pause = pauseOf(barber);
    const bookings: Booking[] = [];
    let next = hours.opens;
    for (let count = 0; count < 12; count++) {
      const person = (dayNumber * 11 + column * 12 + count) % data.customers.length;
      const customer = data.customers[person];
      const minutes = minutesFor(customer.cut, customer.beard);
      let start = next + data.gaps[(dayNumber * 3 + column * 5 + count) % data.gaps.length];
      if (start < pause.end && start + minutes > pause.start) start = pause.end;
      if (start + minutes > hours.closes) break;
      const phone = `+44 7700 900${100 + person}`;
      const hair = hairColours[person % hairColours.length];
      const id = `${date}-${barber.id}-${count}`;
      bookings.push({ id, barber: barber.id, date, start, minutes, ...customer, phone, hair });
      next = start + minutes;
    }
    return bookings;
  });
}

export function bookingsOn(date: string, saved: Booking[]) {
  const savedIds = new Set(saved.map((booking) => booking.id));
  const untouched = exampleBookings(date).filter((booking) => !savedIds.has(booking.id));
  const changed = saved.filter((booking) => booking.date === date && !booking.cancelled);
  return [...untouched, ...changed].sort((a, b) => a.start - b.start);
}

export function withBooking(saved: Booking[], booking: Booking) {
  const isTaken = bookingsOn(booking.date, saved).some((other) => overlaps(booking, other));
  if (isTaken && !booking.cancelled) return null;
  return [...saved.filter((other) => other.id !== booking.id), booking];
}

export function readBookings(text: string): Booking[] {
  try {
    const list: unknown = JSON.parse(text);
    return Array.isArray(list) ? list.filter(isBooking) : [];
  } catch {
    return [];
  }
}

function isBooking(value: unknown): value is Booking {
  if (typeof value !== "object" || value === null) return false;
  const booking = value as Record<string, unknown>;
  return (
    typeof booking.id === "string" &&
    typeof booking.name === "string" &&
    typeof booking.phone === "string" &&
    typeof booking.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(booking.date) &&
    !Number.isNaN(Date.parse(booking.date)) &&
    Number.isInteger(booking.start) &&
    Number(booking.start) >= 0 &&
    Number(booking.start) < 1440 &&
    barbers.some((barber) => barber.id === booking.barber) &&
    cuts.some((cut) => cut.id === booking.cut) &&
    beards.some((beard) => beard.id === booking.beard) &&
    booking.minutes === minutesFor(String(booking.cut), String(booking.beard))
  );
}
