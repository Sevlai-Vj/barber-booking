import { calendarFile } from "@/lib/calendar";
import { barbers, byId, lookName, priceFor, type Booking } from "@/lib/shop";
import { toClock } from "@/lib/times";
import { longDate } from "@/lib/words";
import { MiniHead } from "./MiniHead";
import { Sheet } from "./Sheet";

type Props = { title: string; bookings: Booking[]; onCancel: (booking: Booking) => void; onClose: () => void };

function download(booking: Booking) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([calendarFile(booking, new Date())], { type: "text/calendar" }));
  link.download = "mind-the-ears.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function MyBookings({ title, bookings, onCancel, onClose }: Props) {
  return (
    <Sheet
      title={title}
      picture={<MiniHead cut={bookings[0].cut} beard={bookings[0].beard} eyes />}
      onClose={onClose}
    >
      {bookings.map((booking) => (
        <div key={booking.id} className="my-booking">
          <p>
            <strong>
              {longDate(booking.date)} at {toClock(booking.start)}
            </strong>
            <br />
            {lookName(booking.cut, booking.beard)} with {byId(barbers, booking.barber).name},{" "}
            €{priceFor(booking.cut, booking.beard)}
          </p>
          <div className="buttons">
            <button type="button" className="second-button" onClick={() => download(booking)}>
              Add to calendar
            </button>
            <button type="button" className="plain-button" onClick={() => onCancel(booking)}>
              Cancel booking
            </button>
          </div>
        </div>
      ))}
      <form method="dialog" className="buttons">
        <button className="main-button">Done</button>
      </form>
    </Sheet>
  );
}
