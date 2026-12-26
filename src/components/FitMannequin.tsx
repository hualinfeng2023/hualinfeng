import { useId } from 'react';

type Region = 'shoulders' | 'head' | 'arms' | 'legs';
interface Props {
  shoulders: boolean;
  head: boolean;
  arms: boolean;
  focus?: Region;
}

// Front orthographic study. Dimensions are in a 250 × 410 drawing space.
// Mirrored limbs share their geometry and bend at the same joint landmarks.
const skull = 'M108 30 Q106 7 125 7 Q144 7 142 30 L141 39 Q140 45 131 52 Q125 55 119 52 Q110 45 109 39Z';
const deltoid = 'M95 70 Q73 63 66 77 C61 85 63 95 60 104 L76 109 Q78 96 91 94Z';
const forearm = 'M51 141 Q44 149 43 164 L36 198 Q40 203 48 201 C51 186 64 170 65 154 L68 144Z';
const thigh = 'M78 216 Q76 247 85 274 L85 288 Q96 301 108 292 L114 269 Q122 238 121 216Z';
const shin = 'M85 279 C86 294 77 305 82 326 Q87 356 84 373 L98 377 C96 349 115 324 108 300 L108 282Z';
const lime = '#cbff52';

function Wire({ id, bounds, tilt = 0 }: { id: string; bounds: number[]; tilt?: number }) {
  const [x, y, w, h] = bounds;
  const lines: string[] = [];
  for (let i = -2; i <= 10; i++) {
    const u = x + w * i / 8;
    const v = u + tilt;
    const bow = (i - 4) * w * 0.05;
    lines.push(`M${u} ${y} Q${(u + v) / 2 + bow} ${y + h / 2} ${v} ${y + h}`);
  }
  const rows = Math.ceil(h / 4.5);
  for (let i = -1; i <= rows; i++) {
    const v = y + h * i / rows;
    lines.push(`M${x - 12} ${v - 4} q${w / 2 + 12} 9 ${w + 24} 0`);
  }
  return (
    <g clipPath={`url(#${id})`}>
      <rect x={x - 20} y={y} width={w + 40} height={h} fill="#344329" opacity=".5" />
      <path d={lines.join(' ')} stroke={lime} strokeWidth=".65" opacity=".95" fill="none" />
    </g>
  );
}

export default function FitMannequin({ shoulders, head, arms, focus }: Props) {
  const uid = useId();
  const paint = (key: string) => `url(#${uid}-${key})`;
  const spread = shoulders ? 6 : 0;
  const reach = arms ? 1.08 : 1;
  const side = (right: boolean) => right ? 'translate(250 0) scale(-1 1)' : undefined;
  const sides = [false, true];
  return (
    <svg viewBox="0 0 250 410" width="100%" height="100%" style={{ display: 'block' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={uid + '-skin'}>
          <stop stopColor="#686f70" /><stop offset=".08" stopColor="#a8aeae" />
          <stop offset=".33" stopColor="#d3d6d5" /><stop offset=".58" stopColor="#aaafae" />
          <stop offset=".87" stopColor="#656967" /><stop offset="1" stopColor="#444947" />
        </linearGradient>
        <linearGradient id={uid + '-cloth'}>
          <stop stopColor="#474b4c" /><stop offset=".12" stopColor="#767c7d" />
          <stop offset=".31" stopColor="#989d9e" /><stop offset=".5" stopColor="#808583" />
          <stop offset=".72" stopColor="#747977" /><stop offset=".93" stopColor="#424747" />
          <stop offset="1" stopColor="#646869" />
        </linearGradient>
        <linearGradient id={uid + '-shorts'}>
          <stop stopColor="#4a4f50" /><stop offset=".12" stopColor="#363a3a" />
          <stop offset=".37" stopColor="#676c6d" /><stop offset=".63" stopColor="#555a59" />
          <stop offset=".88" stopColor="#343738" /><stop offset="1" stopColor="#242727" />
        </linearGradient>
        <linearGradient id={uid + '-jersey'}>
          <stop stopColor="#3d4242" /><stop offset=".14" stopColor="#5c6261" />
          <stop offset=".46" stopColor="#929796" /><stop offset=".81" stopColor="#858a89" />
          <stop offset="1" stopColor="#797e7d" />
        </linearGradient>
        <linearGradient id={uid + '-shade'} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#151918" stopOpacity=".85" /><stop offset="1" stopColor="#171b1a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={uid + '-face'} cx=".39" cy=".25" r=".78">
          <stop stopColor="#e2e4e1" /><stop offset=".48" stopColor="#bbbfbd" />
          <stop offset=".84" stopColor="#868b88" /><stop offset="1" stopColor="#535653" />
        </radialGradient>
        <radialGradient id={uid + '-floor'}>
          <stop stopColor="#9caaa1" stopOpacity=".23" /><stop offset="1" stopColor="#9caaa1" stopOpacity="0" />
        </radialGradient>
        {[['skull', skull], ['cap', deltoid], ['forearm', forearm], ['leg', thigh + ' ' + shin]].map(([key, d]) => (
          <clipPath key={key} id={uid + '-' + key}><path d={d} /></clipPath>
        ))}
      </defs>

      <ellipse cx="125" cy="399" rx="111" ry="11" fill={paint('floor')} />
      {sides.map((right) => (
        <g key={String(right)} transform={side(right)}>
          <ellipse cx="84" cy="399" rx="26" ry="3" fill="#040706" opacity=".77" />
          {/* Calf, patella and quadriceps overlap at the knee. */}
          <path d={shin} fill={paint('skin')} />
          <path d={thigh} fill={paint('skin')} />
          <path d="M78 233 L119 233 L113 275 L86 275Z" fill={paint('shade')} />
          <path d="M85 256 Q99 268 93 281 L86 282Z M112 259 Q102 280 100 276 L107 284Z M87 290 Q96 301 106 288 L103 299 Q97 293 89 297Z M107 301 Q99 320 95 357 Q111 320 107 301" fill="#272b2b" opacity=".27" />
          <path d="M90 281 Q96 277 103 282 L101 289 L95 292 L91 287Z M85 304 Q93 299 91 316 L89 355Z" fill="#fff" opacity=".16" />
          <path d="M83 344 Q92 348 102 345 L98 380 L82 378Z" fill={paint('skin')} />
          <path d="M83 346 Q91 349 101 347 M83 349 Q91 352 101 350" fill="none" stroke="#636864" />
          {focus === 'legs' && <Wire id={uid + '-leg'} bounds={[80, 215, 39, 163]} tilt={-7} />}
          {/* High-top sneaker and outsole */}
          <path d="M83 368 Q88 371 96 367 L100 375 L99 394 L93 400 L67 400 Q60 398 66 391 L75 383Z" fill={paint('cloth')} />
          <path d="M82 367 L91 364 L93 381 L79 391 L69 389 L77 380Z" fill="#a0a5a2" />
          <path d="M79 376 L90 377 M77 379 L88 381 M75 382 L85 384 M73 385 L82 387" stroke="#e0e2de" strokeWidth="1.3" />
          <path d="M65 392 Q75 387 85 393 L95 382 L97 385 L87 398 L65 397Z" fill="#989d9c" />
          <path d="M63 395 Q77 399 88 395 L99 390 L99 395 Q91 403 65 400Z" fill="#d2d6d2" />
        </g>
      ))}

      {/* Shorts, with a common waist and room around the thighs. */}
      {sides.map((right) => (
        <g key={String(right)} transform={side(right)}>
          <path d="M91 161 L126 165 L125 209 L121 244 Q99 246 74 240 L77 205 Q78 188 91 161" fill={paint('shorts')} />
          <path d="M92 173 Q81 194 79 240 M75 236 Q96 242 121 240" stroke="#c9cfca" opacity=".5" fill="none" strokeWidth="1.4" />
          <path d="M84 235 Q85 200 99 171 L91 198Z M100 175 L115 198 L106 193Z M125 211 Q112 209 103 188 Q108 204 121 219 L118 237Z" fill="#151819" opacity=".29" />
          <path d="M97 185 L91 226 L95 210Z M102 197 L119 223 L110 206Z" fill="#afb5b0" opacity=".19" />
        </g>
      ))}
      <path d="M90 162 H160 L165 177 Q125 180 85 177Z" fill={paint('cloth')} />
      <path d="M88 172 Q126 175 162 172" stroke="#323737" fill="none" />

      {/* Upper arm translates with the shoulder. Length correction scales
          only the forearm about its elbow; the hand translates intact. */}
      {sides.map((right) => (
        <g key={String(right)} transform={side(right)}>
          <g transform={`translate(${-spread} 0)`}>
            <path d="M65 86 C65 104 53 106 53 128 L50 148 Q55 154 66 151 L71 131 Q83 120 83 89Z" fill={paint('skin')} />
            <path d="M60 101 Q59 116 71 126 L68 140 Q60 132 60 101 M54 121 Q50 138 62 146 L55 144Z" fill="#373a38" opacity=".31" />
            <path d={deltoid} fill={paint('face')} />
            <path d="M61 101 Q71 100 82 85 L77 105 L66 110Z" fill="#626664" opacity=".36" />
            {focus === 'shoulders' && <Wire id={uid + '-cap'} bounds={[62, 65, 34, 46]} tilt={-6} />}
            <g transform={`translate(0 144) scale(1 ${reach}) translate(0 -144)`}>
              <path d={forearm} fill={paint('skin')} />
              <path d="M50 143 Q55 155 63 146 L57 160 L46 196 L51 161Z" fill="#505554" opacity=".32" />
              <path d="M47 154 Q45 182 39 194 L47 174 L52 152Z" fill="#eff1ed" opacity=".27" />
              {focus === 'arms' && <Wire id={uid + '-forearm'} bounds={[48, 140, 20, 64]} tilt={-15} />}
            </g>
            <g transform={`translate(0 ${(reach - 1) * 56})`}>
              <path d="M36 197 L48 198 L49 211 L46 220 Q43 222 44 217 L43 212 L39 225 Q37 230 35 229 Q32 234 30 231 Q27 232 27 228 Q24 227 26 222 L28 213 Q29 208 36 197Z" fill={paint('skin')} />
              <path d="M32 214 L27 228 M35 215 L30 231 M39 216 L35 229" fill="none" stroke="#545957" strokeWidth=".85" />
            </g>
          </g>
        </g>
      ))}

      {/* Neck and sleeveless jersey */}
      <path d="M114 42 L136 42 L138 57 L154 67 L125 100 L96 67 L112 57Z" fill={paint('skin')} />
      <path d="M113 44 L137 44 L138 59 L125 76 L112 59Z" fill={paint('shade')} />
      {sides.map((right) => (
        <g key={String(right)} transform={side(right)}>
          <path d={`M125 83 Q109 76 107 61 L${85 - spread} 66 Q${87 - spread} 89 ${81 - spread} 104 L88 146 L85 159 L90 168 Q109 173 125.4 169Z`} fill={paint('jersey')} />
          <path d={`M${88 - spread} 66 Q${92 - spread} 93 ${82 - spread} 109 M104 62 Q106 78 125 87`} stroke="#d4d8d5" strokeWidth="1.6" opacity=".7" fill="none" />
          <path d={`M${83 - spread} 108 Q93 116 117 109 Q98 116 91 116 L108 145 L91 131 L87 153Z M86 157 L118 166 L90 163Z`} fill="#2e3233" opacity=".27" />
          <path d="M95 74 L109 94 L92 104Z M93 120 L118 151 L101 137Z M88 152 L121 162 L104 161Z" fill="#e5e8e5" opacity=".12" />
        </g>
      ))}
      {/* A featureless head keeps the study about proportions, not identity. */}
      <g transform={head ? 'translate(125 52) scale(.91) translate(-125 -52)' : undefined}>
        <path d="M110 29 Q103 25 107 37 L111 40 M140 29 Q147 25 143 37 L139 40" fill="#9a9f9d" />
        <path d={skull} fill={paint('face')} />
        <path d="M109 28 L115 25 L125 27 L135 25 L141 28 L135 35 L131 36 L125 31 L119 36 L115 35Z" fill="#626866" opacity=".2" />
        <path d="M124 28 L121 39 L126 40 L129 38 L126 28Z" fill="#d4d7d3" opacity=".57" />
        <path d="M127 32 L129 38 L125 40Z M110 34 L118 44 L121 52 L111 43Z M140 34 L132 44 L129 52 L139 43Z" fill="#575d5b" opacity=".34" />
        {focus === 'head' && <Wire id={uid + '-skull'} bounds={[107, 6, 36, 50]} />}
      </g>
    </svg>
  );
}
