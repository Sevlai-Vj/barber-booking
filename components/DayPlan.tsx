import { useState, type CSSProperties } from "react";
import { barbers, lookName, type Booking } from "@/lib/shop";
import { freeGaps, minuteOfDay, pauseOf, toClock, toDateKey, workHours } from "@/lib/times";
import { BarberBust } from "./Bust";
import { Choice } from "./Choice";
import { MiniHead } from "./MiniHead";

type Props = {
  date: string;
  bookings: Booking[];
  now: Date;
  chosenId?: string;
  onChoose: (id: string) => void;
  onFree: (barber: string, start: number) => void;
};

export function DayPlan({ date, bookings, now, chosenId, onChoose, onFree }: Props) {
  const [columnId, setColumnId] = useState("");
  const team = barbers.map((barber) => ({ ...barber, today: workHours(barber, date) }));
  const working = team.flatMap(({ today }) => today ?? []);
  const opens = Math.min(...working.map((hours) => hours.opens));
  const closes = Math.max(...working.map((hours) => hours.closes));
  const shown = team.find(({ id, today }) => id === columnId && today) ?? team.find(({ today }) => today);
  const today = toDateKey(now);
  const passed = date < today ? closes : date === today ? minuteOfDay(now) : 0;
  const clocks = Array.from({ length: Math.floor((closes - opens) / 60) + 1 }, (_, index) => opens + index * 60).filter(
    (clock) => date !== today || Math.abs(clock - passed) > 24,
  );

  const at = (start: number, end = start) =>
    ({ "--from": (start - opens) / 60, "--long": (end - start) / 60 }) as CSSProperties;

  const columns = team.map((barber) => (barber.today ? "minmax(0, 1fr)" : "8.5rem")).join(" ");
  const sizes = { "--hours": (closes - opens) / 60, "--columns": columns } as CSSProperties;

  return (
    <section className="plan" style={sizes} aria-label="Day plan">
      <fieldset className="plan-switch">
        <legend className="sr-only">Barber</legend>
        {team.map((barber) => (
          <Choice
            key={barber.id}
            group="column"
            className={`who ${barber.id}`}
            checked={barber === shown}
            disabled={!barber.today}
            onPick={() => setColumnId(barber.id)}
          >
            <BarberBust cut={barber.cut} beard={barber.beard} person={barber.id} />
            <span>{barber.today ? barber.name : `${barber.name}, off`}</span>
          </Choice>
        ))}
      </fieldset>

      <div className="clock" aria-hidden="true">
        {clocks.map((clock) => (
          <span key={clock} style={at(clock)}>
            {toClock(clock)}
          </span>
        ))}
      </div>

      {team.map((barber) => {
        if (!barber.today) {
          return (
            <section key={barber.id} className={`column off ${barber.id}`}>
              <BarberBust cut={barber.cut} beard={barber.beard} person={barber.id} />
              <h2>{barber.name}</h2>
              <p>Day off</p>
            </section>
          );
        }
        const pause = pauseOf(barber);
        const visits = bookings.filter((booking) => booking.barber === barber.id);
        const gaps = freeGaps(barber, date, visits, now).filter(({ start, end }) => end - start >= 30);
        return (
          <section key={barber.id} className={`column ${barber.id} ${barber === shown ? "shown" : ""}`}>
            <header>
              <BarberBust cut={barber.cut} beard={barber.beard} person={barber.id} />
              <div>
                <h2>{barber.name}</h2>
                <p>
                  {toClock(barber.today.opens)} to {toClock(barber.today.closes)}
                </p>
              </div>
            </header>
            <div className="track">
              <div className="open" style={at(barber.today.opens, barber.today.closes)} />
              <p className="pause" style={at(pause.start, pause.end)}>
                <span>Break</span>
              </p>
              {gaps.map(({ start, end }) => (
                <button
                  key={start}
                  type="button"
                  className="gap"
                  style={at(start, end)}
                  aria-label={`Add a walk-in with ${barber.name} at ${toClock(start)}`}
                  onClick={() => onFree(barber.id, start)}
                >
                  Free from {toClock(start)}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 5 V19 M5 12 H19" />
                  </svg>
                </button>
              ))}
              {visits.map((visit) => {
                const end = visit.start + visit.minutes;
                const size = visit.minutes < 45 ? "short" : visit.minutes < 75 ? "middle" : "long";
                return (
                  <button
                    key={visit.id}
                    type="button"
                    className={`visit ${size} ${end <= passed ? "past" : ""}`}
                    style={at(visit.start, end)}
                    aria-pressed={visit.id === chosenId}
                    onClick={() => onChoose(visit.id)}
                  >
                    <MiniHead cut={visit.cut} beard={visit.beard} person={visit.hair} eyes />
                    <span className="visit-text">
                      <strong>{visit.name}</strong>
                      <span>
                        {toClock(visit.start)} to {toClock(end)}
                      </span>
                      <span>{lookName(visit.cut, visit.beard).replace(" and ", ", ")}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {date === today && passed >= opens && passed <= closes && (
        <div className="now-line">
          <p style={at(passed)}>
            <span>
              <span className="sr-only">Now it is </span>
              {toClock(passed)}
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
