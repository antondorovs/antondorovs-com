import { Passage } from './Passage.jsx';
import './OceanLife.css';

function WhaleShark() {
  return (
    <svg viewBox="0 0 272 104" focusable="false">
      <defs>
        <linearGradient id="whale-shark-back" x2="0" y2="1">
          <stop stopColor="#79c1d0" />
          <stop offset=".44" stopColor="#376886" />
          <stop offset=".78" stopColor="#457c97" />
          <stop offset="1" stopColor="#91c3cd" />
        </linearGradient>
        <pattern id="whale-shark-spots" width="24" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
          <path stroke="#9cdae3" strokeWidth="2" opacity=".44" d="M1 0v18" />
          <g fill="#e3fbf1">
            <circle cx="7" cy="4" r="2.1" /><circle cx="18" cy="4" r="2.5" />
            <circle cx="10" cy="13" r="2.4" /><circle cx="20" cy="13" r="1.6" />
          </g>
        </pattern>
        <path id="whale-shark-body" d="M38 48Q62 48 76 44Q82 41 72 34Q82 32 93 41L112 38Q122 34 108 11Q120 8 145 32C172 27 216 22 252 32Q268 36 268 48C266 59 244 65 215 67Q157 71 117 63Q107 69 96 68L102 61L73 58L62 62L65 57L38 55Z" />
        <path id="whale-shark-tail" d="M49 48C27 46 29 16 4 3Q17 20 20 50Q21 67 7 91C28 85 32 58 49 55Z" />
        <path id="whale-shark-fin" d="M190 56Q176 86 125 98Q145 78 151 60Z" />
      </defs>
      <g className="whale-shark-tail">
        <use href="#whale-shark-tail" fill="#457e96" />
        <use href="#whale-shark-tail" fill="url(#whale-shark-spots)" />
      </g>
      <use href="#whale-shark-body" fill="url(#whale-shark-back)" />
      <use href="#whale-shark-body" fill="url(#whale-shark-spots)" />
      <path fill="#d2eee9" d="M47 54C100 55 135 59 184 59Q232 59 267 48Q265 62 226 67Q176 73 119 64Z" />
      <path d="M83 46Q136 36 184 36M74 51Q137 45 185 47" stroke="#b1dee4" strokeWidth="1.7" opacity=".65" fill="none" />
      <use href="#whale-shark-fin" fill="#396784" />
      <use href="#whale-shark-fin" fill="url(#whale-shark-spots)" />
      <path fill="none" stroke="#163e56" strokeWidth="2.8" strokeLinecap="round"
        d="M188 40q-6 9-2 19m9-20q-6 10-2 21m9-21q-6 10-2 21m9-21q-5 9-2 20m9-18q-5 8-2 16M246 54q14 2 22-6" />
      <circle cx="248" cy="43" r="3.2" fill="#091c2b" stroke="#d2f2f4" strokeWidth="1.5" />
    </svg>
  );
}

// Viewed from above: the rays of both wings meet the spine at y=65.
// The tail remains anchored to the centreline throughout the wing stroke.
function Manta() {
  return <svg viewBox="0 0 190 130">
    <path d="M104 65C66 65 46 48 3 64Q40 52 67 64Q82 68 104 67Z" fill="#a7dcec" className="ray-tail" />
    {[false,true].map(invert=><g key={String(invert)} transform={invert ? 'translate(0 130) scale(1 -1)' : ''}>
      <g className="ray-fin">
        <path d="M91 66C111 54 100 28 78 3Q98 5 130 25Q161 41 170 62L158 68Z" fill="#27688f" stroke="#acdae4" strokeWidth="1.6"/>
        <path d="M82 6Q117 21 138 55L108 60Q111 35 82 6" fill="#459ab8"/>
        <path d="M99 14Q131 28 152 50L146 56Q130 33 99 14" fill="#d1eef1"/>
      </g>
    </g>)}
    <path fill="#173e67" stroke="#8ed9e8" d="M82 65Q121 58 139 45Q155 37 169 49Q176 48 185 40Q185 54 171 59V71Q185 76 185 90Q176 82 169 81Q155 93 139 85Q121 72 82 65Z"/>
    <path fill="#9cdaed" d="M171 59Q173 50 185 40Q184 54 171 59M171 71Q183 76 185 90Q172 80 171 71M104 65L123 61L132 65L123 69Z"/>
    <path d="M170 58Q166 65 170 72" stroke="#dfffff" strokeWidth="2" fill="none"/>
    {[48,82].map(y=><circle key={y} cx="161" cy={y} r="2.6" stroke="white" fill="#0d2239"/>)}
  </svg>;
}

function Fish({ blue = false }) {
  return <svg viewBox="0 0 72 44">
    <g fill={blue ? '#eac557' : '#f18a3e'} stroke="#163d50" strokeWidth="1.5">
      <path className="fish-tail" d="M23 22L4 9Q0 22 4 35Z"/>
      <path d="M23 19Q26 1 47 5L55 13M24 26Q29 41 45 39L47 31"/>
      <path fill={blue ? '#3bb4d3' : '#ff8c32'} d="M14 22Q42 -7 67 22Q43 50 14 22Z"/>
    </g>
    {blue ? <path fill="#155782" d="M19 21Q46 2 61 19Q51 14 43 26Q34 33 19 21M34 20a7 4 0 1 0 .1 0" fillRule="evenodd"/> :
      <path d="M25 15Q28 22 24 29M39 10Q32 23 40 34M52 12Q46 21 52 32" stroke="#fff7db" strokeWidth="5" fill="none"/>}
    <path fill="#d76e23" d="M45 23Q24 20 35 29Z"/>
    <circle cx="57" cy="20" r="3.2" fill="#142936" stroke="white" strokeWidth="1.4"/>
  </svg>;
}

function Cetacean({ species }) {
  const orca = species === 'orca';
  const dolphin = species === 'dolphin';
  const back = orca ? '#10273d' : dolphin ? '#6eaaca' : '#407597';
  return <svg viewBox="0 0 212 94" strokeLinejoin="round">
    <g fill={back} stroke="#8bbace" strokeWidth="1.4">
      <path className="cetacean-tail" d="M48 49Q27 49 17 31L3 22Q13 20 22 27Q31 21 43 27L26 33Q31 40 48 42Z"/>
      <path d={orca ? 'M78 37Q92 33 97 4Q103 2 120 33Z' : 'M78 35Q86 25 78 15Q98 17 112 33Z'}/>
      <path d={dolphin ? 'M34 41C86 43 125 -4 175 35Q179 39 178 42L208 44Q210 51 174 53Q128 76 76 55L34 48Z' :
        'M34 41C82 52 111 9 177 25Q207 31 207 50Q203 71 138 68Q108 68 74 55L34 48Z'}/>
    </g>
    <path fill={orca?'#fff8df':'#bfe3e8'} d={dolphin ? 'M49 47Q123 61 177 46L206 47Q194 52 174 53Q127 78 49 47' :
      'M52 49Q96 62 112 46Q127 65 205 50Q187 74 122 67Q94 63 52 49'}/>
    {orca && <path d="M144 42Q154 27 173 34Q166 43 144 42Z" fill="#fff"/>}
    {species==='whale' && <g stroke="#5589aa" fill="none">
      {[0,4,8,12].map(y=><path key={y} d={'M'+(147+y*2)+' 64Q178 62 202 '+(49+y*.3)}/>)}
      <path d="M167 46Q194 52 205 43" stroke="#183f5a" strokeWidth="2"/>
    </g>}
    <path className="ocean-flipper" d="M143 52Q125 57 98 84Q119 86 150 59" fill={back} stroke="#a1cddd" strokeWidth="1.3"/>
    <circle cx={dolphin?163:175} cy="42" r="3" fill="#0f2131" stroke="#e5fbff"/>
  </svg>;
}

function Shark() {
  return <svg viewBox="0 0 196 76">
    <g fill="#709db1" stroke="#a4d6df">
      <path d="M42 42L4 4L15 38L6 62Z" className="fish-tail"/>
      <path d="M25 39L56 32L50 25L65 30L91 26L94 4Q107 8 119 25Q159 21 193 40Q177 55 119 55L83 72L94 54L62 47L43 54L48 45Z"/>
    </g>
    <path d="M37 40Q119 51 192 40Q184 46 170 47L163 53L130 55L114 49Z" fill="#d4ebed"/>
    <path d="M132 31L128 43M138 31L134 43M144 31L140 43M165 46L184 45" stroke="#2d5369" strokeWidth="2"/>
    <circle cx="165" cy="36" r="2.4" fill="#132e46" />
  </svg>;
}

function Tentacles({ squid = false }) {
  const ink = squid ? '#e89d99' : '#e6805c';
  return <svg viewBox="0 0 112 95">
    {[0,1,2,3,4,5,6,7].map(i=><g key={i} transform={'translate('+(36+i*5)+' 44) rotate('+(i*16-56)+')'}>
      <path className="tentacle" style={{animationDelay:-i*.18+'s'}} d={'M0 0Q-10 8 -4 21T-10 '+(35+i%3*4)}
        stroke={i%2 ? ink : '#b95854'} fill="none" strokeWidth={squid?3:5} strokeLinecap="round"/>
    </g>)}
    {squid ? <path d="M56 1L27 29L37 30L40 50Q57 59 72 50L75 30L85 29Z" fill={ink}/> :
      <path d="M39 47C14 -5 94 -14 74 42Q78 54 56 56Q31 55 39 47" fill={ink}/>}
    <path d="M41 27Q41 15 55 11" stroke="#ffc192" strokeWidth="3" strokeLinecap="round" fill="none"/>
    {[49,67].map(x=><circle key={x} cx={x} cy="39" r="5" stroke="#ffe9c4" strokeWidth="3" fill="#223442"/>)}
  </svg>;
}

function Seahorse() {
  return <svg viewBox="0 0 58 92">
    <path d="M22 37Q0 25 4 52L22 47" className="fish-tail" fill="#f5af51"/>
    <path fill="#f8ba54" stroke="#a86536" d="M28 4L33 11Q43 8 44 21L55 26L53 32L37 30L30 24Q24 31 35 39C52 58 22 67 26 78Q33 86 37 75Q31 70 31 77Q27 73 33 70C49 65 44 97 24 86Q13 81 19 65L10 58L15 53L7 44L14 39L9 31L17 26L13 19L20 16L19 7L26 11Z"/>
    <path d="M31 39Q43 52 24 62Q29 47 31 39" fill="#fff2b2"/>
    <path d="M16 36L26 34M15 42L27 40M15 48L26 45M18 54L26 50M21 60L25 56" stroke="#cb7436" strokeWidth="2"/>
    <circle cx="36" cy="19" r="3" stroke="white" fill="#312b37"/>
  </svg>;
}

function Shrimp() {
  return <svg viewBox="0 0 106 62" fill="none" stroke="#ffb991" strokeLinecap="round">
    <path d="M67 25Q96 8 104 15M65 23Q82 -2 100 5M63 28L82 51M56 32L67 49M47 31L53 45M35 32L38 42" strokeWidth="1.6"/>
    <path d="M15 46Q4 4 71 18L85 13L71 27Q19 21 23 45L34 46L20 55L6 48Z" fill="#fa906f"/>
    <path d="M22 27L31 33M32 20L39 28M45 17L49 26M19 37L23 38" strokeWidth="3"/>
    <circle cx="66" cy="20" r="3" fill="#391f32"/>
  </svg>;
}

function Crab() {
  return <svg viewBox="0 0 106 61">
    {[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(106 0) scale(-1 1)':''}>
      {[0,1,2,3].map(i=><path key={i} className="crab-leg" style={{animationDelay:-.13*i+'s'}}
        d={'M41 37L'+(9+i*6)+' '+(33+i*4)+'l-8 13'} fill="none" stroke="#f19863" strokeWidth="4" strokeLinecap="round"/>)}
      <path fill="#fc7048" d="M31 30L13 26Q-2 21 9 4L15 16L24 5Q30 15 20 22L35 25Z"/>
    </g>)}
    <ellipse cx="53" cy="33" rx="29" ry="16" fill="#ef603c"/>
    <path d="M31 28Q46 18 61 23" fill="none" stroke="#ffab64" strokeWidth="4"/>
    {[43,63].map(x=><circle key={x} cx={x} cy="19" r="5" stroke="#ffd697" strokeWidth="3" fill="#202d3b"/>)}
  </svg>;
}

export function OceanLife() {
  return (
    <Passage lane={67} width={56} seconds={21} start={13} pause={24} rise={-5} opacity={.55} motion="drift" flee>
      <Fish />
      <Manta lane={24} width={123} />
      <Crab lane={-1} motion="walk" />
      <WhaleShark lane={79} width={148} />
      <Seahorse />
      <Cetacean species="dolphin" lane={27} width={128} />
      <Tentacles />
      <Cetacean species="orca" lane={74} width={136} />
      <Shrimp />
      <Shark lane={21} width={131} />
      <Fish blue />
      <Cetacean species="whale" lane={73} width={149} />
      <Tentacles squid />
    </Passage>
  );
}
