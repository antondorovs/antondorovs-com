import { Passage } from './Passage.jsx';
import { Bicycle, Motorcycle } from './Road.jsx';
import './Transport.css';

function Ship({ brig = false }) {
  const masts = brig ? [[40,27],[79,12]] : [[28,39],[61,8],[94,25]];
  return <svg viewBox="0 0 150 126">
    <path d="M11 95L29 36L61 13L93 30L132 95M64 13L122 97M62 14L34 94" stroke="#dba866" strokeWidth="1.1" fill="none"/>
    {masts.map(([x,y],i)=><g key={x}>
      <path d={'M'+x+' 98V'+y} stroke="#8e5c31" strokeWidth="3"/>
      <path d={'M'+x+' '+y+'l-24 -1 9 4-10 4h25Z'} fill={brig?'#d85731':'#ffbd57'}/>
      {[0,1,2].map(n=><g key={n} transform={'translate('+x+' '+(y+10+n*(83-y)/3)+')'}>
        <path d="M-18 0H18" stroke="#c49660" strokeWidth="2"/>
        <path d="M-14 1H15Q7 10 15 18Q0 15 -14 19Q-21 11 -14 1" fill={brig && !i?'#d98051':'#fae0b0'}/>
        <path d="M-9 2Q-16 10 -10 17" fill="none" stroke="#c69f69" strokeWidth="2"/>
      </g>)}
    </g>)}
    <path d="M111 54L138 89H114Q108 74 111 54" fill="#fff1d1"/>
    <path d="M119 98L149 80" stroke="#bd783d" strokeWidth="3"/>
    <path d="M5 85H31L40 94Q77 99 138 90L117 113H27Z" fill="#935432" stroke="#e1a459" strokeWidth="2"/>
    <path d="M22 101H124" stroke="#ffc967" strokeWidth="4" strokeDasharray="6 5"/>
    <Wake/>
  </svg>;
}

function Wake() {
  return <path className="boat-wake" d="M4 115Q14 110 26 115T50 115T74 115T98 115T122 115T146 115" stroke="#6fbecd" strokeWidth="3" fill="none"/>;
}

function Yacht({ launch = false }) {
  return <svg viewBox={launch?'0 48 150 76':'0 0 150 126'}>
    {launch ? <>
      <path d="M28 89L41 62H80L109 88" fill="#f7faf9" stroke="#54809b" strokeWidth="2"/>
      <path d="M36 83L43 68H76L94 83Z" fill="#588ca9"/>
      <path d="M49 67V83M69 67V83" stroke="white" strokeWidth="3"/>
      <path d="M18 90H8V112H20" fill="#354464"/>
    </> : <>
      <path d="M75 95V6" stroke="#455869" strokeWidth="3"/>
      <path d="M70 10L15 84L70 81Z" fill="#fffdf4" stroke="#7597a4" strokeWidth="1.5"/>
      <path d="M80 17L127 85L80 82Z" fill="#4c92ad"/>
      <path d="M23 73L69 70M33 62L69 59" stroke="#d15d3c" strokeWidth="5"/>
    </>}
    <path d="M10 88Q82 94 146 82L119 111H29Z" fill="#f8f4e7" stroke="#497590" strokeWidth="2"/>
    <path d="M18 100H129L119 111H29Z" fill={launch?'#d76544':'#214d70'}/>
    <path d="M42 95H96" stroke="#275b77" strokeWidth="3" strokeDasharray="6"/>
    <Wake/>
  </svg>;
}

function Balloon({ color }) {
  return <svg viewBox="0 0 70 94">
    <path d="M23 64L30 80H40L47 64" stroke="#6c5844" strokeWidth="1.5" fill="none"/>
    <path d="M27 67C-19 31 7 3 35 3S89 31 43 67Z" fill={color}/>
    <path d="M28 66C0 22 23 3 35 3S70 22 42 66H38Q52 14 35 3Q18 14 32 66Z" fill="#fff1c7"/>
    <path d="M6 29H64L62 38H8Z" fill="#fff2df" opacity=".48"/>
    <path d="M26 77H44L41 89H29Z" fill="#a16733" stroke="#744321"/>
  </svg>;
}

function Aircraft({ helicopter = false }) {
  return <svg viewBox="0 0 182 82">
    {helicopter ? <>
      <path d="M94 38V13" stroke="#284555" strokeWidth="5"/>
      <path className="chopper-blade" d="M24 12H167" stroke="#364855" strokeWidth="4"/>
      <path d="M119 23Q145 26 164 51Q173 70 64 61L53 49L13 37L8 16H18L26 32L63 36L73 23Z" fill="#cf4c2a"/>
      <path d="M116 29H133L155 49H116ZM78 31H108V49H78Z" fill="#234961"/>
      <path d="M83 60L78 72M132 60L138 72M55 73H154L162 69" fill="none" stroke="#374859" strokeWidth="4"/>
      <path className="tail-rotor" d="M4 22H30M17 9V35" stroke="#384257" strokeWidth="3"/>
    </> : <>
      <path d="M76 39L47 7H64L120 40" fill="#618aa8"/>
      <path d="M28 39L11 9H25L54 35H144Q160 35 176 48Q163 61 44 53L14 43Z" fill="#fbfdf5" stroke="#567b9b" strokeWidth="2"/>
      <path d="M11 9H25L50 34L26 31Z" fill="#bc4c39"/>
      <path d="M17 43Q98 57 171 47" fill="none" stroke="#c8593d" strokeWidth="3"/>
      <path d="M51 41H133" stroke="#296693" strokeDasharray="4 4" strokeWidth="4"/>
      <path d="M142 37H154L163 43H145Z" fill="#265473"/>
      <path d="M92 51L53 75H76L127 50Z" fill="#9ebad1" stroke="#466985"/>
      <rect x="92" y="56" width="24" height="10" rx="4" fill="#517ea0"/>
      <ellipse cx="114" cy="61" rx="3" ry="5" fill="#244454"/>
    </>}
  </svg>;
}

export function Transport({ scene }) {
  switch (scene) {
    case 'caribbean': return (
      <Passage lane={-2} seconds={24} width={130} motion="sail">
        <Ship /><Ship brig lane={-9} width={91} seconds={19} />
      </Passage>
    );
    case 'yachting': return (
      <Passage lane={-8} seconds={21} width={104} motion="sail">
        <Yacht /><Yacht launch lane={-1} seconds={11} width={120} />
      </Passage>
    );
    case 'cycling': return (
      <Passage lane={-1} seconds={11} width={115} motion="ride">
        <Bicycle /><Bicycle trail />
      </Passage>
    );
    case 'motorcycling': return (
      <Passage lane={-1} seconds={9} width={121} reverse motion="ride">
        <Motorcycle /><Motorcycle touring />
      </Passage>
    );
    case 'aviation': return (
      <Passage lane={39} rise={-22} width={132} seconds={16} motion="soar">
        <Aircraft />
        <Balloon color="#ce623e" motion="balloon" width={60} lane={100} seconds={26} />
        <Aircraft helicopter lane={52} rise={9} width={117} />
        <Balloon color="#168c95" motion="balloon" width={55} lane={100} seconds={26} />
      </Passage>
    );
    default: return null;
  }
}
