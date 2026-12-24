import { readFileSync } from 'node:fs';

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;

const rows = readFileSync('prices.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.split(',').map((x) => x.trim()))
  .filter(([, , price]) => price)
  .map(([store, item, price, unit]) => ({ store, item, price: Number(price), unit, updated_at: new Date().toISOString() }));

const res = await fetch(`${SUPABASE_URL}/rest/v1/prices?on_conflict=store,item`, {
  method: 'POST',
  headers: { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
  body: JSON.stringify(rows),
});
if (!res.ok) throw new Error(`Upload failed: ${res.status} ${await res.text()}`);
console.log(`Uploaded ${rows.length} prices`);
