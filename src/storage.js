// Progress is stored in Firebase Firestore at families/{familyUid}/kids/{kidId}.
// Each kid document holds:
//   name, createdAt,
//   progress: {
//     add: { scoops: [{ n, flavor }], locks: { '7': 2 }, pending: null },
//     sub: { ... },
//     mul: { ... },
//   }
// scoops  = numbers they've passed (in the order earned) and the flavor they picked
// locks   = practice sessions still needed before that number's test unlocks
// pending = passed a test but hasn't picked a flavor yet
// topping = picked after passing the Final Test (mixed facts from all 12 numbers) — the subject is then complete
// pendingTopping = passed the Final Test but hasn't picked a topping yet
// fails = failed tries in a row per number (a 2nd fail in a row locks the test until 1 practice)
// locks and fails can also have a 'final' key for the Final Test

import { SUBJECT_ORDER } from './subjects';

export const TOTAL_LEVELS = 12;
export const FACTS_PER_TEST = 12;
export const TEST_SECONDS = 120;
export const FAILS_TO_LOCK = 2; // fail a test this many times in a row → it locks
export const PRACTICE_AFTER_FAIL = 1; // practice sessions needed to unlock it
export const FINAL_PER_NUMBER = 1; // Final Test = 1 random fact from each number = 12 questions
export const FINAL_TEST_SECONDS = 60;
export const FINAL = 'final';

export const emptySubject = () => ({ scoops: [], locks: {}, fails: {}, pending: null, topping: null, pendingTopping: false });

export function newKid(name) {
  return {
    name,
    createdAt: Date.now(),
    progress: { add: emptySubject(), sub: emptySubject(), mul: emptySubject() },
  };
}

// Older saves only had multiplication, done in order (level, scoops, practiceNeeded, pendingScoop).
function legacyMultiplication(k) {
  if (!k.scoops && !k.level) return emptySubject();
  return {
    scoops: k.scoops || [],
    locks: k.practiceNeeded > 0 && k.level <= TOTAL_LEVELS ? { [String(k.level)]: k.practiceNeeded } : {},
    pending: k.pendingScoop ?? null,
  };
}

// Always hand the app a kid with all three subjects filled in.
export function normalizeKid(k) {
  const progress = {};
  for (const s of SUBJECT_ORDER) {
    const p = k.progress?.[s] ?? (s === 'mul' ? legacyMultiplication(k) : emptySubject());
    progress[s] = {
      scoops: p.scoops || [],
      // older saves could need 2 practices; the rule is now 1
      locks: Object.fromEntries(Object.entries(p.locks || {}).map(([k, v]) => [k, Math.min(v, PRACTICE_AFTER_FAIL)])),
      fails: p.fails || {},
      pending: p.pending ?? null,
      topping: p.topping ?? null,
      pendingTopping: !!p.pendingTopping,
    };
  }
  return { id: k.id, name: k.name, createdAt: k.createdAt, progress };
}

export const passedSet = (subj) => new Set(subj.scoops.map((s) => s.n));
export const allScoops = (subj) => subj.scoops.length >= TOTAL_LEVELS;
export const isComplete = (subj) => !!subj.topping;
// 12 scoops alone shows 95% — the Final Test finishes the last bit.
export const percentDone = (subj) =>
  isComplete(subj) ? 100 : allScoops(subj) ? 95 : Math.round((subj.scoops.length / TOTAL_LEVELS) * 100);
export const lockLeft = (subj, n) => subj.locks?.[String(n)] || 0;
export const failsSoFar = (subj, n) => subj.fails?.[String(n)] || 0;

export function progressMessage(subj, subjectName) {
  const pct = percentDone(subj);
  if (isComplete(subj)) return `100% ${subjectName.toLowerCase()} complete! 🎉`;
  if (allScoops(subj)) return `All 12 scoops! Pass the Final Test to finish ⭐`;
  if (pct === 0) return `0% — let's get started!`;
  return `${pct}% complete — let's keep working!`;
}

// Progress saved by the very first device-only version (imported once on sign-in).
const OLD_KEY = 'times-table-scoops-v1';
export function takeOldLocalKids() {
  try {
    const raw = localStorage.getItem(OLD_KEY);
    if (!raw) return [];
    const kids = JSON.parse(raw)?.kids || [];
    return kids.map((k) => ({
      name: k.name,
      createdAt: Date.now(),
      progress: { add: emptySubject(), sub: emptySubject(), mul: legacyMultiplication(k) },
    }));
  } catch {
    return [];
  }
}
export function clearOldLocalKids() {
  try {
    localStorage.removeItem(OLD_KEY);
  } catch {
    /* ignore */
  }
}

export { shuffle } from './subjects';
