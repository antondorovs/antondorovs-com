import valley from '../../assets/games/flappy-bird/river-valley.webp';
import waterfall from '../../assets/games/flappy-bird/waterfall.webp';
import gorge from '../../assets/games/flappy-bird/gorge.webp';
import { SCENERY_FADE_SECONDS } from './flappyAmbience.js';

const CLOUDS = [
  [14, 15, 3.3, 94, -55],
  [27, 19, 3.8, 108, -78],
  [36, 13, 2.5, 122, -102],
];

// Coordinates are percentages of the waterfall artwork, including on narrow fields.
const WATER_STREAMS = [
  [34.2, 56.5, 8.5, -0.8], [41.2, 57, 11, -2.2], [45.3, 55, 10.5, -0.2],
  [50.7, 43, 8.5, -1.5], [55.2, 41, 10, -2.5], [60.5, 26.5, 7, -1.3],
  [63.8, 51, 23, -0.5], [66.4, 44, 32, -2.6], [69, 39, 30, -1.6],
  [73.7, 39, 33, -0.4], [76.6, 34, 41, -1.8], [79.8, 31, 42, -2.5],
  [82.8, 28, 15, -0.9], [85, 47, 21, -1.3],
];

const LEAVES = [
  [21, 0.65, 23, -4, '#ba9569'], [33, 0.52, 28, -23, '#9c9a6b'],
  [43, 0.46, 24, -15, '#b1836e'], [56, 0.58, 27, -13, '#a49b70'],
  [63, 0.46, 20, -7, '#c29970'], [74, 0.58, 25, -19, '#9a936a'],
];

const SCENES = [
  { id: 'valley', image: valley, detail: 'cloud', positions: CLOUDS.map(([y, width, height, duration, delay]) => ({
    top: `${y}%`, width: `${width}%`, height: `${height}%`, '--duration': `${duration}s`, '--delay': `${delay}s`,
  })) },
  { id: 'waterfall', image: waterfall, detail: 'stream', positions: WATER_STREAMS.map(([x, y, height, delay]) => ({
    left: `${x}%`, top: `${y}%`, height: `${height}%`, '--delay': `${delay}s`,
  })) },
  { id: 'gorge', image: gorge, detail: 'leaf', positions: LEAVES.map(([y, size, duration, delay, color]) => ({
    top: `${y}%`, '--size': `${size}cqw`, '--duration': `${duration}s`, '--delay': `${delay}s`, '--leaf-color': color,
  })) },
];

export function FlappyScenery({ region, running }) {
  return (
    <div className="flappy-bird__scenery" data-region={region} aria-hidden="true"
      style={{ '--flappy-scene-fade': `${SCENERY_FADE_SECONDS}s` }}>
      {SCENES.map(({ id, image, detail, positions }) => (
        <div key={id} className="flappy-bird__scene" data-scene={id} data-moving={running && id === region}>
          <div className="flappy-bird__artboard">
            <img className="flappy-bird__art" src={image} alt="" draggable={false} />
            <div className="flappy-bird__backdrop-motion">
              {positions.map((style, index) => (
                <span className={`flappy-bird__${detail}`} key={index} style={style} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
