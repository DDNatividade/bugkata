/** @returns {import('@bugkata/core/src/ports/index.js').Clock} */
export function makeSystemClock() {
  return { now: () => new Date() };
}
