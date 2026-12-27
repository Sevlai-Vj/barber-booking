import type { Metadata } from "next";
import { Staff } from "@/components/Staff";

export const metadata: Metadata = {
  title: "The day at the shop, Mind the Ears (demo)",
  description: "The shop's side of the demo: who is coming today, moving and cancelling bookings, walk-ins.",
};

export default function Page() {
  return <Staff />;
}
