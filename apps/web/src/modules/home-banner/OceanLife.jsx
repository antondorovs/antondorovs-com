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

function Manta() {
  return (
    <svg viewBox="0 0 155 112" focusable="false">
      <path d="M82 56C47 64 31 44 2 57Q15 51 35 57Q65 66 82 60Z" fill="#8cd3de" />
      <g className="manta-wings">
        <path fill="#68b4cc" d="M65 54C79 35 63 20 52 1Q106 12 127 48L120 65Q106 99 52 111Q78 75 65 54Z" />
        <path fill="#215b89" d="M67 54Q79 39 57 5Q100 14 123 50L117 64Q100 98 57 107Q82 72 67 54Z" />
        <path fill="#a0e5ec" d="M83 24Q107 35 115 50L104 53Q102 42 83 24ZM80 92Q99 72 100 63L112 58Q106 75 80 92Z" />
      </g>
      <path fill="#1a4b72" stroke="#72c6dc" strokeWidth="1.5" d="M59 56Q76 51 97 40Q117 35 130 45Q137 43 145 38Q147 47 135 52L134 61Q147 65 146 73Q141 68 130 68Q114 79 90 70Z" />
      <path fill="#d6f9ef" d="M140 42Q137 51 128 50Q133 56 128 62Q138 62 143 69L131 66Q119 75 95 70Q121 69 123 57Q124 47 111 41Q125 42 129 47Z" />
      <g fill="#9cdeeb">
        <circle cx="93" cy="51" r="2" /><circle cx="85" cy="57" r="1.6" />
        <circle cx="97" cy="60" r="1.3" /><circle cx="105" cy="48" r="1.4" />
      </g>
      <path d="M112 42q-6 4-6 12m6 17q-6-5-6-12" stroke="#8dc3d4" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function OceanLife() {
  return (
    <>
      <span className="swimmer swimmer--whale-shark"><WhaleShark /></span>
      <span className="swimmer swimmer--manta"><Manta /></span>
    </>
  );
}
