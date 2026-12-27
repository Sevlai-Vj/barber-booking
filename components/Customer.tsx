"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { barbers, beards, bookingsOn, byId, cuts, type Booking } from "@/lib/shop";
import { saveBooking, useBookings, useNow } from "@/lib/store";
import { freeTimes, minuteOfDay, toClock, toDate, toDateKey, workdays } from "@/lib/times";
import { shortDate, weekdayOf } from "@/lib/words";
import { Choice } from "./Choice";
import { Confirm } from "./Confirm";
import { Head } from "./Head";
import { MiniHead } from "./MiniHead";
import { MyBookings } from "./MyBookings";
import { Notice, useNotice } from "./Notice";

export function Customer() {
  const [cutId, setCutId] = useState("quiff");
  const [beardId, setBeardId] = useState("tache");
  const [barberId, setBarberId] = useState(barbers[0].id);
  const [pickedDate, setPickedDate] = useState("");
  const [pickedTime, setPickedTime] = useState<number | null>(null);
  const [draft, setDraft] = useState<Booking | null>(null);
  const [showing, setShowing] = useState<"" | "new" | "all">("");
  const { message, setMessage, cancelBooking } = useNotice();
  const now = useNow();
  const saved = useBookings();

  const cut = byId(cuts, cutId);
  const beard = byId(beards, beardId);
  const barber = byId(barbers, barberId);
  const minutes = cut.minutes + beard.minutes;
  const price = cut.price + beard.price;

  const days = useMemo(() => {
    if (!now) return [];
    return workdays(barber, now, 6).map((date) => ({
      date,
      times: freeTimes(barber, date, minutes, bookingsOn(date, saved), now),
    }));
  }, [barber, minutes, now, saved]);
  const openDays = days.filter((day) => day.times.length > 0);
  const day = openDays.find(({ date }) => date === pickedDate) ?? openDays[0];
  const wanted = pickedTime ?? 0;
  const time = day?.times.reduce((best, next) => (Math.abs(next - wanted) < Math.abs(best - wanted) ? next : best));

  const mine = now
    ? saved
        .filter((booking) => booking.mine && !booking.cancelled && !isOver(booking, now))
        .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
    : [];

  let change = "";
  if (now && !day) {
    change = `${barber.name} has no ${minutes} minutes free in the next days. Please try another barber.`;
  } else if (day && pickedDate && pickedDate !== day.date) {
    change = `${shortDate(pickedDate)} has no ${minutes} minutes free, so we picked ${shortDate(day.date)}.`;
  } else if (time !== undefined && pickedTime !== null && pickedTime !== time) {
    change = `${toClock(pickedTime)} is not free for ${minutes} minutes, so we picked ${toClock(time)}.`;
  }

  function openConfirm() {
    if (!day || time === undefined) return;
    setDraft({
      id: crypto.randomUUID(),
      barber: barber.id,
      date: day.date,
      start: time,
      minutes,
      cut: cut.id,
      beard: beard.id,
      name: "",
      phone: "",
      mine: true,
    });
  }

  async function book(name: string, phone: string) {
    if (!draft || isOver({ ...draft, minutes: 0 }, new Date())) return false;
    const isSaved = await saveBooking({ ...draft, name, phone });
    if (isSaved) {
      setDraft(null);
      setPickedTime(null);
      setShowing("new");
    }
    return isSaved;
  }

  return (
    <main>
      <div className="stage">
        <h1>
          <span>Mind the</span> <span>Ears</span>
        </h1>
        <Head cut={cut.id} beard={beard.id} happy={showing === "new"} />
      </div>

      <fieldset className="looks cuts">
        <legend className="sr-only">Cut</legend>
        {cuts.map((item) => (
          <Choice key={item.id} group="cut" className="look" checked={item === cut} onPick={() => setCutId(item.id)}>
            <MiniHead cut={item.id} />
            <span>{item.name}</span>
          </Choice>
        ))}
      </fieldset>

      <fieldset className="looks beards">
        <legend className="sr-only">Beard</legend>
        {beards.map((item) => (
          <Choice key={item.id} group="beard" className="look" checked={item === beard} onPick={() => setBeardId(item.id)}>
            <MiniHead beard={item.id} />
            <span>{item.name}</span>
          </Choice>
        ))}
      </fieldset>

      <fieldset className="barbers">
        <legend>Your barber</legend>
        {barbers.map((item) => (
          <Choice
            key={item.id}
            group="barber"
            className="look"
            checked={item === barber}
            onPick={() => setBarberId(item.id)}
          >
            <MiniHead cut={item.cut} beard={item.beard} person={item.id} eyes />
            <span>{item.name}</span>
          </Choice>
        ))}
      </fieldset>

      <div className="when">
        <fieldset className="days">
          <legend>Day</legend>
          {days.map(({ date, times }) => (
            <Choice
              key={date}
              group="day"
              className="chip"
              checked={date === day?.date}
              disabled={times.length === 0}
              onPick={() => setPickedDate(date)}
            >
              <span>{weekdayOf(date)}</span>
              <strong>{times.length ? toDate(date).getDate() : "full"}</strong>
            </Choice>
          ))}
        </fieldset>
        <fieldset className="times">
          <legend>Free for {minutes} minutes</legend>
          {day?.times.map((start) => (
            <Choice key={start} group="time" className="chip" checked={start === time} onPick={() => setPickedTime(start)}>
              {toClock(start)}
            </Choice>
          ))}
          <p role="status">{change}</p>
        </fieldset>
      </div>

      <div className="total">
        <p aria-live="polite">
          <strong>€{price}</strong> <span>{minutes} minutes</span>
        </p>
        <button type="button" className="main-button" disabled={!day} onClick={openConfirm}>
          {day && time !== undefined ? `Book ${shortDate(day.date)}, ${toClock(time)}` : "Book"}
        </button>
      </div>

      {mine.length > 0 && (
        <button type="button" className="second-button reminder" onClick={() => setShowing("all")}>
          Your booking: {shortDate(mine[0].date)}, {toClock(mine[0].start)}
        </button>
      )}

      <div className="note">
        <p>A demo. Bookings stay in this browser.</p>
        <Link href="/shop">See the shop’s side</Link>
      </div>

      {draft && <Confirm draft={draft} onBook={book} onClose={() => setDraft(null)} />}
      {showing && mine.length > 0 && (
        <MyBookings
          title={showing === "new" ? "See you then!" : mine.length > 1 ? "Your bookings" : "Your booking"}
          bookings={mine}
          onCancel={(booking) => {
            setShowing("");
            cancelBooking(booking, "Your booking is cancelled.");
          }}
          onClose={() => setShowing("")}
        />
      )}
      <Notice message={message} onHide={() => setMessage(null)} />
    </main>
  );
}

function isOver({ date, start, minutes }: Booking, now: Date) {
  const today = toDateKey(now);
  return date < today || (date === today && start + minutes <= minuteOfDay(now));
}
