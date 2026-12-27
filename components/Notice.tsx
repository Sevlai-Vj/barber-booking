import { useCallback, useEffect, useState } from "react";
import type { Booking } from "@/lib/shop";
import { saveBooking } from "@/lib/store";

type Message = { text: string; undo?: () => void };

export function useNotice() {
  const [message, setMessage] = useState<Message | null>(null);

  const cancelBooking = useCallback(async (booking: Booking, text: string) => {
    await saveBooking({ ...booking, cancelled: true });
    setMessage({
      text,
      undo: async () => {
        const isBack = await saveBooking(booking);
        setMessage({ text: isBack ? "The booking is back." : "Too late, somebody else has this time now." });
      },
    });
  }, []);

  return { message, setMessage, cancelBooking };
}

export function Notice({ message, onHide }: { message: Message | null; onHide: () => void }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onHide, message.undo ? 10000 : 5000);
    return () => clearTimeout(timer);
  }, [message, onHide]);

  return (
    <div className="notice" role="status">
      {message && (
        <p>
          <span>{message.text}</span>
          {message.undo && (
            <button type="button" className="plain-button" onClick={message.undo}>
              Undo
            </button>
          )}
        </p>
      )}
    </div>
  );
}
