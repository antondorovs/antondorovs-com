import { useLayoutEffect, useRef } from 'react';

function Wheels({ radius, bicycle }) {
  const wheels = useRef(null);
  useLayoutEffect(() => {
    const group = wheels.current;
    const route = group.closest('.scene-route');
    // Match wheel circumference to the real distance travelled across this viewport.
    const setSpin = () => {
      const width = route.offsetWidth;
      const distance = window.innerWidth + 1.1 * width;
      const seconds = Number(route.style.getPropertyValue('--seconds'));
      group.style.setProperty('--turn', (2 * Math.PI * radius * width / 164 * seconds / distance) + 's');
    };
    const size = new ResizeObserver(setSpin);
    size.observe(route);
    window.addEventListener('resize', setSpin);
    setSpin();
    return () => {
      size.disconnect();
      window.removeEventListener('resize', setSpin);
    };
  }, [radius]);
  return <g ref={wheels}>
    {[36,128].map(x=><g key={x} transform={'translate('+x+' '+(114-radius)+')'}>
      <circle r={radius} stroke="#26313a" strokeWidth={bicycle ? 4 : 10} fill="none" />
      <circle r={radius-3} stroke="#b5c3c5" strokeWidth="2" fill="none"/>
      <g className="road-wheel" stroke={bicycle?'#849596':'#a9adb0'} strokeWidth={bicycle ? 1 : 3}>
        {Array.from({length:bicycle?7:3},(_,i)=><path key={i} d={'M0 '+(radius-4)+'V'+(4-radius)} transform={'rotate('+(i*180/(bicycle?7:3))+')'}/>)}
      </g>
      <circle r={bicycle ? 3 : 7} fill="#596470"/>
    </g>)}
  </g>;
}

// Solve the knee position from the two leg lengths at each point on the crank.
function pedalCycle(phase) {
  const frames = [];
  for (let i=0; i<=32; i++) {
    const angle = Math.PI * (i / 16 + phase);
    const x = 78 + Math.cos(angle) * 10;
    const y = 85 + Math.sin(angle) * 10;
    const dx = x - 69, dy = y - 47;
    const bend = Math.sqrt(26**2 / (dx*dx + dy*dy) - .25);
    const knee = [65 + dx/2 + dy*bend, 47 + dy/2 - dx*bend];
    frames.push({
      thigh: [65,47,...knee], shin: [...knee,x-4,y], shoe: [x-5,y,x+5,y],
      crank: [78,85,x,y],
    });
  }
  return (part) => frames.map(frame=>'M'+frame[part].map(n=>n.toFixed(2)).join(' '));
}
const pedalPaths = [pedalCycle(0),pedalCycle(1)];

function Pedals({ far = false }) {
  const frames = pedalPaths[far?1:0];
  function segment(part, color, width) {
    const cycle = frames(part);
    return <path d={cycle[0]} stroke={color} strokeWidth={width}>
      <animate attributeName="d" values={cycle.join(';')} dur="1.05s" repeatCount="indefinite" />
    </path>;
  }
  return <g fill="none" strokeLinecap="round">
    {segment('crank','#555b64',3)}
    {segment('thigh',far?'#132538':'#254259',10)}
    {segment('shin',far?'#b27552':'#e8ad83',7)}
    {segment('shoe','#23303a',5)}
  </g>;
}

export function Bicycle({ trail = false }) {
  const paint = trail ? '#39795f' : '#bf4432';
  return <svg viewBox="0 0 164 119">
    <Wheels radius={29} bicycle={!trail}/>
    <Pedals far/>
    <g strokeLinecap="round" fill="none" strokeLinejoin="round">
      <path stroke="#34404e" strokeWidth="3" d="M36 82L78 76A9 9 0 1 1 78 94L36 88Z"/>
      <path d={trail?'M36 85L66 63L111 50L78 85H36L64 58M128 85L109 42':'M36 85L65 55L111 55L78 85H36M128 85L108 41'} stroke={paint} strokeWidth="4.5"/>
      <path d="M78 85L61 48" stroke={paint} strokeWidth="4"/>
      <path d="M54 48H70M108 41H119" stroke="#27323c" strokeWidth="4"/>
      {trail ? <path d="M113 59L122 76M70 62L85 76" stroke="#cf9531" strokeWidth="5"/> :
        <path d="M117 41Q132 44 120 54H115" stroke="#683c30" strokeWidth="3.8"/>}
    </g>
    <circle cx="78" cy="85" r="9" fill="#dad3c0" stroke="#444c50" strokeWidth="2"/>
    <Pedals/>
    <path d="M60 44L83 24Q96 17 102 28L80 47L69 51Z" fill={trail?'#cb7622':'#226190'}/>
    <path d="M76 30L82 42" stroke="#f8d985" strokeWidth="5"/>
    <path d="M95 29L102 44L119 43" fill="none" stroke="#e7a87e" strokeWidth="6" strokeLinecap="round" />
    <path d="M90 30L99 25L104 35L95 38" fill="#284459"/>
    <circle cx="108" cy="19" r="10" fill="#dea077"/>
    <path d="M96 21Q94 7 106 6Q119 5 122 16L109 15L101 22Z" fill={trail?'#233441':'#d85128'}/>
    <path d="M109 19L118 18" stroke="#263342" strokeWidth="4"/>
    <path d="M98 15L110 9" stroke="#eee4c8" strokeWidth="2"/>
  </svg>;
}

export function Motorcycle({ touring = false }) {
  const paint = touring ? '#ffc75a' : '#e54d32';
  return <svg viewBox="0 0 164 121">
    <Wheels radius={20}/>
    <path d="M36 94L74 91L114 55L128 95M110 51L121 48" stroke="#b9c7ce" strokeWidth="6" fill="none"/>
    <path d="M35 61L11 51L53 56L74 71L106 70L99 99L68 102L55 74Z" fill="#495261"/>
    <path d="M31 95L84 92L97 75" stroke="#d6dde1" strokeWidth="6" fill="none"/>
    <path d="M16 52L52 57L66 67L88 59Q108 53 114 69L96 81L69 75Z" fill={paint}/>
    <path d="M68 81H89V98H68Z" fill="#202b36"/>
    <path d="M69 83H86M69 88H85M69 93H83" stroke="#a0adb2" strokeWidth="2"/>
    {touring ? <>
      <path d="M11 53H45V78H11ZM111 53L108 33L118 33L128 58Z" fill="#697984" stroke="#d5e6ea" strokeWidth="2"/>
      <rect x="11" y="61" width="34" height="4" fill="#ee9945"/>
      <circle cx="124" cy="57" r="7" fill="#ffe6a9"/>
    </> : <>
      <path d="M111 68L103 49L122 44L142 60L115 72L100 102H65Z" fill={paint}/>
      <path d="M121 43L130 56H115L108 38Z" fill="#69a1bc"/>
      <path d="M128 56L141 59L127 64Z" fill="#ffebac"/>
    </>}
    <path d="M57 59L81 34L98 37L81 59Z" fill="#24374c" stroke={paint} strokeWidth="3"/>
    <path d="M64 59L84 68L71 87H82M88 37L95 54H114" stroke="#243140" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="92" cy="25" r="14" fill={paint}/>
    <path d="M88 20L107 19L106 29L96 31Z" fill="#233445"/>
    <path d="M92 23H103" stroke="#a7dce7" strokeWidth="2"/>
  </svg>;
}
