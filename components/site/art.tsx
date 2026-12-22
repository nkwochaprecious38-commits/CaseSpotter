// Original vector artwork.
export function Waves({ flip }: { flip?: boolean }) {
  const dots: React.ReactNode[] = [];
  for (let row = 0; row < 9; row++)
    for (let i = 0; i <= 96; i++) {
      const x = i * 15, t = (x - 720) / 720;
      const y = 8 + row * (3 + 9 * (1 - t * t)) + t * t * 6;
      if ((i + row) % 7 !== 0) dots.push(<circle key={`${row}-${i}`} cx={x} cy={+y.toFixed(1)} r={1} />);
    }
  return <svg className="waves" viewBox="0 0 1440 120" preserveAspectRatio="none" style={flip ? { transform: "scaleY(-1)" } : undefined} aria-hidden="true">{dots}</svg>;
}

export function Globe() {
  return (
    <svg viewBox="0 0 640 450" className="art globe" aria-hidden="true">
      <rect width="640" height="450" fill="#f6f0e8" />
      <g transform="translate(290 260)" fill="none" stroke="#c9ab7c">
        <circle r="270" fill="#fdfbf7" strokeOpacity=".5" />
        <g className="spin" strokeOpacity=".35">
          {[30, 80, 130, 180, 230].map((r) => <ellipse key={r} rx={r} ry="270" />)}
          {[-200, -120, -40, 40, 120, 200].map((y) => <ellipse key={y} cy={y} rx={Math.sqrt(270 * 270 - y * y)} ry="34" />)}
        </g>
      </g>
    </svg>
  );
}

export function Columns({ label = true }: { label?: boolean }) {
  const col = (x: number, h: number, o: number) => (
    <g key={x} transform={`translate(${x} ${340 - h})`} opacity={o}>
      <path d={`M-28 0h56M-28 6c14 0 24 8 24 22M28 6C14 6 4 14 4 28M-4 28V${h}M4 28V${h}M-12 ${h - 40}v40M12 ${h - 40}v40M-20 ${h}h40`} />
      <circle cx="-22" cy="44" r="2" /><circle cx="22" cy="62" r="2" />
    </g>
  );
  return (
    <svg viewBox="0 0 640 360" className="art columns" aria-hidden="true">
      <rect width="640" height="360" fill="#f2ede6" />
      <g fill="none" stroke="#8a7fa8" strokeWidth="1.2">{[col(40, 190, 1), col(115, 140, 0.6), col(200, 90, 0.3), col(440, 95, 0.3), col(525, 145, 0.6), col(600, 195, 1)]}</g>
      {label && <><image href="/logo-mark.png" x="260" y="80" width="120" height="96" style={{ mixBlendMode: "multiply" }} /><image href="/logo-wordmark.png" x="185" y="190" width="270" height="52" style={{ mixBlendMode: "multiply" }} /></>}
    </svg>
  );
}

export function Courtroom() {
  return (
    <svg viewBox="0 0 640 510" className="art" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="510" fill="#d9b489" />
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${i * 26} 0V250`} stroke="#c99f70" strokeWidth="2" />)}
      <rect y="300" width="640" height="210" fill="#e9dcc9" />
      <rect x="60" y="225" width="520" height="85" fill="#b9895b" /><rect x="50" y="215" width="540" height="14" fill="#8f663f" />
      {[180, 320, 460].map((x) => <rect key={x} x={x - 22} y="185" width="44" height="30" rx="4" fill="#3a3040" />)}
      <rect x="285" y="270" width="70" height="90" fill="#a8774a" />
      {[0, 1, 2, 3].map((r) => [-1, 1].map((side) => {
        const w = 150 + r * 28, y = 345 + r * 44, x = side < 0 ? 270 - w - r * 8 : 370 + r * 8;
        return <g key={`${r}${side}`} fill="#9c6c42"><rect x={x} y={y} width={w} height="16" rx="3" /><rect x={x + 8} y={y + 16} width="10" height="26" /><rect x={x + w - 18} y={y + 16} width="10" height="26" /></g>;
      }))}
    </svg>
  );
}

export function Tower() {
  return (
    <svg viewBox="0 0 640 510" className="art" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="510" fill="#8fb0bb" />
      <path d="M0 0H470L360 510H0Z" fill="#7a9aa6" />
      {Array.from({ length: 12 }, (_, i) => <path key={`v${i}`} d={`M${i * 48 - 40} 0L${i * 36} 510`} stroke="#d8e4e6" strokeWidth="3" />)}
      {Array.from({ length: 9 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 68}L640 ${i * 68 - 60}`} stroke="#d8e4e6" strokeWidth="2" />)}
      <path d="M400 510V150l130-40v400z" fill="#c4a27c" />
      {Array.from({ length: 10 }, (_, r) => [0, 1, 2, 3].map((c) => <rect key={`${r}-${c}`} x={412 + c * 30} y={170 + r * 34 - c * 9} width="18" height="22" fill="#54606a" />))}
    </svg>
  );
}

const ICONS: Record<string, string> = {
  antitrust: "M20 70h60M50 70V30M28 30h44M28 30l-12 24h24zM72 30l-12 24h24z",
  privacy: "M50 18l28 10v20c0 18-12 28-28 34-16-6-28-16-28-34V28zM40 50v-6a10 10 0 0 1 20 0v6M37 50h26v18H37z",
  environment: "M50 82V52M50 52C30 52 24 36 28 20c18 0 28 12 22 32zM50 62c14 2 26-8 24-24-14 0-24 8-24 24z",
  erisa: "M20 80h60M28 80V55M44 80V42M60 80V50M76 80V28M22 42l22-16 16 10 18-20",
  labor: "M22 36h56v42H22zM38 36V24h24v12M22 54h56",
  medical: "M22 32h56v48H22zM40 32V22h20v10M50 44v24M38 56h24",
  consumer: "M24 34h52l-6 46H30zM38 40V28a12 12 0 0 1 24 0v12",
  securities: "M18 18v64h64M28 66l16-18 12 10 22-30M66 28h12v12",
  search: "M44 20a24 24 0 1 0 0 48 24 24 0 0 0 0-48zM62 62l20 20",
  scale: "M50 16v66M30 82h40M20 30h60M20 30L8 56h24zM80 30L68 56h24z",
  chart: "M18 18v64h66M30 70l18-20 12 10 22-28",
  pie: "M50 18a32 32 0 1 0 32 32H50zM60 10a30 30 0 0 1 30 30H60z",
  doc: "M28 14h32l16 16v56H28zM60 14v16h16M38 48h28M38 60h28M38 72h18",
  clock: "M50 16a34 34 0 1 0 0 68 34 34 0 0 0 0-68zM50 30v22l14 8",
  check: "M50 16a34 34 0 1 0 0 68 34 34 0 0 0 0-68zM34 50l12 12 22-24",
  users: "M38 46a12 12 0 1 0 0-24 12 12 0 0 0 0 24zM16 80c0-30 44-30 44 0M66 46a10 10 0 1 0 0-20M68 58c10 2 16 10 16 22",
};
export const Icon = ({ n, className = "icon" }: { n: string; className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n] ?? ICONS.doc} /></svg>
);

// Schematic interface illustrations: shapes only, no sample data.
export function Screen({ kind }: { kind: "pipeline" | "portfolio" | "assistant" | "report" }) {
  const bar = (x: number, y: number, w: number, c = "#e4dcd0", h = 9) => <rect key={`${x}-${y}-${w}`} x={x} y={y} width={w} height={h} rx="4" fill={c} />;
  return (
    <svg viewBox="0 0 560 400" className="art screen" aria-hidden="true">
      <rect width="560" height="400" rx="14" fill="#fff" />
      <rect width="560" height="54" fill="#2a1660" />{bar(24, 22, 170, "#d6bcff")}{bar(440, 22, 90, "#6a55a8")}
      {kind === "pipeline" && [0, 1, 2].map((c) => [0, 1].map((r) => {
        const x = 24 + c * 176, y = 80 + r * 152;
        return <g key={`${c}${r}`}><rect x={x} y={y} width="160" height="136" rx="10" fill="#fbfaf8" stroke="#e4dcd0" />{bar(x + 14, y + 16, 50, "#d6bcff")}{bar(x + 14, y + 40, 120, "#0e052e")}{bar(x + 14, y + 62, 130)}{bar(x + 14, y + 80, 100)}{bar(x + 14, y + 108, 60, "#5b2bd9")}</g>;
      }))}
      {kind === "portfolio" && <g>{bar(24, 90, 200, "#0e052e", 20)}{bar(24, 126, 250, "#e4dcd0", 16)}{bar(24, 126, 170, "#5b2bd9", 16)}<circle cx="430" cy="128" r="44" fill="none" stroke="#e4dcd0" strokeWidth="20" /><circle cx="430" cy="128" r="44" fill="none" stroke="#5b2bd9" strokeWidth="20" strokeDasharray="170 277" />{[0, 1, 2, 3, 4].map((r) => <g key={r}>{bar(24, 210 + r * 34, 180)}{bar(250, 210 + r * 34, 80)}{bar(380, 210 + r * 34, 60, "#d6bcff")}<path d={`M24 ${232 + r * 34}H536`} stroke="#f2ede6" /></g>)}</g>}
      {kind === "assistant" && <g>{[0, 1, 2, 3, 4, 5].map((r) => bar(24, 84 + r * 30, 110))}<path d="M164 54V400" stroke="#e4dcd0" />{bar(290, 84, 244, "#f2ede6", 40)}<rect x="188" y="146" width="290" height="130" rx="10" fill="none" stroke="#d6bcff" />{[0, 1, 2, 3].map((r) => bar(208, 168 + r * 24, 240 - r * 30))}{bar(188, 344, 346, "#f2ede6", 36)}{bar(494, 352, 30, "#0e052e", 20)}</g>}
      {kind === "report" && <g>{[0, 1, 2].map((r) => <g key={r}><rect x="24" y={80 + r * 102} width="512" height="88" rx="10" fill="#fbfaf8" stroke="#e4dcd0" />{bar(42, 98 + r * 102, 70, "#d6bcff")}{bar(42, 122 + r * 102, 300, "#0e052e")}{bar(42, 144 + r * 102, 420)}</g>)}</g>}
    </svg>
  );
}

export function Radar() {
  return (
    <svg viewBox="0 0 400 400" className="art radar" aria-hidden="true">
      <g fill="none" stroke="#7d5cf0" strokeOpacity=".35">{Array.from({ length: 18 }, (_, i) => <circle key={i} cx="200" cy="200" r={14 + i * 10} />)}</g>
      <g className="pulse" fill="#d6bcff">{[[200, 200], [296, 130], [86, 150], [150, 296]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" />)}</g>
    </svg>
  );
}
