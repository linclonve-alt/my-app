import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

// All saving and loading lives here, so you can swap in Firebase later.
export function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((saved) => saved && setValue(JSON.parse(saved)))
      .catch((e) => console.warn('Load failed', e))
      .finally(() => setLoaded(true));
  }, [key]);

  function save(next: T) {
    if (!loaded) return;
    setValue(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch((e) => console.warn('Save failed', e));
  }

  return [value, save] as const;
}