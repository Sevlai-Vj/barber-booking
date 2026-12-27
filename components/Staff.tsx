"use client";

import Link from "next/link";
import { useState } from "react";
import { bookingsOn, isShopOpen, priceFor, type Booking } from "@/lib/shop";
import { resetBookings, setSignedIn, useBookings, useNow, useSignedIn } from "@/lib/store";
import { addDays, minuteOfDay, toDateKey } from "@/lib/times";
import { mediumDate, shortDate } from "@/lib/words";
import { CustomerBust } from "./Bust";
import { DayPlan } from "./DayPlan";
import { Details } from "./Details";
import { Notice, useNotice } from "./Notice";
import { Sheet } from "./Sheet";
import { SignIn } from "./SignIn";
import { WalkIn } from "./WalkIn";

export function Staff() {
  const signedIn = useSignedIn();
  const now = useNow();
  if (signedIn === null || !now) return <main className="street" />;
  return signedIn ? <Day now={now} /> : <SignIn />;
}

function Day({ now }: { now: Date }) {
  const saved = useBookings();
  const today = toDateKey(now);
  const [date, setDate] = useState(() => nextOpenDay(today));
  const [chosenId, setChosenId] = useState("");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [walkIn, setWalkIn] = useState<{ barber?: string; start?: number } | null>(null);
  const { message, setMessage, cancelBooking } = useNotice();

  const isOpen = isShopOpen(date);
  const bookings = bookingsOn(date, saved);
  const takings = bookings.reduce((sum, booking) => sum + priceFor(booking.cut, booking.beard), 0);
  const chosen = bookings.find(({ id }) => id === chosenId) ?? nextCustomer(bookings, date, now);

  function choose(id: string) {
    setChosenId(id);
    setIsSheetOpen(window.matchMedia("(max-width: 899px)").matches);
  }

  function reset() {
    const undo = resetBookings();
    setMessage({ text: "The demo is back to its first bookings.", undo });
  }

  const details = chosen && (
    <Details
      key={chosen.id}
      booking={chosen}
      saved={saved}
      now={now}
      onMoved={(text) => {
        setIsSheetOpen(false);
        setMessage({ text });
      }}
      onCancel={() => {
        setIsSheetOpen(false);
        cancelBooking(chosen, `The booking of ${chosen.name} is cancelled.`);
      }}
    />
  );

  return (
    <main className="staff">
      <header className="shop-bar">
        <p className="brand">Mind the Ears</p>
        <div className="day-switch">
          <button type="button" aria-label="Day before" onClick={() => setDate(addDays(date, -1))}>
            <Arrow />
          </button>
          <h1 aria-live="polite">{mediumDate(date)}</h1>
          <button type="button" aria-label="Day after" onClick={() => setDate(addDays(date, 1))}>
            <Arrow />
          </button>
          {date !== today && (
            <button type="button" className="quiet-button" onClick={() => setDate(today)}>
              Today
            </button>
          )}
        </div>
        {isOpen && (
          <dl>
            <div>
              <dt>{bookings.length === 1 ? "booking" : "bookings"}</dt>
              <dd>{bookings.length}</dd>
            </div>
            <div>
              <dt>takings</dt>
              <dd>€{takings}</dd>
            </div>
          </dl>
        )}
        {isOpen && date >= today && (
          <button type="button" className="main-button" onClick={() => setWalkIn({})}>
            Add a walk-in
          </button>
        )}
        <nav>
          <Link href="/" className="quiet-button">
            Customer page
          </Link>
          <button type="button" className="quiet-button" onClick={reset}>
            Reset demo
          </button>
          <button type="button" className="quiet-button leave" onClick={() => setSignedIn(false)}>
            Sign out
          </button>
        </nav>
      </header>

      {isOpen ? (
        <>
          <DayPlan
            date={date}
            bookings={bookings}
            now={now}
            chosenId={chosen?.id}
            onChoose={choose}
            onFree={(barber, start) => setWalkIn({ barber, start })}
          />
          <aside className="chair" aria-label="Chosen customer">
            {chosen ? (
              <>
                <CustomerBust cut={chosen.cut} beard={chosen.beard} person={chosen.hair} />
                <div>
                  <h2>{chosen.name}</h2>
                  {details}
                </div>
              </>
            ) : (
              <>
                <CustomerBust cut="curls" beard="full" />
                <div>
                  <h2>Nobody yet</h2>
                  <p>No bookings on this day so far. The first customer will show up here.</p>
                </div>
              </>
            )}
          </aside>
        </>
      ) : (
        <section className="chair closed">
          <CustomerBust cut="curls" beard="full" />
          <div>
            <h2>We are closed</h2>
            <p>The scissors are resting, and so is everybody who holds them.</p>
            <button type="button" className="main-button" onClick={() => setDate(nextOpenDay(date))}>
              Go to {shortDate(nextOpenDay(date))}
            </button>
          </div>
        </section>
      )}

      {isSheetOpen && chosen && (
        <Sheet
          title={chosen.name}
          picture={<CustomerBust cut={chosen.cut} beard={chosen.beard} person={chosen.hair} />}
          className="chair from-below"
          onClose={() => setIsSheetOpen(false)}
        >
          {details}
          <form method="dialog">
            <button className="quiet-button">Close</button>
          </form>
        </Sheet>
      )}
      {walkIn && (
        <WalkIn
          date={date}
          wish={walkIn}
          saved={saved}
          now={now}
          onAdded={(booking) => {
            setWalkIn(null);
            setChosenId(booking.id);
          }}
          onClose={() => setWalkIn(null)}
        />
      )}
      <Notice message={message} onHide={() => setMessage(null)} />
    </main>
  );
}

function nextOpenDay(date: string) {
  while (!isShopOpen(date)) date = addDays(date, 1);
  return date;
}

function nextCustomer(bookings: Booking[], date: string, now: Date) {
  if (date !== toDateKey(now)) return bookings[0];
  const isAhead = ({ start, minutes }: Booking) => start + minutes > minuteOfDay(now);
  return bookings.find(isAhead) ?? bookings[bookings.length - 1];
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 4 L7 12 L15 20" />
    </svg>
  );
}
