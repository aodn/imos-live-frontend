import { Button } from '../Button';
import { clearMeasurements, useMapUIStore } from '@/store';
import { ITEM_HINT_CLASS, ITEM_LABEL_CLASS } from './styles';

export function DistanceSection() {
  const distance = useMapUIStore(s => s.measureDistance);

  return (
    <div className="w-full px-4 py-3 flex flex-col gap-y-3" aria-label="Distance measurement">
      {distance === '' ? (
        <p className={ITEM_HINT_CLASS}>Click on the map to trace a path you want to measure</p>
      ) : (
        <>
          <p className={ITEM_HINT_CLASS}>Click on the map to add to your path</p>
          <p className={ITEM_LABEL_CLASS}>
            Total distance: <span>{distance}</span>
          </p>
          <Button variant="outline" onClick={clearMeasurements} size="sm">
            clear
          </Button>
        </>
      )}
    </div>
  );
}
