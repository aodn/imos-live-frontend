// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RulerIcon } from '../Icons';
import { useMapUIStore } from '@/store';
import { FeaturesMenu } from './FeaturesMenu';

describe('FeaturesMenu measure distance panel', () => {
  afterEach(() => {
    cleanup();
    useMapUIStore.setState({ distanceMeasurementEnabled: false, measureDistance: '' });
  });

  it('opens the panel and enables the tool, then closes and disables it', () => {
    render(<FeaturesMenu features={[{ icon: RulerIcon, label: 'Measure distance' }]} />);

    fireEvent.click(screen.getByRole('menuitem', { name: 'Measure distance' }));
    expect(useMapUIStore.getState().distanceMeasurementEnabled).toBe(true);
    expect(screen.getByLabelText('Distance measurement')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Close Measure distance' }));
    expect(useMapUIStore.getState().distanceMeasurementEnabled).toBe(false);
    expect(screen.queryByLabelText('Distance measurement')).toBeNull();
  });

  it('clears the path from the panel', () => {
    useMapUIStore.setState({ distanceMeasurementEnabled: true, measureDistance: '12.00 km' });
    render(<FeaturesMenu features={[{ icon: RulerIcon, label: 'Measure distance' }]} />);

    fireEvent.click(screen.getByRole('button', { name: 'clear' }));
    expect(useMapUIStore.getState().measureDistance).toBe('');
  });
});

describe('FeaturesMenu outside click', () => {
  afterEach(() => {
    cleanup();
    useMapUIStore.setState({ distanceMeasurementEnabled: false, measureDistance: '' });
  });

  const features = [
    { icon: RulerIcon, label: 'Timezone' as const },
    { icon: RulerIcon, label: 'Measure distance' as const },
  ];

  it('closes an open panel on outside mousedown, not on inside mousedown', () => {
    render(<FeaturesMenu features={features} />);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Timezone' }));

    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).not.toBeNull();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps the measure panel open on outside mousedown', () => {
    render(<FeaturesMenu features={features} />);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Measure distance' }));

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('dialog')).not.toBeNull();
    expect(useMapUIStore.getState().distanceMeasurementEnabled).toBe(true);
  });
});
