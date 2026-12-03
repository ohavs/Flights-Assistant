// Who has packed a checklist item (src/lib/checklistDone.js).
//   node --test tests/checklistDone.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { assigneesOf, doneBy, isDone, partOf, tickUpdate, completionAfterEdit } from '../src/lib/checklistDone.js';

const both = { assignedTo: ['a', 'b'], completed: false };

test('each person ticks their own part; the item is done once all did', () => {
  const a = tickUpdate(both, 'a');
  assert.deepEqual(a, { completed: false, completedBy: ['a'] });
  const half = { ...both, ...a };
  assert.deepEqual(doneBy(half), ['a']);
  assert.equal(partOf(half), 0.5);
  assert.equal(isDone(half), false);
  assert.equal(isDone(half, 'a'), true);
  assert.equal(isDone(half, 'b'), false);
  const full = { ...half, ...tickUpdate(half, 'b') };
  assert.deepEqual(full, { assignedTo: ['a', 'b'], completed: true, completedBy: [] });
  assert.deepEqual(doneBy(full), ['a', 'b']);
  assert.equal(partOf(full), 0);
  // Taking one part back reopens the item, the other part stays.
  assert.deepEqual(tickUpdate(full, 'a'), { completed: false, completedBy: ['b'] });
  assert.deepEqual(tickUpdate(half, 'a'), { completed: false, completedBy: [] });
});

test('someone the item is not for, or one person or nobody: the whole item', () => {
  assert.deepEqual(tickUpdate(both, 'c'), { completed: true, completedBy: [] });
  assert.deepEqual(tickUpdate({ ...both, completedBy: ['a'] }, 'c'), { completed: true, completedBy: [] });
  assert.deepEqual(tickUpdate({ ...both, completed: true }, null), { completed: false, completedBy: [] });
  assert.deepEqual(tickUpdate({ assignedTo: 'a', completed: false }, 'a'), { completed: true });
  assert.deepEqual(tickUpdate({ completed: true }, 'a'), { completed: false });
  assert.equal(isDone({ completed: true }, 'a'), true);
  assert.equal(partOf({ assignedTo: ['a'], completed: false, completedBy: ['a'] }), 0);
});

test('an older app writes only `completed`, and wins', () => {
  // Ticked before completedBy existed: everyone's part.
  assert.deepEqual(doneBy({ ...both, completed: true }), ['a', 'b']);
  // Ticked over a half: done for all.
  assert.deepEqual(doneBy({ ...both, completed: true, completedBy: ['a'] }), ['a', 'b']);
  // Unticked over a full list: nobody's part.
  assert.deepEqual(doneBy({ ...both, completedBy: ['a', 'b'] }), []);
  assert.deepEqual(assigneesOf({ assignedTo: 'a' }), ['a']);
  assert.deepEqual(assigneesOf({}), []);
});

test('changing who an item is for keeps what was packed', () => {
  const half = { ...both, completedBy: ['a'] };
  assert.deepEqual(completionAfterEdit(half, ['a', 'b']), {});
  assert.deepEqual(completionAfterEdit(half, ['a']), { completed: true, completedBy: [] });
  assert.deepEqual(completionAfterEdit(half, ['a', 'c']), {});
  assert.deepEqual(completionAfterEdit(half, ['b', 'c']), { completedBy: [] });
  assert.deepEqual(completionAfterEdit(half, []), { completedBy: [] });
  // A done item stays done; an item for nobody keeps its tick.
  assert.deepEqual(completionAfterEdit({ ...both, completed: true }, ['a', 'b', 'c']), {});
  assert.deepEqual(completionAfterEdit({ completed: true }, ['a', 'b']), {});
  assert.deepEqual(completionAfterEdit({ completed: false }, ['a', 'b']), {});
});
