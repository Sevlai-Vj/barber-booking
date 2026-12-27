import { useState, type SubmitEvent } from "react";
import { barbers, byId, lookName, priceFor, type Booking } from "@/lib/shop";
import { toClock } from "@/lib/times";
import { longDate } from "@/lib/words";
import { MiniHead } from "./MiniHead";
import { PersonFields } from "./PersonFields";
import { Sheet } from "./Sheet";

type Props = {
  draft: Booking;
  onBook: (name: string, phone: string) => Promise<boolean>;
  onClose: () => void;
};

export function Confirm({ draft, onBook, onClose }: Props) {
  const [isTaken, setIsTaken] = useState(false);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const isBooked = await onBook(String(fields.get("name")).trim(), String(fields.get("phone")).trim());
    setIsTaken(!isBooked);
  }

  return (
    <Sheet
      title="Almost in the chair"
      picture={<MiniHead cut={draft.cut} beard={draft.beard} eyes />}
      onClose={onClose}
    >
      <p>
        {longDate(draft.date)} at {toClock(draft.start)} with {byId(barbers, draft.barber).name}.{" "}
        {lookName(draft.cut, draft.beard)}, €{priceFor(draft.cut, draft.beard)}.
      </p>
      <form onSubmit={submit}>
        <PersonFields phoneRequired />
        <p role="alert">{isTaken && "This time has just been taken. Please go back and pick another one."}</p>
        <div className="buttons">
          <button className="main-button">Confirm booking</button>
          <button type="button" className="plain-button" onClick={onClose}>
            Go back
          </button>
        </div>
      </form>
    </Sheet>
  );
}
