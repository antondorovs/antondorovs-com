import { useCallback } from 'react';
import { drawPickupSprite, PICKUP_SPRITE_HEIGHT, PICKUP_SPRITE_WIDTH } from './drawFlight.js';
import { FEATHER_SERIES_LENGTH, MAX_SPARE_LIVES } from './flappyEngine.js';

function PickupIcon({ type, className = '', style }) {
  const paint = useCallback((canvas) => {
    const context = canvas?.getContext('2d');
    if (context) drawPickupSprite(context, type);
  }, [type]);

  return (
    <canvas className={`flappy-bird__pickup-icon ${className}`} width={PICKUP_SPRITE_WIDTH} height={PICKUP_SPRITE_HEIGHT}
      style={style} ref={paint} aria-hidden="true" />
  );
}

export function FlappyLives({ count, label }) {
  return (
    <div className="flappy-bird__life" role="status">
      <span className="flappy-bird__pickup-status">{label} {count}/{MAX_SPARE_LIVES}</span>
      {Array.from({ length: count }, (_, index) => <PickupIcon key={index} type="heart" />)}
    </div>
  );
}

export function FlappyFeathers({ streak, merging, running, label, seriesCompleteLabel }) {
  return (
    <div className="flappy-bird__feathers" role="status" data-running={running}>
      <span className="flappy-bird__pickup-status">
        {label} {streak}/{FEATHER_SERIES_LENGTH}{merging && ` ${seriesCompleteLabel}`}
      </span>
      <div className="flappy-bird__feather-row">
        {Array.from({ length: streak }, (_, index) => <PickupIcon key={index} type="feather" />)}
      </div>
      {merging && <div className="flappy-bird__feather-row flappy-bird__feather-combo" aria-hidden="true">
        {Array.from({ length: FEATHER_SERIES_LENGTH }, (_, index) => (
          <PickupIcon key={index} type="feather" className="flappy-bird__merging-feather"
            style={{ '--merge-slot': index, '--merge-delay': `${(FEATHER_SERIES_LENGTH - 1 - index) * 55}ms` }} />
        ))}
      </div>}
    </div>
  );
}
