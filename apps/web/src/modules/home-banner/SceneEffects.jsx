import { useEffect, useRef, useSyncExternalStore } from 'react';
import { OceanLife } from './OceanLife.jsx';
import { Seasons } from './Seasons.jsx';
import { Transport } from './Transport.jsx';
import { Particles } from './Particles.jsx';
import './SceneEffects.css';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(listener) {
  reduced.addEventListener('change', listener);
  return () => reduced.removeEventListener('change', listener);
}

// The layer never intercepts text selection, links, scrolling or taps on site controls.
function reactToPointer(layer, event) {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('a,button,input,select,textarea,[role="dialog"],header')) return;
  let closest;
  let distance = Infinity;
  for (const item of layer.querySelectorAll('[data-response]')) {
    const box = item.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > window.innerHeight) continue;
    const dx = Math.abs(event.clientX - box.x - box.width / 2);
    const dy = Math.abs(event.clientY - box.y - box.height / 2);
    const slop = event.pointerType === 'touch' ? 13 : 5;
    if (dx > box.width / 2 + slop || dy > box.height / 2 + slop || dx + dy >= distance) continue;
    if (getComputedStyle(item).visibility === 'hidden') continue;
    closest = item;
    distance = dx + dy;
  }
  if (!closest) return;

  if (closest.dataset.response === 'flee') {
    const route = closest.closest('.scene-route');
    const flight = route.getAnimations()[0];
    if (!flight || flight.playbackRate !== 1) return;
    flight.updatePlaybackRate(5);
    for (const part of closest.getAnimations({ subtree: true })) {
      part.updatePlaybackRate(2);
    }
    return;
  }

  const particle = closest.closest('.scene-particle');
  if (particle.classList.contains('is-popped')) return;
  particle.classList.add('is-popped');
  // Reenter at the edge of the viewport, never reappear at the click position.
  const reset = () => {
    const drift = particle.getAnimations()[0];
    if (drift) {
      const { delay, duration } = drift.effect.getTiming();
      drift.currentTime = delay + duration * Math.ceil((drift.currentTime - delay) / duration);
    }
    particle.classList.remove('is-popped');
  };
  closest.addEventListener('animationend', reset, { once: true });
}

export default function SceneEffects({ scene }) {
  const layer = useRef(null);
  const minimal = useSyncExternalStore(subscribe, () => reduced.matches, () => true);
  useEffect(() => {
    if (minimal) return;
    const root = layer.current;
    const onPress = event => reactToPointer(root, event);
    const pause = () => {
      for (const animation of root.getAnimations({ subtree: true })) {
        if (document.hidden) animation.pause();
        else if (animation.playState === 'paused') animation.play();
      }
    };
    document.addEventListener('pointerdown', onPress, { passive: true });
    document.addEventListener('visibilitychange', pause);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [minimal]);
  if (minimal) return null;
  return (
    <div ref={layer} className="scene-effects" aria-hidden="true">
      <Particles scene={scene} />
      {scene === 'underwater' ? <OceanLife /> : <Seasons scene={scene} />}
      <Transport scene={scene} />
    </div>
  );
}
