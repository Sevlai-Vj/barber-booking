import { useState, type SubmitEvent } from "react";
import { barbers, beards, cuts, minutesFor, priceFor, type Booking } from "@/lib/shop";
import { saveBooking } from "@/lib/store";
import { toClock, workHours, type Slot } from "@/lib/times";
import { longDate } from "@/lib/words";
import { CustomerBust } from "./Bust";
import { PersonFields } from "./PersonFields";
import { Sheet } from "./Sheet";
import { SlotFields, timesFor } from "./SlotFields";

type Props = {
  date: string;
  wish: { barber?: string; start?: number };
  saved: Booking[];
  now: Date;
  onAdded: (booking: Booking) => void;
  onClose: () => void;
};

export function WalkIn({ date, wish, saved, now, onAdded, onClose }: Props) {
  const [cut, setCut] = useState("buzz");
  const [beard, setBeard] = useState("none");
  const [isTaken, setIsTaken] = useState(false);
  const [picked, setPicked] = useState<Slot>(() => {
    const id = crypto.randomUUID();
    if (wish.barber) return { id, barber: wish.barber, date, start: wish.start ?? 0, minutes: 30 };
    const slots = barbers
      .filter((barber) => workHours(barber, date))
      .map((barber) => ({ id, barber: barber.id, date, start: 0, minutes: 30 }));
    const firstFree = (slot: Slot) => timesFor(slot, saved, now)[0] ?? Infinity;
    return slots.reduce((best, slot) => (firstFree(slot) < firstFree(best) ? slot : best));
  });

  const wanted = { ...picked, minutes: minutesFor(cut, beard) };
  const times = timesFor(wanted, saved, now);
  const slot = { ...wanted, start: times.includes(wanted.start) ? wanted.start : (times[0] ?? wanted.start) };

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name")).trim();
    const booking = { ...slot, cut, beard, name, phone: String(fields.get("phone")).trim() };
    const isAdded = await saveBooking(booking);
    setIsTaken(!isAdded);
    if (isAdded) onAdded(booking);
  }

  return (
    <Sheet
      title="Somebody walks in"
      picture={<CustomerBust cut={cut} beard={beard} />}
      className="chair"
      onClose={onClose}
    >
      <p>
        {longDate(date)}, {slot.minutes} minutes, €{priceFor(cut, beard)}
      </p>
      <form onSubmit={submit}>
        <PersonFields />
        <div className="pair">
          <label className="field">
            Cut
            <select value={cut} onChange={(event) => setCut(event.target.value)}>
              {cuts.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Beard
            <select value={beard} onChange={(event) => setBeard(event.target.value)}>
              {beards.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <SlotFields slot={slot} times={times} onChange={(change) => setPicked({ ...picked, ...change })} />
        <p role="alert">{isTaken && "This time has just been taken. Please pick another one."}</p>
        <div className="buttons">
          <button className="main-button" disabled={times.length === 0}>
            {times.length ? `Add at ${toClock(slot.start)}` : "Add"}
          </button>
          <button type="button" className="plain-button" onClick={onClose}>
            Go back
          </button>
        </div>
      </form>
    </Sheet>
  );
}
