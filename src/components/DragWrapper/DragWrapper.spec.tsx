// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DragWrapper, type DragWrapperProps } from './DragWrapper';

// jsdom has no layout, so element sizes and ResizeObserver are faked.
const sizes = new Map<Element, { width: number; height: number }>();
const observers = new Map<Element, () => void>();

class FakeResizeObserver {
  constructor(private readonly cb: ResizeObserverCallback) {}
  observe(el: Element) {
    observers.set(el, () =>
      this.cb([{ target: el } as ResizeObserverEntry], this as unknown as ResizeObserver),
    );
  }
  disconnect() {}
  unobserve() {}
}

function setSize(el: Element, width: number, height: number) {
  sizes.set(el, { width, height });
}

// Change an element's size and let the debounced resize handler run.
function resize(el: Element, width: number, height: number) {
  setSize(el, width, height);
  act(() => {
    observers.get(el)?.();
    vi.advanceTimersByTime(250);
  });
}

function position(el: HTMLElement) {
  const match = el.style.transform.match(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/);
  return match ? { x: Number(match[1]), y: Number(match[2]) } : null;
}

function renderWrapper(
  props: Partial<DragWrapperProps>,
  parentSize: [number, number],
  targetSize: [number, number],
) {
  render(
    <div data-testid="parent">
      <DragWrapper boundary="parent" initialPosition={{ x: 0, y: 8 }} {...props}>
        <div data-testid="child" />
      </DragWrapper>
    </div>,
  );
  const parent = screen.getByTestId('parent');
  const target = screen.getByTestId('child').parentElement as HTMLElement;
  // First measure ran with no sizes; give it sizes and re-measure.
  setSize(parent, ...parentSize);
  resize(target, ...targetSize);
  return { parent, target };
}

describe('DragWrapper keepAnchored', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const { width, height } = sizes.get(this) ?? { width: 0, height: 0 };
      return {
        width,
        height,
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: width,
        bottom: height,
        toJSON() {},
      } as DOMRect;
    });
  });

  afterEach(() => {
    cleanup();
    sizes.clear();
    observers.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts at the bottom centre', () => {
    const { target } = renderWrapper(
      { relative: 'bottomCenter', keepAnchored: true },
      [1000, 600],
      [400, 56],
    );
    expect(position(target)).toEqual({ x: 300, y: 536 });
  });

  it('re-centres when the element or its parent resizes', () => {
    const { parent, target } = renderWrapper(
      { relative: 'bottomCenter', keepAnchored: true },
      [1000, 600],
      [400, 56],
    );

    resize(target, 200, 56);
    expect(position(target)).toEqual({ x: 400, y: 536 });

    resize(parent, 800, 500);
    expect(position(target)).toEqual({ x: 300, y: 436 });
  });

  it('re-anchors corner anchors too', () => {
    const { parent, target } = renderWrapper(
      { relative: 'bottomRight', keepAnchored: true, initialPosition: { x: 16, y: 8 } },
      [1000, 600],
      [400, 56],
    );
    expect(position(target)).toEqual({ x: 584, y: 536 });

    resize(parent, 800, 600);
    expect(position(target)).toEqual({ x: 384, y: 536 });
  });

  it('stops re-anchoring once the user drags it', () => {
    const { parent, target } = renderWrapper(
      { relative: 'bottomCenter', keepAnchored: true },
      [1000, 600],
      [400, 56],
    );

    fireEvent.mouseDown(target, { clientX: 500, clientY: 560 });
    fireEvent.mouseMove(document, { clientX: 400, clientY: 460 });
    fireEvent.mouseUp(document);
    expect(position(target)).toEqual({ x: 200, y: 436 });

    resize(parent, 900, 600);
    expect(position(target)).toEqual({ x: 200, y: 436 });
  });

  it('only clamps when keepAnchored is off', () => {
    const { target } = renderWrapper({ relative: 'bottomCenter' }, [1000, 600], [400, 56]);

    resize(target, 200, 56);
    expect(position(target)).toEqual({ x: 300, y: 536 });
  });

  it('settles at the clamped anchor when the element is wider than its parent', () => {
    const { target } = renderWrapper(
      { relative: 'bottomCenter', keepAnchored: true },
      [1000, 600],
      [400, 56],
    );

    // Fail fast instead of hanging if the re-anchor effect loops.
    let writes = 0;
    let transform = target.style.transform;
    Object.defineProperty(target.style, 'transform', {
      configurable: true,
      get: () => transform,
      set: (value: string) => {
        if (++writes > 20) throw new Error('re-anchor loop');
        transform = value;
      },
    });

    resize(target, 1200, 56);
    expect(position(target)).toEqual({ x: 0, y: 536 });
  });
});
