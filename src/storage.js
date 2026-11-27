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

import { SUBJECT_ORDER } from './subjects';

export const TOTAL_LEVELS = 12;
export const FACTS_PER_TEST = 12;
export const TEST_SECONDS = 120;
export const PRACTICE_AFTER_FAIL = 2;

export const emptySubject = () => ({ scoops: [], locks: {}, pending: null });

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
    progress[s] = { scoops: p.scoops || [], locks: p.locks || {}, pending: p.pending ?? null };
  }
  return { id: k.id, name: k.name, createdAt: k.createdAt, progress };
}

export const passedSet = (subj) => new Set(subj.scoops.map((s) => s.n));
export const percentDone = (subj) => Math.round((subj.scoops.length / TOTAL_LEVELS) * 100);
export const lockLeft = (subj, n) => subj.locks?.[String(n)] || 0;

export function progressMessage(subj, subjectName) {
  const pct = percentDone(subj);
  if (pct >= 100) return `100% ${subjectName.toLowerCase()} complete! 🎉`;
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

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
