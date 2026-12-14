// On a shared server a turn runs in its owner's scope (asPerson): currentPerson() is the owner, so getSettings(),
// places and userName() read the owner's files, not the server's. deliver(), startHeld() and closeOne() enter that
// scope; a turn a restart attaches again (recover → reattach) must too, with the turns chained after it (#2909).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs
  .readFileSync(new URL('./runner.ts', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\/\/.*$/gm, '');

test('guard: recover() attaches a turn again in its owner\'s scope (#2909)', () => {
  const calls = src.split('\n').filter((l) => /\breattach\(/.test(l) && !/function reattach\(/.test(l));
  assert.ok(calls.length > 0, 'recover() attaches again somewhere');
  for (const l of calls) assert.match(l, /asPerson\(t\.owner \?\? null, \(\) => reattach\(/, `not in the owner's scope: ${l.trim()}`);
});

test('guard: the other ways a turn starts after a wait stay in the owner\'s scope', () => {
  // startHeld() and closeOne() start runTurn themselves; deliver() wraps its whole body.
  assert.match(src, /asPerson\(t\.owner \?\? null, \(\) => runTurn\(/);
  assert.match(src, /asPerson\(now\.owner \?\? null, \(\) => runTurn\(/);
  assert.match(src, /return asPerson\(task\.owner \?\? null, async \(\) => \{/);
});
