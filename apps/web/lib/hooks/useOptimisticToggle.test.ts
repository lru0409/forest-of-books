import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ApiResponse } from '../types/api';
import { useOptimisticToggle } from './useOptimisticToggle';

const SUCCESS: ApiResponse = { isSuccess: true, statusCode: 204 };
const failure = (statusCode: number): ApiResponse => ({ isSuccess: false, statusCode });

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe('useOptimisticToggle', () => {
  it('flips the value right away and keeps it on success', async () => {
    const pending = deferred<ApiResponse>();
    const request = vi.fn(() => pending.promise);
    const { result } = renderHook(() => useOptimisticToggle({ initialValue: false }));

    let toggled: Promise<void>;
    act(() => {
      toggled = result.current.toggle(request);
    });

    expect(result.current.value).toBe(true);
    expect(result.current.isPending).toBe(true);
    expect(request).toHaveBeenCalledWith(true);

    await act(async () => {
      pending.resolve(SUCCESS);
      await toggled;
    });

    expect(result.current.value).toBe(true);
    expect(result.current.isPending).toBe(false);
  });

  it('rolls back and reports the error when the request fails', async () => {
    const onError = vi.fn();
    const request = vi.fn().mockResolvedValue(failure(500));
    const { result } = renderHook(() => useOptimisticToggle({ initialValue: false, onError }));

    await act(async () => {
      await result.current.toggle(request);
    });

    expect(result.current.value).toBe(false);
    expect(onError).toHaveBeenCalledWith({ statusCode: 500, next: true });
  });

  it('rolls back an un-toggle as well', async () => {
    const onError = vi.fn();
    const request = vi.fn().mockResolvedValue(failure(404));
    const { result } = renderHook(() => useOptimisticToggle({ initialValue: true, onError }));

    await act(async () => {
      await result.current.toggle(request);
    });

    expect(request).toHaveBeenCalledWith(false);
    expect(result.current.value).toBe(true);
    expect(onError).toHaveBeenCalledWith({ statusCode: 404, next: false });
  });

  it('rolls back silently on 401 because apiRequest already notifies the user', async () => {
    const onError = vi.fn();
    const request = vi.fn().mockResolvedValue(failure(401));
    const { result } = renderHook(() => useOptimisticToggle({ initialValue: false, onError }));

    await act(async () => {
      await result.current.toggle(request);
    });

    expect(result.current.value).toBe(false);
    expect(onError).not.toHaveBeenCalled();
  });

  it('ignores another toggle while a request is in flight', async () => {
    const pending = deferred<ApiResponse>();
    const request = vi.fn(() => pending.promise);
    const { result } = renderHook(() => useOptimisticToggle({ initialValue: false }));

    let first: Promise<void>;
    act(() => {
      first = result.current.toggle(request);
    });
    await act(async () => {
      await result.current.toggle(request);
    });

    expect(request).toHaveBeenCalledTimes(1);

    await act(async () => {
      pending.resolve(SUCCESS);
      await first;
    });
  });
});
