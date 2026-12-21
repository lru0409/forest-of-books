'use client';

import { useEffect, useState } from 'react';

import { getLocalStorageItem, setLocalStorageItem } from '../storage';

export function useLocalStorage<T>(key: string, defaultValue: T): [T, (value: T) => void] {
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    const stored = getLocalStorageItem<T>(key);
    if (stored !== null) setValue(stored);
  }, [key]);

  const setStoredValue = (next: T) => {
    setValue(next);
    setLocalStorageItem(key, next);
  };

  return [value, setStoredValue];
}
