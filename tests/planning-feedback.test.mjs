import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function simulation(options) {
  let time = 0, nextId = 0, stateIndex = 0;
  const scheduled = new Map(), cleanups = [], changes = [[], []];
  const schedule = (callback, delay, repeat = false) => { const id = ++nextId; scheduled.set(id, { callback, delay, repeat, at: time + delay }); return id; };
  const react = {
    useState: initial => { const index = stateIndex++; return [initial, value => changes[index].push(value)]; },
    useRef: current => ({ current }),
    useEffect: effect => { const cleanup = effect(); if (cleanup) cleanups.push(cleanup); },
  };
  const context = createContext({ exports: {}, require: () => react, performance: { now: () => time }, window: { setInterval: (callback, delay) => schedule(callback, delay, true), setTimeout: schedule, clearInterval: id => scheduled.delete(id), clearTimeout: id => scheduled.delete(id) } });
  const source = readFileSync(new URL('../src/features/lesson-plans/useSimulatedApplication.ts', import.meta.url), 'utf8');
  runInContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
  const hook = context.exports.useSimulatedApplication(options);
  function advance(duration) {
    const end = time + duration;
    while (true) {
      const event = [...scheduled.entries()].filter(([, event]) => event.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!event) break;
      const [id, current] = event;
      time = current.at;
      if (current.repeat) current.at += current.delay; else scheduled.delete(id);
      current.callback();
    }
    time = end;
  }
  return { hook, changes, advance, cleanup: () => cleanups.forEach(cleanup => cleanup()), scheduled };
}

test('shared planning progress waits three seconds and prevents duplicate applications', () => {
  const { hook, changes, advance, scheduled } = simulation();
  let calls = 0;
  hook.start(() => calls++);
  hook.start(() => calls++);
  assert.equal(hook.isRunning(), true);
  advance(1500);
  assert.equal(calls, 0);
  assert.equal(changes[1].at(-1), 50);
  advance(1499);
  assert.equal(calls, 0);
  advance(1);
  assert.equal(calls, 1);
  assert.equal(hook.isRunning(), false);
  assert.deepEqual(changes[0], [true, false]);
  assert.equal(changes[1].at(-1), 100);
  assert.equal(scheduled.size, 0);
});

test('unmounting cancels simulated application and the shared hook can run a later retry', () => {
  const { hook, advance, cleanup, scheduled } = simulation();
  let calls = 0;
  hook.start(() => calls++);
  advance(3000);
  hook.start(() => calls++);
  advance(1000);
  cleanup();
  advance(5000);
  assert.equal(calls, 1);
  assert.equal(scheduled.size, 0);
  assert.equal(hook.isRunning(), false);
});

test("sequence simulation supports a quick duration and still saves once at completion", () => {
  const { hook, changes, advance } = simulation({ duration: 1400 });
  let calls = 0; hook.start(() => calls++); advance(700);
  assert.equal(calls, 0); assert.equal(changes[1].at(-1), 50);
  advance(700); assert.equal(calls, 1); assert.equal(hook.isRunning(), false);
});
