// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { generateScales, getTotalScales } from '../utils';
import { dateFormat } from '../../DateSelectionBar/renderProps';
import { ScalesUnitLabels } from './ScalesUnitLabels';

describe('ScalesUnitLabels', () => {
  afterEach(cleanup);

  it('shows the current year in month view when the end label is hidden', () => {
    const start = new Date(Date.UTC(2024, 0, 1));
    const end = new Date(Date.UTC(2026, 10, 29));
    const { scales } = generateScales(start, end, 'month', getTotalScales(start, end, 'month'));

    render(
      <ScalesUnitLabels
        scales={scales}
        trackWidth={1000}
        withEndLabel={false}
        dateFormat={dateFormat}
        timeUnit="month"
      />,
    );

    expect(screen.getByText('2024')).toBeTruthy();
    expect(screen.getByText('2025')).toBeTruthy();
    expect(screen.getByText('2026')).toBeTruthy();
  });

  it('hides labels closer than minDistance pixels apart', () => {
    const start = new Date(Date.UTC(2024, 0, 1));
    const end = new Date(Date.UTC(2026, 10, 29));
    const { scales } = generateScales(start, end, 'month', getTotalScales(start, end, 'month'));

    // ~35 months over 100px puts yearly labels ~34px apart, under the 40px minimum
    render(
      <ScalesUnitLabels
        scales={scales}
        trackWidth={100}
        dateFormat={dateFormat}
        timeUnit="month"
      />,
    );

    expect(screen.queryByText('2024')).toBeNull();
    expect(screen.queryByText('2025')).toBeNull();
    expect(screen.getByText('2026')).toBeTruthy();
  });
});
