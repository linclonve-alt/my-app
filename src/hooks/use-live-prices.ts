import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { setPrices, type PriceRow } from '../components/prices';

// Paste your two values between the quotes. Use the publishable key, never the secret key.
const URL = 'https://ohsgyicyqruegkrkjrlq.supabase.co';
const KEY = 'sb_publishable_InLltzgsXES7PSymLHa6zQ_mPn4qZBQ';

// Shows the last saved prices first, then refreshes them from Supabase.
export function useLivePrices() {
  const [, setVersion] = useState(0);

  useEffect(() => {
    const apply = (rows: PriceRow[]) => {
      setPrices(rows);
      setVersion((v) => v + 1);
    };
    async function load() {
      const saved = await AsyncStorage.getItem('live-prices');
      if (saved) apply(JSON.parse(saved));
      if (!URL || !KEY) return;
      const res = await fetch(`${URL}/rest/v1/prices?select=store,item,price,unit`, { headers: { apikey: KEY } });
      if (!res.ok) throw new Error(`Prices request failed: ${res.status}`);
      const rows: PriceRow[] = await res.json();
      apply(rows);
      await AsyncStorage.setItem('live-prices', JSON.stringify(rows));
    }
    load().catch((e) => console.warn(e));
  }, []);
}