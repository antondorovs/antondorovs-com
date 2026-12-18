import { Passage } from './Passage.jsx';
import './Seasons.css';

function Bird({ bat = false }) {
  return <svg viewBox="0 0 116 70">
    {[false,true].map(back=><g key={String(back)} transform={back?'translate(116 0) scale(-1 1)':''}>
      <g className={bat ? 'bat-wing' : 'swallow-wing'}>
        {bat ? <>
          <path fill="#a891d4" stroke="#564078" strokeWidth="2" d="M58 38L32 9L1 4Q9 11 6 28Q21 24 23 41Q36 31 41 49Q53 40 58 55Z"/>
          <path stroke="#675391" strokeWidth="2" fill="none" d="M6 28L32 9L23 41M32 9L41 49M29 9L27 4L34 11"/>
        </> : <>
          <path d="M59 35Q38 9 1 3L21 22L15 21L31 31L26 31L54 47Z" fill="#294960"/>
          <path d="M23 14L49 28L54 38L38 28Z" fill="#7398a5"/>
        </>}
      </g>
    </g>)}
    {bat ? <>
      <path d="M49 22L55 29H61L67 22L65 42L58 58L51 42Z" fill="#685082" stroke="#b197c4"/>
      <path d="M52 32L56 33M60 33L64 32" stroke="#ffcd55" strokeWidth="2.6"/>
    </> : <>
      <path fill="#1a374e" d="M57 30Q67 31 63 44L68 64L58 53L48 64L53 44Q49 33 57 30"/>
      <ellipse cx="58" cy="41" rx="5" ry="6" fill="#efe9da"/>
      <path d="M55 34H61L58 37Z" fill="#eb962d"/>
    </>}
  </svg>;
}

function Butterfly() {
  return <svg viewBox="0 0 74 58">
    {[false,true].map(back=><g key={String(back)} transform={back?'translate(74 0) scale(-1 1)':''}>
      <g className="butterfly-wing">
        <path fill="#ff9136" stroke="#472b43" strokeWidth="3" d="M36 27Q17 0 4 5Q3 27 18 31Q4 45 23 51Q35 49 36 30Z"/>
        <path d="M36 30L18 31M34 29L8 12M32 36L18 45" stroke="#532f3c" strokeWidth="2" fill="none"/>
        <circle cx="11" cy="11" r="3" fill="#ffedac"/><circle cx="20" cy="42" r="3.5" fill="#793d3c"/>
      </g>
    </g>)}
    <path d="M37 21L31 12M37 21L43 12" stroke="#442c38" strokeWidth="2"/>
    <ellipse cx="37" cy="30" rx="3" ry="13" fill="#402e38"/>
  </svg>;
}

function Bee() {
  return <svg viewBox="0 0 62 48">
    <g className="bee-wings" fill="#e4fbff" stroke="#6098a7" strokeWidth="1.3">
      <ellipse cx="20" cy="15" rx="14" ry="7" transform="rotate(32 20 15)"/>
      <ellipse cx="33" cy="14" rx="6" ry="11"/>
    </g>
    <path d="M20 33L15 42M30 34L28 44M43 31L46 42M47 22L53 12" stroke="#573725" strokeWidth="2.6"/>
    <ellipse cx="26" cy="29" rx="19" ry="11.5" fill="#ffb51a" stroke="#854b14"/>
    <path d="M18 19Q12 29 18 39M30 18Q24 29 30 40" stroke="#553b2d" strokeWidth="6" fill="none"/>
    <circle cx="46" cy="28" r="10" fill="#463232"/><circle cx="50" cy="25" r="2.7" fill="white"/>
  </svg>;
}

function Legs({ color, length = 21, stride = 24 }) {
  return [0,1,2,3].map(i=><g key={i} transform={'translate('+(30+(i%2)*stride)+' 37)'}>
    <g className="bounding-leg" style={{animationDelay:('-'+[0,.07,.29,.36][i]+'s')}}>
      <path fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" d={'M0 0L-4 '+length*.54+'L2 '+length+'H6'}/>
    </g>
  </g>);
}

function Rabbit() {
  return <svg viewBox="0 0 100 68">
    <Legs color="#9baebc" length={17} />
    <g fill="#fff" stroke="#89a6bc" strokeWidth="1.5">
      <circle cx="15" cy="38" r="8"/>
      <path d="M19 40C15 24 38 18 58 31C60 21 77 18 83 31Q93 36 80 39L64 40Q48 51 28 48Q18 48 19 40Z"/>
      <path d="M66 26Q32 6 39 4Q50 0 72 24M76 24Q58 -1 54 4Q49 12 69 28"/>
      <path d="M40 34Q31 25 23 36Q18 47 37 50L47 54" strokeWidth="3"/>
    </g>
    <path d="M43 6L63 21M58 7L71 22" stroke="#efb8bf" strokeWidth="2.6"/>
    <circle cx="76" cy="29" r="2.4" fill="#3f4055"/>
    <circle cx="86" cy="34" r="2" fill="#d17474"/>
  </svg>;
}

function Hedgehog() {
  return <svg viewBox="0 0 106 71">
    <g className="hedgehog-feet">
      <path d="M24 53L20 64H27M53 53L57 64H64" fill="none" stroke="#5e3526" strokeWidth="6" strokeLinecap="round"/>
    </g>
    <path fill="#6d3925" d="M11 54L6 40L11 41L8 29L17 33L18 19L27 25L32 15L42 20L48 14L56 23L65 19L65 27L71 26L78 50L66 59H23Z"/>
    <path fill="#e8a961" d="M21 52Q53 59 68 29Q78 29 85 41L100 48Q90 60 59 60Z"/>
    <path d="M18 36L23 42M29 30L35 39M42 29L48 35M56 27L60 32M36 43L39 48M49 39L53 42" stroke="#d59852" strokeWidth="3" />
    <circle cx="66" cy="37" r="5" fill="#a9613f"/><circle cx="80" cy="43" r="2.5"/><circle cx="98" cy="47" r="4" fill="#462422"/>
    <path d="M37 13L34 24Q38 31 45 25L42 12" fill="#ffe4af"/>
    <path fill="#d3472e" d="M24 15Q32 -6 47 6L55 15Q45 19 24 15"/>
    <path d="M31 11L35 9M41 7L44 9M46 13H49" stroke="white" strokeWidth="2.5"/>
  </svg>;
}

function Goat() {
  return <svg viewBox="0 0 98 72">
    <Legs color="#554637" length={24} stride={28}/>
    <path fill="#987356" d="M18 31L8 24L9 34L17 38Q22 48 55 45L73 29L84 34L91 30L82 18L63 16L52 28Q22 20 18 31Z"/>
    <path d="M74 20Q59 -2 34 10Q53 -3 69 8L80 19M68 22Q53 5 30 16Q47 4 63 12Z" fill="#413732" stroke="#413732" strokeWidth="2"/>
    <path fill="#f6e9d6" d="M70 21L85 34L79 45L70 28L62 40L51 43Z"/>
    <circle cx="78" cy="23" r="2"/><circle cx="89" cy="30" r="2"/>
  </svg>;
}

function Sleigh() {
  return <svg viewBox="0 0 256 89">
    <path fill="none" stroke="#f8c44c" strokeWidth="1.5" d="M72 40Q122 64 154 34Q179 56 232 22M82 55Q146 70 230 24"/>
    <path d="M13 55Q-3 18 34 30Q41 26 43 51" fill="#986a36"/>
    <path d="M18 17H38V43H18Z" fill="#33a88c"/><path d="M27 17V43M17 24H40" stroke="#ffda62" strokeWidth="3"/>
    <path d="M38 50Q45 13 64 27L76 39L78 34" stroke="#ce3039" strokeWidth="10" strokeLinecap="round" fill="none"/>
    <circle cx="55" cy="21" r="9" fill="#f7c292"/>
    <path d="M45 20L39 14L51 4Q63 6 65 17L46 21" fill="#e93139"/>
    <path d="M44 18L65 15M48 23Q50 43 69 23Q55 28 48 23" fill="white" stroke="white" strokeWidth="5"/>
    <circle cx="38" cy="15" r="4" fill="white"/>
    <path d="M4 38Q43 56 89 40L78 62H22Z" fill="#c82736" stroke="#ffce6a" strokeWidth="2"/>
    <path stroke="#ffcc59" strokeWidth="3" fill="none" d="M10 70H84Q100 70 94 58M29 61L26 70M75 61L72 70"/>
    {[0,1].map(i=><g key={i} transform={'translate('+(92+77*i)+' '+(4-i*11)+') scale(.77)'}>
      <g className="reindeer" style={{animationDelay:i?'.3s':'0s'}}>
        <Legs color="#d79551" length={20}/>
        <path fill="#d89b5e" d="M15 31L7 18L21 25Q39 23 56 28L69 15L86 17L94 24H78L70 41Q57 47 25 42Z"/>
        <path d="M71 17L62 9L60 0M62 9L52 5M78 17L81 0M80 10L89 5" stroke="#f2ce86" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <circle cx="93" cy="24" r="4" fill="#ff4545"/><circle cx="80" cy="19" r="2"/>
        <path d="M59 25L74 32" stroke="#c22737" strokeWidth="6"/>
      </g>
    </g>)}
  </svg>;
}

function Witch() {
  return <svg viewBox="0 0 134 99">
    <path d="M14 79L129 57" stroke="#cb8d48" strokeLinecap="round" strokeWidth="5"/>
    <path fill="#cb8949" d="M36 71L2 64L10 73L1 78L14 82L8 91L38 80Z"/>
    <path fill="#9967b4" d="M67 37Q58 69 11 61Q27 50 40 35Q51 44 67 37"/>
    <path d="M65 36L78 41L75 54L87 65L46 72Q62 53 65 36" fill="#493457" stroke="#b479c0" strokeWidth="2"/>
    <path d="M72 42L86 54L99 50M74 63L92 68L90 83L99 85" fill="none" stroke="#b98ccf" strokeWidth="5" strokeLinejoin="round"/>
    <path fill="#e7a170" d="M68 23L82 22L90 31H85L81 41L69 36L41 33L62 27"/>
    <path fill="#643f86" stroke="#c599d6" strokeWidth="1.3" d="M40 25L62 17L64 5L52 3L72 1L84 20L101 25Q75 33 40 25"/>
    <path d="M61 17L82 19" stroke="#eea946" strokeWidth="4"/>
  </svg>;
}

function Spider() {
  return <span className="spider-house">
    <svg viewBox="0 0 110 140">
      <g className="cobweb" stroke="#c8b9e0" fill="none">
        {[0,1,2,3,4,5,6,7].map(i=><path key={i} d="M55 47V0" transform={'rotate(' + i*45 + ' 55 47)'}/>)}
        {[.4,.68,1].map(scale=><path key={scale} transform={'translate(55 47) scale('+scale+')'} d="M0 -42Q14 -29 30 -30Q29 -14 42 0Q29 14 30 30Q14 29 0 42Q-14 29 -30 30Q-29 14 -42 0Q-29 -14 -30 -30Q-14 -29 0 -42Z"/>)}
      </g>
      <path className="spider-thread" d="M55 0V110" stroke="#dcc8f0" strokeWidth="1.6"/>
      <g className="spider">
        {[0,1,2,3].map(i=><path key={i} d={'M55 110l-20 '+(i*6-14)+'l-6 9M55 110l20 '+(i*6-14)+'l6 9'} className="spider-legs" style={{animationDelay:-i*.12+'s'}} stroke="#e19d5e" fill="none" strokeWidth="2.8"/>)}
        <ellipse cx="55" cy="107" rx="11" ry="14" fill="#483150" stroke="#b579bd" strokeWidth="2"/>
        <path d="M51 115H54M56 115H59" stroke="#ffd258" strokeWidth="3"/>
      </g>
    </svg>
  </span>;
}

export function Seasons({ scene }) {
  switch (scene) {
    case 'winter': return <Passage lane={-1} width={96} seconds={10} motion="hop"><Rabbit /></Passage>;
    case 'autumn': return <Passage lane={-1} width={83} seconds={15} motion="walk"><Hedgehog /></Passage>;
    case 'spring':
    case 'summer': return (
      <Passage lane={65} rise={-13} width={35} seconds={17} reverse motion="flutter" flee>
        <Butterfly /><Bird lane={26} width={52} motion="soar" /><Bee />
      </Passage>
    );
    case 'christmas': return (
      <Passage lane={29} rise={-17} start={7} pause={29} seconds={15} width={237} motion="soar">
        <Sleigh />
      </Passage>
    );
    case 'halloween': return (
      <Passage lane={49} rise={-25} width={92} seconds={17} motion="soar" flee>
        <Bird bat /><Witch width={107} /><Spider motion="web" lane={0} seconds={18} width={98} />
      </Passage>
    );
    case 'mountain': return (
      <Passage lane={17} rise={16} width={57} seconds={15} motion="soar" flee>
        <Bird /><Goat lane={-1} width={91} seconds={11} motion="hop" />
      </Passage>
    );
    default: return null;
  }
}
