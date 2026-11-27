// The three math areas. Each has 12 "numbers" (the 1s through the 12s),
// and each number has 12 facts: i = 1..12.
//   Addition:       n + i         (the 3s: 3+1, 3+2 … 3+12)
//   Subtraction:    (n + i) − n   (the 3s: 4−3, 5−3 … 15−3)  — addition backwards
//   Multiplication: n × i         (the 3s: 3×1, 3×2 … 3×12)
// A "double" is a fact where i === n: 3+3, 3×3, and for subtraction 6−3 (=3).

export const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);

export const SUBJECTS = {
  add: {
    id: 'add',
    name: 'Addition',
    emoji: '➕',
    symbol: '+',
    color: '#3cbf8e',
    shadow: '#2a9c72',
    fact: (n, i) => ({ text: `${n} + ${i}`, answer: n + i }),
    scoopLabel: (n) => `+${n}`,
  },
  sub: {
    id: 'sub',
    name: 'Subtraction',
    emoji: '➖',
    symbol: '−',
    color: '#4aa8f0',
    shadow: '#2f86c9',
    fact: (n, i) => ({ text: `${n + i} − ${n}`, answer: i }),
    scoopLabel: (n) => `−${n}`,
  },
  mul: {
    id: 'mul',
    name: 'Multiplication',
    emoji: '✖️',
    symbol: '×',
    color: '#ff5c96',
    shadow: '#d43c76',
    fact: (n, i) => ({ text: `${n} × ${i}`, answer: n * i }),
    scoopLabel: (n) => `${n}×`,
  },
};

export const SUBJECT_ORDER = ['add', 'sub', 'mul'];

export function allFacts(subjectId) {
  const s = SUBJECTS[subjectId];
  const out = [];
  for (const n of NUMBERS) for (const i of NUMBERS) out.push({ n, i, key: `${n}-${i}`, ...s.fact(n, i) });
  return out;
}

// Colors for the 12 number cards / chart columns (like a classroom chart).
export const NUMBER_COLORS = [
  '#c9b6ff', '#ffb3a7', '#a8e6cf', '#c7b8f5', '#b9f0c9', '#a8e6cf',
  '#f7c6e8', '#ffd59e', '#a8e6cf', '#ffc2a8', '#a9d8ff', '#ffe08a',
];
export const NUMBER_INK = [
  '#6a4fc4', '#d9534f', '#2a9c72', '#7a5fd0', '#3aa05a', '#2a9c72',
  '#b8459b', '#e08a00', '#2a9c72', '#e0603a', '#2f86c9', '#b88a00',
];
