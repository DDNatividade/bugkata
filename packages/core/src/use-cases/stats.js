/**
 * @param {{ log: import('../ports/index.js').AttemptLog }} deps
 */
export function makeStats({ log }) {
  return async function stats() {
    const all = await log.list();
    return all.reduce(
      (acc, a) => ({
        total: acc.total + 1,
        solved: acc.solved + (a.status === 'solved' ? 1 : 0),
        givenUp: acc.givenUp + (a.status === 'given_up' ? 1 : 0),
        inProgress: acc.inProgress + (a.status === 'in_progress' ? 1 : 0),
        hintsTotal: acc.hintsTotal + a.hintsUsed,
        checksTotal: acc.checksTotal + a.checks
      }),
      { total: 0, solved: 0, givenUp: 0, inProgress: 0, hintsTotal: 0, checksTotal: 0 }
    );
  };
}
