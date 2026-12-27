import { useMemo, useSyncExternalStore } from "react";
import { readBookings, withBooking, type Booking } from "./shop";

const bookingsKey = "mind-the-ears";
const staffKey = "mind-the-ears-staff";
const memory = new Map<string, string>();

function read(key: string) {
  try {
    return memory.get(key) ?? localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function write(key: string, text: string) {
  try {
    localStorage.setItem(key, text);
    memory.delete(key);
  } catch {
    memory.set(key, text);
  }
  window.dispatchEvent(new Event("storage"));
}

function subscribeToStorage(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

export function useBookings() {
  const text = useSyncExternalStore(subscribeToStorage, () => read(bookingsKey), () => "");
  return useMemo(() => readBookings(text), [text]);
}

export async function saveBooking(booking: Booking) {
  const save = () => {
    const bookings = withBooking(readBookings(read(bookingsKey)), booking);
    if (bookings) write(bookingsKey, JSON.stringify(bookings));
    return bookings !== null;
  };
  return navigator.locks ? navigator.locks.request(bookingsKey, save) : save();
}

export function resetBookings() {
  const before = read(bookingsKey);
  write(bookingsKey, "");
  return () => write(bookingsKey, before);
}

export function useSignedIn() {
  return useSyncExternalStore(subscribeToStorage, () => read(staffKey) === "yes", () => null);
}

export function setSignedIn(signedIn: boolean) {
  write(staffKey, signedIn ? "yes" : "");
}

function subscribeToClock(update: () => void) {
  const timer = setInterval(update, 15000);
  return () => clearInterval(timer);
}

export function useNow() {
  const minute = useSyncExternalStore(subscribeToClock, () => Math.floor(Date.now() / 60000), () => null);
  return useMemo(() => (minute === null ? null : new Date(minute * 60000)), [minute]);
}
