import { describe, expect, it } from 'vitest';
import { ISOBATH_LINE_CONFIG } from './layers';

// Minimal evaluator for the `all` / comparison / `get` expressions used by the isobath filter.
type Expr = unknown;
function evaluate(expr: Expr, props: Record<string, number>): unknown {
  if (!Array.isArray(expr)) return expr;
  const [op, ...args] = expr as [string, ...Expr[]];
  if (op === 'get') return props[args[0] as string];
  if (op === 'all') return args.every(a => evaluate(a, props));
  const [a, b] = args.map(x => evaluate(x, props)) as number[];
  if (op === '>') return a > b;
  if (op === '<') return a < b;
  if (op === '!=') return a !== b;
  throw new Error(`Unsupported operator: ${op}`);
}

const isDrawn = (depth: number) =>
  evaluate(ISOBATH_LINE_CONFIG.filter, { min_depth: depth }) as boolean;

describe('ISOBATH_LINE_CONFIG filter', () => {
  it.each([200, 500, 1000, 2000])('draws the %i m contour', depth => {
    expect(isDrawn(depth)).toBe(true);
  });

  it('hides the 600 m contour', () => {
    expect(isDrawn(600)).toBe(false);
  });

  it.each([0, 3000, 4000])('hides the %i m contour', depth => {
    expect(isDrawn(depth)).toBe(false);
  });
});
