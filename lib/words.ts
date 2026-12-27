import { toDate } from "./times";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const shortDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const longDay = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const mediumDay = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "short" });

export const weekdayOf = (date: string) => weekday.format(toDate(date));
export const shortDate = (date: string) => shortDay.format(toDate(date)).replace(",", "");
export const mediumDate = (date: string) => mediumDay.format(toDate(date)).replace(",", "");
export const longDate = (date: string) => longDay.format(toDate(date)).replace(",", "");
