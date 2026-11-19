type PersonaIllustrationProps = {
  persona: "adolescentes" | "padres" | "empresas" | "laboral";
  label: string;
};

const ink = "#28564f";
const orange = "#e8894d";
const amber = "#f3bd62";
const cream = "#fff3df";

function Face({ x, y, scale = 1, skin = "#d99b72", hair = "#453b38" }: {
  x: number;
  y: number;
  scale?: number;
  skin?: string;
  hair?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-23-13 Q-22-38 0-37 Q24-34 23-10 L19 1 Q15-2 12-14 Q-2-5-18-13 L-20 3Z" fill={hair} />
      <ellipse cx="0" cy="0" rx="18" ry="23" fill={skin} />
      <path d="M-18-12 Q-13-34 3-32 Q17-30 21-16 Q8-23-1-18 Q-9-12-18-12Z" fill={hair} />
      <circle cx="-6" cy="1" r="1.8" fill={ink} />
      <circle cx="7" cy="1" r="1.8" fill={ink} />
      <path d="M-4 11 Q0 14 5 10" fill="none" stroke="#a75f4b" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

export default function PersonaIllustration({ persona, label }: PersonaIllustrationProps) {
  const scene = {
    adolescentes: (
      <>
        <circle cx="279" cy="65" r="25" fill="#f2c375" opacity=".62" />
        <path d="M31 201 Q57 172 91 193 Q126 215 159 188 Q194 159 228 191 Q265 222 329 184 L360 250H0Z" fill="#e7b675" opacity=".52" />
        <path d="M45 111 Q83 83 122 109 L139 219H33Z" fill="#cf7447" />
        <path d="M51 117 Q86 98 116 115 L123 198H42Z" fill={orange} />
        <Face x={84} y={91} scale={1.18} skin="#d99570" hair="#3c3436" />
        <path d="M67 117 Q81 125 99 116 L110 134 Q84 149 57 134Z" fill="#f6d6a7" />
        <path d="M57 132 L39 166 M109 132 L132 160" stroke="#d99570" strokeWidth="13" strokeLinecap="round" />
        <path d="M113 163 Q143 143 166 160 L169 191 Q145 204 119 187Z" fill="#fff1d6" />
        <path d="M127 165 Q142 174 158 165" fill="none" stroke="#dc9859" strokeWidth="3" />
        <path d="M54 79 Q50 104 59 114 M113 78 Q122 95 115 111" fill="none" stroke="#567f78" strokeWidth="3" strokeLinecap="round" />
        <circle cx="57" cy="102" r="6" fill="#f1b85f" /><circle cx="117" cy="101" r="6" fill="#f1b85f" />
        <path d="M215 82 Q233 69 248 84 L248 108 Q232 119 214 107Z" fill="#fff5e8" />
        <path d="M222 93h18M222 100h12" stroke="#df9a60" strokeWidth="2" strokeLinecap="round" />
        <path d="M245 82l9-8" stroke="#fff5e8" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    padres: (
      <>
        <circle cx="289" cy="64" r="28" fill="#f2c375" opacity=".55" />
        <path d="M0 183 Q59 148 107 188 Q154 225 216 180 Q288 129 360 186V250H0Z" fill="#e2ad73" opacity=".55" />
        <path d="M42 143 Q63 109 103 115 Q135 119 145 157 L151 219H35Z" fill="#d5794c" />
        <Face x={92} y={100} scale={1.1} skin="#d69a76" hair="#51413b" />
        <path d="M66 126 Q93 139 117 126 L129 169 Q92 188 53 165Z" fill="#efb864" />
        <path d="M69 161 Q95 174 123 162" fill="none" stroke="#fff0d8" strokeWidth="4" />
        <path d="M200 147 Q214 114 246 117 Q279 118 287 151 L297 219H186Z" fill="#5b9384" />
        <Face x={242} y={101} scale={1.07} skin="#bd805f" hair="#483936" />
        <path d="M218 127 Q244 137 267 126 L281 175 Q246 188 207 169Z" fill="#6b9e8a" />
        <path d="M128 175 Q145 159 164 175 L166 206 Q147 218 126 205Z" fill="#fff0d6" />
        <Face x={147} y={156} scale={.72} skin="#edbd93" hair="#64483d" />
        <path d="M131 179 Q147 188 163 179 L167 216H126Z" fill={orange} />
        <path d="M115 160 Q130 171 136 181 M178 177 Q186 165 199 161" fill="none" stroke="#d69a76" strokeWidth="10" strokeLinecap="round" />
        <path d="M114 79 Q148 54 174 77" fill="none" stroke="#fff1d7" strokeWidth="3" strokeDasharray="3 7" strokeLinecap="round" />
      </>
    ),
    empresas: (
      <>
        <path d="M0 182 Q63 154 115 184 Q179 220 231 179 Q292 139 360 183V250H0Z" fill="#e8b875" opacity=".48" />
        <rect x="223" y="53" width="91" height="66" rx="8" fill="#fff4df" />
        <path d="M239 72h56M239 84h42M239 97h31" stroke="#d8a366" strokeWidth="4" strokeLinecap="round" />
        <circle cx="299" cy="107" r="4" fill="#e8894d" />
        <path d="M45 142 Q55 110 85 109 Q116 109 125 142 L130 215H39Z" fill="#e88a50" />
        <Face x={83} y={96} scale={.98} skin="#cf8b68" hair="#493936" />
        <path d="M57 124 L82 145 L105 124 L115 153 Q82 170 48 153Z" fill={cream} />
        <path d="M80 145l8 8-6 26-8-26Z" fill="#e3a54f" />
        <path d="M143 151 Q153 118 183 119 Q214 119 221 151 L224 215H137Z" fill="#5c9184" />
        <Face x={179} y={104} scale={1.02} skin="#e1a57d" hair="#443b38" />
        <path d="M158 133 Q179 144 201 132 L211 164 Q180 176 147 162Z" fill="#eff0dc" />
        <path d="M258 147 Q267 123 289 124 Q313 125 318 150 L323 215H251Z" fill="#f0b95f" />
        <Face x={288} y={108} scale={.86} skin="#b87859" hair="#3e3534" />
        <path d="M273 133 Q289 141 305 133 L313 163 Q290 174 267 161Z" fill="#fff2db" />
        <path d="M55 215h264" stroke="#577e72" strokeWidth="3" strokeLinecap="round" />
        <circle cx="118" cy="82" r="5" fill="#e8894d" /><circle cx="226" cy="142" r="4" fill="#f3bd62" />
      </>
    ),
    laboral: (
      <>
        <circle cx="288" cy="65" r="27" fill="#f0bf6f" opacity=".6" />
        <path d="M0 191 Q54 155 111 188 Q171 224 227 181 Q288 137 360 188V250H0Z" fill="#e2ae72" opacity=".5" />
        <rect x="217" y="71" width="103" height="72" rx="8" fill="#fff3df" />
        <path d="M233 123l16-19 13 10 23-27" fill="none" stroke="#d9844e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="233" cy="123" r="3" fill="#d9844e" /><circle cx="285" cy="87" r="3" fill="#d9844e" />
        <path d="M45 135 Q62 102 96 107 Q130 111 137 145 L142 206H39Z" fill="#dc7f4a" />
        <Face x={91} y={92} scale={1.08} skin="#d39671" hair="#453936" />
        <path d="M69 121 Q91 133 113 120 L123 153 Q91 169 59 152Z" fill="#f7e8ce" />
        <path d="M59 152 Q51 176 67 186 M122 153 Q136 165 150 169" fill="none" stroke="#d39671" strokeWidth="11" strokeLinecap="round" />
        <path d="M151 178h151" stroke="#567f74" strokeWidth="7" strokeLinecap="round" />
        <path d="M169 179v35M282 179v35" stroke="#567f74" strokeWidth="6" strokeLinecap="round" />
        <path d="M177 164 Q190 145 221 146 L246 162 L235 180H174Z" fill="#fff0d6" />
        <path d="M186 152l9-13 28 1 13 17" fill="none" stroke="#c8875d" strokeWidth="4" strokeLinecap="round" />
        <rect x="238" y="164" width="25" height="13" rx="3" fill="#f1bc62" />
      </>
    ),
  }[persona];

  return (
    <svg
      viewBox="0 0 360 250"
      role="img"
      aria-label={label}
      className="block h-auto w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`scene-${persona}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8e7cb" />
          <stop offset="1" stopColor="#f4c891" />
        </linearGradient>
      </defs>
      <rect width="360" height="250" rx="22" fill={`url(#scene-${persona})`} />
      <path d="M0 24Q0 0 24 0h312q24 0 24 24v18Q258 64 180 44T0 47Z" fill="#fff8ed" opacity=".35" />
      {scene}
      <g transform="translate(20 18)">
        <rect width="70" height="25" rx="12.5" fill="#fffaf0" opacity=".94" />
        <text x="35" y="17" textAnchor="middle" fill={ink} fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="12" fontWeight="800" letterSpacing="1.2">
          {persona === "empresas" ? "JOBDA" : "NUXA"}
        </text>
      </g>
      <path d="M14 236h332" stroke="#fff7e8" strokeWidth="2" opacity=".62" />
    </svg>
  );
}
