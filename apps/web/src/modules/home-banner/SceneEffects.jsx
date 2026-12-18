import { useEffect, useRef } from 'react';
import { OceanLife } from './OceanLife.jsx';
import './SceneEffects.css';

const snow = ['fall', 'snow'];
const leaf = ['fall', 'leaf'];
const bubble = ['rise', 'bubble'];
const petal = ['fall', 'petal'];
const firefly = ['rise', 'firefly'];
const scenes = {
  underwater: [bubble, bubble, bubble],
  winter: [snow, snow, snow, snow, snow, snow],
  christmas: [snow, snow, snow, snow, snow, snow],
  halloween: [['cross', 'bat'], firefly, firefly, ['cross', 'bat']],
  spring: [petal, petal, petal, petal],
  summer: [firefly, firefly, firefly, firefly],
  autumn: [leaf, leaf, leaf, leaf],
  mountain: [['cross', 'bird'], ['cross', 'bird']],
  caribbean: [['sail', 'tallship']],
  yachting: [['sail', 'yacht'], ['sail', 'yacht']],
  cycling: [['ride', 'bike']],
  motorcycling: [['ride', 'moto']],
  aviation: [['cross', 'plane'], ['rise', 'balloon']],
};

// Small two-tone silhouettes keep detail legible even at the edge of a phone screen.
const art = {
  snow: <path fill="none" stroke="currentColor" strokeWidth="2" d="M24 3v30M11 10l26 16M11 26l26-16M19 6l5 4 5-4M19 30l5-4 5 4M12 16l6-1-1-6M31 27l-1-6 6-1M12 20l6 1-1 6M31 9l-1 6 6 1" />,
  leaf: <><path fill="#ba5d26" d="m24 2 4 9 5-4-1 9 9-2-4 7 4 2-13 5-3-1-2 7-2-1 2-7-12-3 3-3-7-7 10 2-1-8 6 5z"/><path stroke="#f4bb60" fill="none" d="m24 7-1 20m0-6 9-6m-9 7-8-5"/></>,
  petal: <path fill="#e8a5b8" stroke="#a76583" strokeWidth=".8" d="M10 26C9 15 17 5 31 5l-1 5 5-1c-1 11-13 19-25 17Z"/>,
  bubble: <><circle cx="24" cy="18" r="12" fill="#8ce3ee" fillOpacity=".13" stroke="#8ce3ee" strokeWidth="1.2"/><path d="M16 15q1-5 6-6" fill="none" stroke="#e1ffff" strokeLinecap="round" strokeWidth="2"/></>,
  bat: <path fill="#ad95cf" d="M1 6Q13 7 20 15L21 10L24 13L27 10L28 15Q36 7 47 6Q40 11 43 20Q34 17 34 24Q26 21 24 30Q21 21 14 24Q14 17 5 20Q8 11 1 6Z" />,
  firefly: <><circle cx="24" cy="18" r="8" fill="#e8af25" fillOpacity=".22"/><circle cx="24" cy="18" r="3.2" fill="#ecb51b"/></>,
  bird: <path fill="currentColor" d="M1 10q12 2 21 10 12-9 25-10-12 5-22 15l-4-1Q11 15 1 10Z"/>,
  yacht: <><path fill="#f6ede0" stroke="currentColor" strokeWidth="1.2" d="M25 3v21H9ZM28 8l9 16h-9Z"/><path fill="currentColor" d="M4 26h39l-7 6H13Z"/></>,
  tallship: <><path stroke="currentColor" strokeWidth="1.6" d="M14 9v19M25 3v26M35 11v16"/><path fill="#e5c393" d="M8 10h12l-1 6H9Zm-2 8h15l-1 6H8ZM20 5h11l-1 6h-9Zm-1 8h13l-1 6H20Zm1 8h12l-1 5H21Zm12-8h8l-1 10h-7Z"/><path fill="currentColor" d="m2 24 9 3h24l11-7-8 12H12Z"/></>,
  bike: <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><circle cx="11" cy="25" r="8"/><circle cx="37" cy="25" r="8"/><path d="m11 25 9-14 5 14H11l21-11 5 11-6-18h6q5 0 1 4M15 10h8"/></g>,
  moto: <><g fill="none" stroke="currentColor" strokeWidth="3"><circle cx="10" cy="25" r="7"/><circle cx="37" cy="25" r="7"/><path d="m37 25-6-16-5-2"/></g><path fill="currentColor" d="m4 13 11 2 3 2 5-5 8 1-7 14H13l-4-7Z"/></>,
  plane: <path fill="currentColor" d="m3 16 13 1-7-13 5 1 14 12 13 1q9 3 0 5l-14-1-13 8-5-1 9-9-12-1-4 3-2-1 3-5-3-5 2-1Z"/>,
  balloon: <><path fill="#cb7f52" d="M24 2c-13 0-16 12-8 20l5 5h6l5-5C40 14 37 2 24 2Z"/><path fill="#f1d0a1" d="M24 2c-6 5-6 15-1 25h2c5-12 5-21-1-25Z"/><path stroke="currentColor" fill="none" d="m20 26 2 5h4l2-5"/><path fill="currentColor" d="M21 30h6v4h-6z"/></>,
};

export default function SceneEffects({ scene }) {
  const layer = useRef(null);
  useEffect(() => {
    if (scene !== 'winter' && scene !== 'christmas') return;
    function popSnow(event) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (const flake of layer.current.children) {
        const box = flake.getBoundingClientRect();
        if (event.clientX < box.left - 4 || event.clientX > box.right + 4 ||
            event.clientY < box.top - 4 || event.clientY > box.bottom + 4) continue;
        flake.firstElementChild.animate([
          { scale: '1', opacity: 1 }, { scale: '1.8', opacity: 0, offset: .22 },
          { scale: '.5', opacity: 0, offset: .92 }, { scale: '1', opacity: 1 },
        ], { duration: 1500 });
      }
    }
    document.addEventListener('pointerdown', popSnow, { passive: true });
    return () => document.removeEventListener('pointerdown', popSnow);
  }, [scene]);

  return (
    <div ref={layer} className="scene-effects" aria-hidden="true">
      {scene === 'underwater' && <OceanLife />}
      {scenes[scene].map(([motion, motif], index) => (
        <span key={index} className={`scene-effects__item scene-effects__item--${motion}`}
          style={{ '--slot': `${(13 + index * 29) % 97}%`, '--lane': `${22 + (index * 23) % 52}%`,
            '--duration': `${(motion === 'fall' ? 14 : 31) + index * 3}s`,
            '--delay': `-${5 + index * 7}s`, '--size': `${16 + (index % 3) * 5}px` }}>
          <svg viewBox="0 0 48 36" focusable="false">{art[motif]}</svg>
        </span>
      ))}
    </div>
  );
}
