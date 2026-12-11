// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Drawer, type DrawerProps } from './Drawer';

// jsdom has no layout, so the content height and ResizeObserver are faked.
let contentHeight = 0;
let notifyResize: () => void = () => {};

class FakeResizeObserver {
  constructor(private readonly cb: ResizeObserverCallback) {}
  observe() {
    notifyResize = () => this.cb([], this as unknown as ResizeObserver);
  }
  disconnect() {}
  unobserve() {}
}

const WINDOW_HEIGHT = 1000;
// Wrapper padding (py-4 = 16 + 16) and the drawer's border-t (1px) added to the content height.
const CHROME = 33;

function renderDrawer(props: Partial<DrawerProps> = {}) {
  const base: DrawerProps = {
    direction: 'bottom',
    snapPoints: ['60%'],
    isOpen: true,
    closeDrawer: () => {},
    fitContent: true,
    children: <div>content</div>,
  };
  const view = render(<Drawer {...base} {...props} />);
  const drawer = () => view.container.querySelector<HTMLElement>('div.fixed.z-50')!;
  return {
    ...view,
    drawer,
    rerenderWith: (p: Partial<DrawerProps>) =>
      view.rerender(<Drawer {...base} {...props} {...p} />),
  };
}

describe('Drawer fitContent', () => {
  beforeEach(() => {
    contentHeight = 0;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.stubGlobal('innerHeight', WINDOW_HEIGHT);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => contentHeight);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      el =>
        ({
          paddingTop: el.className.includes('overflow-auto') ? '16px' : '0px',
          paddingBottom: el.className.includes('overflow-auto') ? '16px' : '0px',
          borderTopWidth: el.className.includes('z-50') ? '1px' : '0px',
          borderBottomWidth: '0px',
        }) as CSSStyleDeclaration,
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('sizes to the content plus padding and border when smaller than the cap', () => {
    contentHeight = 300;
    const { drawer } = renderDrawer();
    expect(drawer().style.height).toBe(`${300 + CHROME}px`);
  });

  it('caps the height at the first snap point when the content is taller', () => {
    contentHeight = 900;
    const { drawer } = renderDrawer();
    expect(drawer().style.height).toBe('600px');
  });

  it('follows content size changes', () => {
    contentHeight = 300;
    const { drawer } = renderDrawer();
    contentHeight = 400;
    act(() => notifyResize());
    expect(drawer().style.height).toBe(`${400 + CHROME}px`);
  });

  it('uses the snap point when fitContent is off', () => {
    contentHeight = 300;
    const { drawer } = renderDrawer({ fitContent: false });
    expect(drawer().style.height).toBe('600px');
  });

  it('does not reuse a size measured while closed', () => {
    const { drawer, rerenderWith } = renderDrawer({ isOpen: false });
    expect(drawer().style.height).toBe('0px');
    contentHeight = 300;
    rerenderWith({ isOpen: true });
    expect(drawer().style.height).toBe(`${300 + CHROME}px`);
    expect(screen.getByText('content')).toBeTruthy();
  });
});
