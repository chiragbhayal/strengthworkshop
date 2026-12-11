const DAY = 864e5;
export const batchEnd = (date) => new Date(`${date}T23:59:59+05:30`).getTime();

export function availableBatches(availability, slug, fallback = [], now = Date.now()) {
  const remote = availability?.workshops?.[slug]?.batches;
  const batches = Array.isArray(remote) ? remote : fallback;
  return batches
    .map((batch) => {
      const date = typeof batch === 'string' ? batch : batch.date;
      return { ...(typeof batch === 'string' ? {} : batch), id: date, date, seatsTaken: batch.seats_taken ?? batch.seatsTaken ?? 0 };
    })
    .filter((batch) => batchEnd(batch.date) >= now)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function calculateOffer(workshop, availability, now = Date.now()) {
  const upcoming = availableBatches(availability, workshop.slug, workshop.batches, now);
  const batch = upcoming.find((candidate) => candidate.seats_left !== 0) || upcoming[0] || { id: '', date: '', seatsTaken: 0 };
  const noBatches = upcoming.length === 0;
  const ebEnd = noBatches ? null : new Date(batchEnd(batch.date) - workshop.earlyBirdDays * DAY);
  const diff = ebEnd ? Math.max(0, ebEnd.getTime() - now) : 0;
  const early = workshop.earlyBirdOff > 0 && !noBatches && now <= ebEnd.getTime();
  const seatsTaken = batch.seatsTaken;
  const seatsLeft = noBatches ? 0 : batch.seats_left ?? Math.max(0, workshop.seatsTotal - seatsTaken);
  return {
    batch, upcoming, noBatches, early, ebEnd, seatsTaken, seatsLeft,
    price: early ? workshop.price - workshop.earlyBirdOff : workshop.price,
    full: workshop.price,
    save: workshop.earlyBirdOff,
    soldOut: noBatches || seatsLeft === 0,
    cd: { d: Math.floor(diff / DAY), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 },
  };
}
