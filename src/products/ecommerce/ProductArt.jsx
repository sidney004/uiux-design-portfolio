// Original illustrated product imagery (no stock photography). Each object is a
// simple still-life drawn in SVG, tinted by the selected colour variant.
const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
};

export default function ProductArt({ type, color = "#d9c2a3", bg = "#ece4d9", label }) {
  const c = color, d = shade(color, -0.12), l = shade(color, 0.1);
  const shapes = {
    vase: (<>
      <ellipse cx="200" cy="330" rx="92" ry="12" fill="rgba(60,40,20,.12)" />
      <path d="M170 96h60c0 30 64 54 64 128 0 66-40 104-94 104s-94-38-94-104c0-74 64-98 64-128z" fill={c} />
      <path d="M200 96h30c0 30 64 54 64 128 0 66-40 104-94 104z" fill={d} opacity=".55" />
      <ellipse cx="200" cy="96" rx="30" ry="7" fill={d} />
      <path d="M196 96c-4-40 8-70 30-86M206 96c10-30 30-48 52-52" stroke="#5c6b4a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="228" cy="12" rx="16" ry="7" fill="#7d8b6a" transform="rotate(-30 228 12)" /><ellipse cx="262" cy="42" rx="16" ry="7" fill="#7d8b6a" transform="rotate(-10 262 42)" />
    </>),
    throw: (<>
      <ellipse cx="200" cy="320" rx="130" ry="12" fill="rgba(60,40,20,.12)" />
      <path d="M80 140q120-30 240 0v170q-120 20-240 0z" fill={c} />
      <path d="M80 200q120-26 240 0M80 250q120-26 240 0" stroke={d} strokeWidth="6" fill="none" opacity=".5" />
      <path d="M80 140q120-30 240 0q-20 40-120 40t-120-40z" fill={l} />
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${88 + i * 15} 310v14`} stroke={d} strokeWidth="3" strokeLinecap="round" />)}
    </>),
    mug: (<>
      <ellipse cx="200" cy="318" rx="120" ry="12" fill="rgba(60,40,20,.12)" />
      <g><path d="M96 170h100v110c0 22-16 36-50 36s-50-14-50-36z" fill={c} /><path d="M196 196c34 0 34 60 0 60" stroke={c} strokeWidth="14" fill="none" /><ellipse cx="146" cy="170" rx="50" ry="10" fill={d} /></g>
      <g><path d="M214 190h96v92c0 20-15 34-48 34s-48-14-48-34z" fill={l} /><path d="M310 214c30 0 30 52 0 52" stroke={l} strokeWidth="13" fill="none" /><ellipse cx="262" cy="190" rx="48" ry="9" fill={d} /></g>
      {[[110, 210], [160, 240], [130, 280], [240, 230], [280, 270], [250, 296]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.5" fill={shade(color, -0.35)} opacity=".6" />)}
    </>),
    planter: (<>
      <ellipse cx="200" cy="330" rx="100" ry="12" fill="rgba(60,40,20,.12)" />
      <path d="M200 200c-60-40-90-110-40-150M200 200c50-50 100-80 120-150M200 200c0-60 10-120 20-160" stroke="#4f6b3f" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[[150, 70, -40], [175, 120, -20], [300, 70, 30], [260, 130, 20], [222, 60, 5]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="26" ry="11" fill={i % 2 ? "#6d8a55" : "#4f6b3f"} transform={`rotate(${r} ${x} ${y})`} />)}
      <path d="M118 196h164l-20 124H138z" fill={c} /><rect x="108" y="186" width="184" height="26" rx="4" fill={d} />
    </>),
    board: (<>
      <ellipse cx="200" cy="320" rx="140" ry="12" fill="rgba(60,40,20,.12)" />
      <path d="M70 230q0-40 40-40h170q40 0 40 40v30q0 40-40 40H110q-40 0-40-40z" fill={c} />
      <circle cx="340" cy="245" r="20" fill={c} /><circle cx="340" cy="245" r="8" fill={bg} />
      <path d="M110 210q80 12 170-4M100 250q90 14 190-2M110 282q80 8 160-2" stroke={d} strokeWidth="3" fill="none" opacity=".5" />
      <path d="M140 205l40-18 34 18-36 16z" fill="#f2d98d" /><circle cx="248" cy="226" r="16" fill="#9b2d3b" /><circle cx="272" cy="214" r="12" fill="#7d8b6a" />
    </>),
    candle: (<>
      <ellipse cx="200" cy="320" rx="120" ry="12" fill="rgba(60,40,20,.12)" />
      {[[110, 160, 150], [190, 110, 200], [270, 190, 120]].map(([x, top, h], i) => (
        <g key={i}><rect x={x - 32} y={top} width="64" height={h} rx="8" fill={i === 1 ? c : l} /><ellipse cx={x} cy={top} rx="32" ry="7" fill={d} />
          <path d={`M${x} ${top - 2}v-14`} stroke="#3b302a" strokeWidth="3" /><path d={`M${x} ${top - 46}c-12 16-10 28 0 30 10-2 12-14 0-30z`} fill="#f6b73c" /></g>
      ))}
    </>),
    cushion: (<>
      <ellipse cx="200" cy="320" rx="120" ry="12" fill="rgba(60,40,20,.12)" />
      <path d="M90 110q110-24 220 0 22 100 0 200-110 24-220 0-22-100 0-200z" fill={c} />
      <path d="M90 110q110 60 220 0M90 310q110-60 220 0" stroke={d} strokeWidth="4" fill="none" opacity=".4" />
      <circle cx="200" cy="210" r="7" fill={d} />
    </>),
    basket: (<>
      <ellipse cx="200" cy="326" rx="120" ry="12" fill="rgba(60,40,20,.12)" />
      <path d="M96 150h208l-18 164H114z" fill={c} />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${100 + i * 1.5} ${170 + i * 22}h${200 - i * 3}`} stroke={d} strokeWidth="5" opacity=".55" />)}
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${120 + i * 20} 152l${-2 + i * 0.4} 160`} stroke={l} strokeWidth="3" opacity=".6" />)}
      <path d="M140 150c0-50 120-50 120 0" stroke={d} strokeWidth="9" fill="none" />
    </>),
    lamp: (<>
      <ellipse cx="200" cy="330" rx="90" ry="10" fill="rgba(60,40,20,.12)" />
      <ellipse cx="200" cy="140" rx="120" ry="70" fill="#f7e7b5" opacity=".35" />
      <path d="M140 70h120l30 100H110z" fill="#efe6d4" />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${150 + i * 12.5} 72l${-10 + i * 2.5} 96`} stroke="#d9cdb5" strokeWidth="2" />)}
      <path d="M192 170h16l10 50c10 40-6 70-6 96h-24c0-26-16-56-6-96z" fill={c} /><ellipse cx="200" cy="318" rx="44" ry="10" fill={d} />
    </>),
  };
  return (
    <svg viewBox="0 0 400 360" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ width: "100%", height: "100%", background: bg }}>
      {shapes[type]}
    </svg>
  );
}
