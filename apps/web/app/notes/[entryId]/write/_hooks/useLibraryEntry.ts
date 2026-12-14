import { useCallback, useEffect, useState } from 'react';

import { type LibraryEntryDetailItem } from '@/lib';
import { useAuthStore } from '@/store/authStore';
import LibraryService from '@/services/library';

type LibraryEntryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; entry: LibraryEntryDetailItem };

export function useLibraryEntry(entryId: string) {
  const token = useAuthStore((state) => state.token);
  const [state, setState] = useState<LibraryEntryState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;

    let isStale = false;
    setState({ status: 'loading' });

    LibraryService.getLibraryEntry(entryId, token).then((result) => {
      if (isStale) return;
      setState(result.isSuccess ? { status: 'success', entry: result.data } : { status: 'error' });
    });

    return () => {
      isStale = true;
    };
  }, [entryId, token, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { state, reload };
}
