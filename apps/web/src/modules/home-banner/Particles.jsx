import { useState } from 'react';
import './Particles.css';

const weather = {
  winter: { kind: 'snow', size: 19, seconds: 29 },
  christmas: { kind: 'snow', size: 21, seconds: 29 },
  spring: { kind: 'petal', size: 17, seconds: 28 },
  summer: { kind: 'fluff', size: 16, seconds: 32 },
  autumn: { kind: 'maple', size: 19, seconds: 28 },
};

const sprites = {
  bubble: <>
    <circle cx="24" cy="18" r="12" fill="#8ce3ee" fillOpacity=".13" stroke="#8ce3ee" strokeWidth="1.2"/>
    <path d="M16 15q1-5 6-6" fill="none" stroke="#e1ffff" strokeLinecap="round" strokeWidth="2"/>
  </>,
  snow: <g stroke="#faffff" strokeWidth="1.85" strokeLinecap="round" fill="none">
    {[0,60,120,180,240,300].map(angle=><path key={angle} transform={'rotate(' + angle + ' 16 16)'} d="M16 16V2m-4 3 4 4 4-4m-8 9 4-3 4 3"/>)}
  </g>,
  petal: <>
    <path d="M5 27C2 14 11 4 25 3l-2 5 6-1Q28 25 5 27Z" fill="#ffa9c4" stroke="#e8809f"/>
    <path d="M6 26Q11 11 23 8Q13 15 6 26" fill="#fff1ee"/>
  </>,
  fluff: <g stroke="#fffff6" strokeLinecap="round" fill="none">
    {Array.from({length:15},(_,i)=><path key={i} d="M16 19Q13 10 16 4" transform={'rotate('+(i*21)+' 16 17)'} strokeWidth="1.3"/>)}
    <path d="M10 29Q16 26 16 15" stroke="#bb914a" strokeWidth="1.4"/>
  </g>,
  maple: <>
    <path fill="currentColor" d="M14 29L15 23L6 24L7 21L0 14L5 13L5 8L12 12L10 4L14 6L17 0L20 6L24 4L21 13L29 8L28 13L32 15L24 21L25 24L17 23L16 31Z"/>
    <path stroke="#ffd178" d="M16 25L17 6M16 20L7 14M16 20L26 14" />
  </>,
  birch: <>
    <path d="M6 26Q1 13 11 9L10 6L17 6L26 1L26 11L28 13L25 18L26 20Q21 29 6 26" fill="#e6ab23" stroke="#c88219"/>
    <path d="M2 31L23 6M7 25L9 14M11 21L21 20M14 17L16 9" fill="none" stroke="#fff096" />
  </>,
};

// Keep the reading column quiet. On each pass switch edges when out of view.
function Particle({ kind, size, seconds, second = false }) {
  const [turn, setTurn] = useState(0);
  const type = kind === 'maple' && turn % 2 ? 'birch' : kind;
  const rising = kind === 'fluff';
  const slot = [9, 82, 16, 91][turn % 4];
  return (
    <span className={'scene-particle dust--' + type + (rising ? ' dust--up' : '')}
      onAnimationIteration={() => setTurn(n => (n + 1) % 4)}
      style={{
        left: (second ? 100 - slot : slot) + '%', width: (second ? size - 4 : size) + 'px',
        color: turn < 2 ? '#bc3826' : '#da671c',
        animationDuration: seconds + 's', animationDelay: second ? '-21s' : '-7s',
        '--drift': second ? '-14px' : '14px',
        '--tilt': rising ? '10deg' : '170deg',
      }}>
      <span className="particle-face" data-response="burst">
        <svg viewBox="0 0 32 32">{sprites[type]}</svg>
      </span>
    </span>
  );
}

// The columns in each lane fall and burst together.
const streams = [
  ['A7/10', '1:0F79+1', '09B17E', '8D01/4', '5:117'],
  ['09A1E0', '01A5/0', 'C0+17', '1/3B90F', '021F1'],
  ['B70:1', 'E71:00B', 'A110/7', '41+E9', 'F007/1'],
  ['7F1/09', '91/0C112', 'E2:01', '0A5/1B', '11+C0'],
];
function CodeStream({ lane }) {
  const [turn, setTurn] = useState(0);
  const columns = streams[(lane + turn) % streams.length];
  return (
    <span className="scene-particle matrix-stream"
      onAnimationIteration={() => setTurn(n => (n + 1) % streams.length)}
      style={{ animationDelay: -(2 + lane * 5) + 's' }}>
      {columns.map((code, index) => (
        <span className="matrix-column" key={index}>
          <span className="matrix-trail">{code.slice(0, -1).split('').join('\n')}</span>
          <span className="particle-face" data-response="burst">{code.at(-1)}</span>
        </span>
      ))}
    </span>
  );
}

export function Particles({ scene }) {
  if (scene === 'matrix') return streams.map((_, lane) => <CodeStream key={lane} lane={lane} />);
  if (scene === 'underwater') {
    // Stagger the original bubble tracks and a fourth small one near the edge.
    return [0, 1, 2, 3].map(i => (
      <span key={i} className="scene-particle dust--bubble" style={{
        left: [13, 42, 71, 91][i] + '%', width: [16, 21, 26, 17][i] + 'px',
        animationDuration: '34s', animationDelay: -(5 + 8.5 * i) + 's',
      }}>
        <span className="particle-face" data-response="burst">
          <svg viewBox="0 0 48 36">{sprites.bubble}</svg>
        </span>
      </span>
    ));
  }
  const style = weather[scene];
  if (!style) return null;
  return <>
    <Particle {...style} />
    {style.kind === 'snow' && <Particle {...style} second />}
  </>;
}
