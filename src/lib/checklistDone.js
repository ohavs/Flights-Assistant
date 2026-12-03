// Who has packed a checklist item (8.106.0). Pure: tests/checklistDone.test.mjs.
//
// An item for several people is packed by each of them: `completedBy`
// keeps who already did their part, and `completed` turns true once all
// of them did. `completed` stays the whole item's state (the widget, the
// export and an older app read only it), so it wins over `completedBy`:
// ticked means everyone's part is done, whatever `completedBy` says.

// Who an item is for (older items kept one uid, not a list).
export const assigneesOf = (it) =>
  Array.isArray(it?.assignedTo) ? it.assignedTo : (it?.assignedTo ? [it.assignedTo] : []);

// Whose part is done, in the order the item lists them.
export function doneBy(it) {
  const who = assigneesOf(it);
  if (!who.length) return [];
  if (it.completed) return [...who];
  const by = Array.isArray(it.completedBy) ? who.filter(u => it.completedBy.includes(u)) : [];
  // Everyone in `completedBy` but not ticked: an older app took the tick
  // off the whole item, so nobody's part is done.
  return by.length === who.length ? [] : by;
}

// Done as one view shows it: in one person's list (the filter), their own
// part; otherwise the whole item.
export function isDone(it, uid = null) {
  if (uid && assigneesOf(it).includes(uid)) return doneBy(it).includes(uid);
  return !!it.completed;
}

// Some of the people did their part, not all: a fraction in (0, 1), else 0.
export function partOf(it) {
  const who = assigneesOf(it);
  if (who.length < 2 || it.completed) return 0;
  return doneBy(it).length / who.length;
}

// The write for a tap on the circle by `uid`. Someone the item is for
// ticks their own part; anyone else (or an item for one person or nobody)
// ticks the whole item, for everyone.
export function tickUpdate(it, uid) {
  const who = assigneesOf(it);
  if (who.length < 2) return { completed: !it.completed };
  if (!uid || !who.includes(uid)) return { completed: !it.completed, completedBy: [] };
  const by = doneBy(it);
  const next = by.includes(uid) ? by.filter(u => u !== uid) : [...by, uid];
  const all = next.length === who.length;
  return { completed: all, completedBy: all ? [] : next };
}

// After the item's people changed in its sheet: whoever already did their
// part keeps it, and the item is done once everyone left did theirs. A done
// item stays done (someone added to it is not handed an open task), and an
// item for nobody keeps its own tick. Returns only what changes.
export function completionAfterEdit(it, who) {
  let completed, completedBy;
  if (!who.length) {
    completed = !!it.completed;
    completedBy = [];
  } else if (it.completed) {
    completed = true;
    completedBy = [];
  } else {
    const was = Array.isArray(it.completedBy) ? it.completedBy : [];
    const by = who.filter(u => was.includes(u));
    completed = by.length === who.length;
    completedBy = completed || who.length < 2 ? [] : by;
  }
  const out = {};
  if (completed !== !!it.completed) out.completed = completed;
  const before = Array.isArray(it.completedBy) ? it.completedBy : [];
  if (JSON.stringify(completedBy) !== JSON.stringify(before)) out.completedBy = completedBy;
  return out;
}
