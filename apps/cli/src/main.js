#!/usr/bin/env node
import {
  makeFsVaultRepository, makeJsonlAttemptLog,
  makeSystemClock, makeGitWorkspace, makeCapTestRunner
} from '@bugkata/adapters';
import {
  makeStartExercise, makeRequestHint, makeCheckAttempt,
  makeGiveUp, makeCompleteAttempt, makeListExercises, makeStats
} from '@bugkata/core';
import { buildProgram } from './program.js';

const repo = makeFsVaultRepository();
const log = makeJsonlAttemptLog();
const clock = makeSystemClock();
const workspace = makeGitWorkspace();
const runner = makeCapTestRunner();

await buildProgram({
  listExercises: makeListExercises({ repo }),
  startExercise: makeStartExercise({ repo, workspace, log, clock }),
  requestHint: makeRequestHint({ repo, log }),
  checkAttempt: makeCheckAttempt({ repo, workspace, log, runner, clock }),
  giveUp: makeGiveUp({ log, clock }),
  completeAttempt: makeCompleteAttempt({ log, repo }),
  stats: makeStats({ log })
}).parseAsync(process.argv);
