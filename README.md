# Mind the Ears

A booking page for a made-up barber shop. It is a demo: the shop, the barbers and the first bookings are invented.

## What you can do

- On the customer page `/`: try a cut and a beard on the drawn head, see price and duration, and book a time that fits.
- At `/shop`: sign in with `admin` / `admin` and see the day of the three barbers. Move, cancel or add bookings.
- Open both pages in two tabs: a booking made in one appears in the other.
- "Reset demo" brings the first bookings back.

Bookings are saved only in your browser. Nothing is sent anywhere, and the sign-in is part of the demo, not real security.

## How it is built

Next.js 16 as a static export, React 19, TypeScript and Tailwind 4. There is no database.
The head is SVG drawn in code, not a picture.

| What | Where |
| --- | --- |
| Free times | `lib/times.ts` |
| Saving bookings | `lib/store.ts` |
| Barbers, prices, first bookings | `data/shop.json` |
| Drawing of face, hair and beards | `components/shapes.tsx` |
| Shop front and sign-in | `components/ShopFront.tsx`, `components/SignIn.tsx` |
| Day plan of the shop | `components/DayPlan.tsx` |
| Cutting movement | `components/Swap.tsx` |

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000.

```
npm test
npm run typecheck
npm run lint
```

`npm test` checks the free times (breaks, closed days, change to summer time), that bookings never overlap,
the example bookings, damaged saved data and the calendar file.

## Put it on Cloudflare Pages

1. Create a Pages project from the repository.
2. Build command: `npx next build`
3. Output folder: `out`
4. For your own subdomain, add it under "Custom domains" and point a CNAME record at the `pages.dev` address.

## License

MIT, see [LICENSE](LICENSE).
