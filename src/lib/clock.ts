// MyPerf demo clock.
// The sample data tells the story of the 1st Half 2027 rating period, so the
// demo "today" starts on Jul 8, 2027, 10:00 AM and then moves with real time.
// For the real system, replace nowISO() with: return new Date().toISOString();
const DEMO_START = new Date("2027-07-08T10:00:00+08:00").getTime();
const LOADED_AT = Date.now();

export function now(): Date {
  return new Date(DEMO_START + (Date.now() - LOADED_AT));
}
export function nowISO(): string {
  return now().toISOString();
}
