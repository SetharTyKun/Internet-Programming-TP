# Week 7 answers

1. **Why does Booking have eventId but Event has no bookingIds?**
The "many" side stores the key. Each booking has only one event, so one `eventId` column is enough. One event has many bookings, and a column can't hold a list.

2. **Why keep `booked`, and what must the code do?**
It is faster to read one number than to count all bookings every time. But it is a copy, so it can go wrong. Every booking create and delete must change `booked` in the same transaction.

3. **`migrate dev` vs `generate`?**
`migrate dev` writes and runs SQL, so it changes the database. `generate` only rebuilds the TypeScript client and does not touch the database.

4. **20 events with bookings: 1 query vs 21?**
This is the N+1 problem: 1 query for the events plus 1 query for each event. `findMany({ include: { bookings: true } })` loads everything in a few queries.

5. **Two students book the last seat?**
Read-check-update: both read `booked = 29`, both think 1 seat is free, both write, so the seat is sold twice. The check and the write are separate steps, so the other student slips in between. With the conditional `updateMany`, the check and the write are one SQL statement. The second student waits, checks again, sees it is full, and updates 0 rows, so they get a 409.