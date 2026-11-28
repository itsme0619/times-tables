// Toppings earned by passing a subject's Final Test.
export const TOPPINGS = [
  { id: 'sprinkles', name: 'Rainbow Sprinkles' },
  { id: 'mms', name: "M&M's" },
  { id: 'fudge', name: 'Hot Fudge' },
  { id: 'caramel', name: 'Caramel Drizzle' },
  { id: 'whipped', name: 'Whipped Cream' },
  { id: 'cherry', name: 'Cherry on Top' },
  { id: 'cookie', name: 'Cookie Crumbles' },
  { id: 'gummy', name: 'Gummy Bears' },
];
export const TOPPINGS_BY_ID = Object.fromEntries(TOPPINGS.map((t) => [t.id, t]));
