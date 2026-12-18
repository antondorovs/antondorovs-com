import { Children, useLayoutEffect, useRef, useState } from 'react';

// Each scene owns a single sequence. Odd steps are passes, even steps are
// empty intervals. The same animation clock pauses both when the tab is hidden.
export function Passage({ children, lane, width, seconds, start = 5, pause = 24, reverse = false,
  rise = 0, motion = 'glide', flee = false, opacity = .72 }) {
  const route = useRef(null);
  const [step, setStep] = useState(0);
  const waiting = step % 2 === 0;
  const pass = Math.floor(step / 2);
  const list = Children.toArray(children);
  const actor = list[pass % list.length];
  const position = actor.props.lane ?? lane;
  const size = Math.round((actor.props.width ?? width) * .76);
  const movement = actor.props.motion ?? motion;
  const vertical = movement === 'balloon' || movement === 'web';
  const backward = !vertical && (pass % 2 ? !reverse : reverse);
  const lift = position < 0 ? 0 : (actor.props.rise ?? rise);
  const duration = waiting ? (step === 0 ? start : pause) : (actor.props.seconds ?? seconds);

  useLayoutEffect(() => {
    let frames;
    if (waiting) {
      frames = [{ opacity: 0 }, { opacity: 0 }];
    } else if (movement === 'balloon') {
      frames = [
        { transform: 'translateY(0)' },
        { transform: 'translate(24px, -54vh) rotate(6deg)' },
        { transform: 'translate(-9px, calc(-100vh - 100%)) rotate(-4deg)' },
      ];
    } else if (movement === 'web') {
      frames = [{ opacity: 0 }, { opacity, offset: .1 }, { opacity, offset: .9 }, { opacity: 0 }];
    } else {
      const edges = ['-105%', 'calc(100vw + 5%)'];
      if (backward) edges.reverse();
      frames = [
        { transform: 'translateX(' + edges[0] + ') translateY(0)' },
        { transform: 'translateX(' + edges[1] + ') translateY(' + lift + 'vh)' },
      ];
    }
    const flight = route.current.animate(frames, { duration: duration * 1000, fill: 'both' });
    flight.onfinish = () => setStep(n => n + 1);
    return () => {
      flight.onfinish = null;
      flight.cancel();
    };
  }, [step, duration, waiting, backward, lift, movement, opacity]);

  if (waiting) return <span className="scene-pause" ref={route} />;
  return (
    <span className="scene-route" ref={route} style={{
      [position < 0 ? 'bottom' : 'top']: Math.abs(position) + '%',
      left: vertical ? (pass % 2 ? '13%' : '78%') : 0,
      opacity, width: 'clamp(' + Math.round(size * .68) + 'px, ' + size / 12 + 'vw, ' + size + 'px)',
      '--direction': backward ? -1 : 1, '--seconds': duration,
    }}>
      <span className={'scene-pass scene-pass--' + movement} data-response={flee && !vertical ? 'flee' : undefined}>
        {actor}
      </span>
    </span>
  );
}
