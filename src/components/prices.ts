export const STORES = ['Palengke', 'SM', 'DALI', 'O!Save', 'Robinsons', 'Alfamart'] as const;
export type Store = (typeof STORES)[number];
export type Area = 'Luzon' | 'Visayas' | 'Mindanao' | 'Philippines';

export const toStore = (s?: string): Store => STORES.find((x) => x === s) ?? 'Palengke';

// DA palengke averages per kilo (egg: per piece), Nov 11 to Dec 2, 2026, via FarmyHub.
const PALENGKE: Record<string, Record<Area, number>> = {
  'PORK / BABOY': { Luzon: 313.28, Visayas: 317.38, Mindanao: 290.6, Philippines: 306.54 },
  'CHICKEN / MANOK': { Luzon: 214.3, Visayas: 203.4, Mindanao: 197.89, Philippines: 206.65 },
  'ITLOG / EGG': { Luzon: 8.45, Visayas: 8.8, Mindanao: 8.01, Philippines: 8.37 },
  'SALT / ASIN': { Luzon: 43, Visayas: 43, Mindanao: 43, Philippines: 43 },
};
// Prices from your database. 'kg' is per kilo; 'each' is per piece, pack, bundle and so on.
export type PriceRow = { store: string; item: string; price: number; unit: 'kg' | 'each' };
let own: Record<string, PriceRow> = {};
export function setPrices(rows: PriceRow[]) {
  own = Object.fromEntries(rows.map((r) => [`${r.store}|${r.item}`, r]));
}

export function areaOf(regions: string[]): Area {
  const group = (id: string) =>
    ['VI', 'NIR', 'VII', 'VIII'].includes(id) ? 'Visayas' : ['IX', 'X', 'XI', 'XII', 'XIII', 'BARMM'].includes(id) ? 'Mindanao' : 'Luzon';
  const groups = [...new Set(regions.map(group))];
  return groups.length === 1 ? groups[0] : 'Philippines';
}

// True when the store has no price of its own, so a palengke price is shown instead.
export const isEstimate = (name: string, store: Store) => store !== 'Palengke' && !own[`${store}|${name}`];

export function costOf(name: string, amount: string, store: Store, area: Area) {
  const average = PALENGKE[name]?.[area];
  const row =
    own[`${store}|${name}`] ??
    (average ? { price: average, unit: name === 'ITLOG / EGG' ? 'each' : 'kg' } : own[`Palengke|${name}`]);
  if (!row) return null;
  if (row.unit === 'each') return row.price * parseFloat(amount);
  return amount.endsWith('g') ? (row.price * parseFloat(amount)) / 1000 : null;
}

export const peso = (cost: number | null, estimate = false) =>
  cost === null ? 'Ask in store' : `${estimate ? '≈ ' : ''}₱${cost.toFixed(2)}`;

// "from" means some items have no price yet, so the real total is higher.
export function totalText(costs: (number | null)[]) {
  const known = costs.filter((c): c is number => c !== null);
  if (costs.length && !known.length) return 'Ask in store';
  const sum = known.reduce((t, c) => t + c, 0);
  return `${known.length < costs.length ? 'from ' : ''}₱${sum.toFixed(2)}`;
}