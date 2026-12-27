import { useState } from "react";
import { barbers, byId, lookName, priceFor, type Booking } from "@/lib/shop";
import { saveBooking } from "@/lib/store";
import { toClock, toDateKey, type Slot } from "@/lib/times";
import { shortDate } from "@/lib/words";
import { SlotFields, timesFor } from "./SlotFields";

type Props = {
  booking: Booking;
  saved: Booking[];
  now: Date;
  onMoved: (text: string) => void;
  onCancel: () => void;
};

export function Details({ booking, saved, now, onMoved, onCancel }: Props) {
  const [isMoving, setIsMoving] = useState(false);
  const [change, setChange] = useState<Partial<Slot>>({});
  const [isTaken, setIsTaken] = useState(false);

  const wanted = { ...booking, ...change };
  const times = timesFor(wanted, saved, now);
  const target = { ...wanted, start: times.includes(wanted.start) ? wanted.start : (times[0] ?? wanted.start) };
  const isSame = target.barber === booking.barber && target.date === booking.date && target.start === booking.start;

  async function move() {
    const isMoved = await saveBooking(target);
    setIsTaken(!isMoved);
    if (!isMoved) return;
    setIsMoving(false);
    setChange({});
    onMoved(`${booking.name} is now on ${shortDate(target.date)} at ${toClock(target.start)}.`);
  }

  if (isMoving) {
    return (
      <div className="details">
        <label className="field">
          Day
          <input
            type="date"
            required
            min={toDateKey(now)}
            value={target.date}
            onChange={(event) => event.target.value && setChange({ ...change, date: event.target.value })}
          />
        </label>
        <SlotFields slot={target} times={times} onChange={(next) => setChange({ ...change, ...next })} />
        <p role="alert">{isTaken && "This time has just been taken. Please pick another one."}</p>
        <div className="buttons">
          <button type="button" className="main-button" disabled={isSame || times.length === 0} onClick={move}>
            Move to {toClock(target.start)}
          </button>
          <button type="button" className="second-button" onClick={() => setIsMoving(false)}>
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="details">
      <dl>
        <dt>Time</dt>
        <dd>
          {toClock(booking.start)} to {toClock(booking.start + booking.minutes)}
        </dd>
        <dt>Look</dt>
        <dd>{lookName(booking.cut, booking.beard)}</dd>
        <dt>Barber</dt>
        <dd>{byId(barbers, booking.barber).name}</dd>
        <dt>Phone</dt>
        <dd>{booking.phone || "Not given"}</dd>
        <dt>Price</dt>
        <dd className="price">€{priceFor(booking.cut, booking.beard)}</dd>
      </dl>
      <div className="buttons">
        <button type="button" className="main-button" onClick={() => setIsMoving(true)}>
          Move
        </button>
        <button type="button" className="second-button" onClick={onCancel}>
          Cancel booking
        </button>
      </div>
    </div>
  );
}
