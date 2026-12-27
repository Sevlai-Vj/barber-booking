import { barbers, bookingsOn, byId, type Booking } from "@/lib/shop";
import { freeTimes, toClock, workHours, type Slot } from "@/lib/times";
import { Choice } from "./Choice";
import { MiniHead } from "./MiniHead";

type Props = { slot: Slot; times: number[]; onChange: (change: Partial<Slot>) => void };

export function timesFor(slot: Slot, saved: Booking[], now: Date) {
  const others = bookingsOn(slot.date, saved).filter((booking) => booking.id !== slot.id);
  return freeTimes(byId(barbers, slot.barber), slot.date, slot.minutes, others, now, 15);
}

export function SlotFields({ slot, times, onChange }: Props) {
  return (
    <>
      <fieldset className="team-choice">
        <legend className="sr-only">Barber</legend>
        {barbers.map((barber) => (
          <Choice
            key={barber.id}
            group="slot-barber"
            className="look"
            checked={barber.id === slot.barber}
            disabled={!workHours(barber, slot.date)}
            onPick={() => onChange({ barber: barber.id })}
          >
            <MiniHead cut={barber.cut} beard={barber.beard} person={barber.id} eyes />
            <span>{workHours(barber, slot.date) ? barber.name : `${barber.name}, off`}</span>
          </Choice>
        ))}
      </fieldset>
      <label className="field">
        Free time
        <select
          value={slot.start}
          disabled={times.length === 0}
          onChange={(event) => onChange({ start: Number(event.target.value) })}
        >
          {times.length === 0 && <option value={slot.start}>Nothing free for {slot.minutes} minutes</option>}
          {times.map((time) => (
            <option key={time} value={time}>
              {toClock(time)}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
