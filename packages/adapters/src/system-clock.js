export function makeSystemClock() {
  return { now: () => new Date() };
}
