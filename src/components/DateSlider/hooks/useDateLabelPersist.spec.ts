// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StrictMode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { useDateLabelPersist } from './useDateLabelPersist';
import { TIMING } from '../constants';

describe('useDateLabelPersist', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('starts hidden by default', () => {
    const { result } = renderHook(() => useDateLabelPersist(false, undefined, false));
    expect(result.current.showDateLabel).toBe(false);
  });

  it('shows the label briefly when a label is supplied, then hides it', () => {
    const { result } = renderHook(() => useDateLabelPersist(false, 'May 29', false));
    expect(result.current.showDateLabel).toBe(false);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.showDateLabel).toBe(true);
    act(() => {
      vi.advanceTimersByTime(TIMING.LABEL_PERSISTENCE);
    });
    expect(result.current.showDateLabel).toBe(false);
  });

  it('stays hidden when handleLabelPersistent is true (handled by parent)', () => {
    // When persistent, this hook does nothing — the parent handles visibility.
    const { result } = renderHook(() => useDateLabelPersist(false, 'May 29', true));
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.showDateLabel).toBe(false);
  });

  it('clears immediately when immediateDisappear flips to true', () => {
    const { result, rerender } = renderHook(
      ({ immediate, label }) => useDateLabelPersist(immediate, label, false),
      { initialProps: { immediate: false, label: 'May 29' as string | undefined } },
    );
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.showDateLabel).toBe(true);
    act(() => {
      rerender({ immediate: true, label: 'May 29' });
    });
    expect(result.current.showDateLabel).toBe(false);
  });

  it('never shows the label after a change when duration is 0', () => {
    const { result } = renderHook(() => useDateLabelPersist(false, 'May 29', false, 0));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.showDateLabel).toBe(false);
  });

  it('hides the label after a custom duration', () => {
    const { result } = renderHook(() => useDateLabelPersist(false, 'May 29', false, 300));
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.showDateLabel).toBe(true);
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(result.current.showDateLabel).toBe(false);
  });

  it('does not show the label when persistence ends without a label change', () => {
    const { result, rerender } = renderHook(
      ({ persistent }) => useDateLabelPersist(false, 'May 29', persistent, 1500),
      { initialProps: { persistent: true } },
    );
    // Hover ends: persistent flips to false, label text is unchanged
    rerender({ persistent: false });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.showDateLabel).toBe(false);
  });

  it('shows the label when it changes after persistence ended', () => {
    const { result, rerender } = renderHook(
      ({ persistent, label }) => useDateLabelPersist(false, label, persistent, 1500),
      { initialProps: { persistent: true, label: 'May 29' } },
    );
    rerender({ persistent: false, label: 'May 29' });
    rerender({ persistent: false, label: 'May 30' });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.showDateLabel).toBe(true);
  });

  it('shows the initial label under StrictMode double-invoked effects', () => {
    const { result } = renderHook(() => useDateLabelPersist(false, 'May 29', false), {
      wrapper: StrictMode,
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.showDateLabel).toBe(true);
  });
});
