import type { Family } from "../data/aircraft";

/** Emblemas disponíveis para o logotipo da companhia (desenhos próprios). */
export const LOGOS: { name: string; path: (c1: string, c2: string) => JSX.Element }[] = [
  {
    name: "Asa",
    path: (c1, c2) => (
      <>
        <path d="M8 40 C 24 18, 44 10, 58 8 C 46 18, 36 30, 30 46 Z" fill={c1} />
        <path d="M14 46 C 26 34, 40 28, 54 26 C 44 34, 36 42, 32 52 Z" fill={c2} opacity={0.9} />
      </>
    ),
  },
  {
    name: "Globo",
    path: (c1, c2) => (
      <>
        <circle cx="32" cy="32" r="22" fill="none" stroke={c1} strokeWidth="5" />
        <ellipse cx="32" cy="32" rx="9" ry="22" fill="none" stroke={c2} strokeWidth="3.5" />
        <path d="M11 32 H53 M15 21 H49 M15 43 H49" stroke={c2} strokeWidth="3" />
      </>
    ),
  },
  {
    name: "Estrela",
    path: (c1, c2) => (
      <>
        <path d="M32 6 L39 25 L58 25 L43 37 L49 56 L32 44 L15 56 L21 37 L6 25 L25 25 Z" fill={c1} />
        <circle cx="32" cy="32" r="6" fill={c2} />
      </>
    ),
  },
  {
    name: "Flecha",
    path: (c1, c2) => (
      <>
        <path d="M6 44 L40 20 L36 12 L58 12 L54 34 L47 27 L14 52 Z" fill={c1} />
        <path d="M6 54 L30 38 L34 44 L12 58 Z" fill={c2} />
      </>
    ),
  },
  {
    name: "Pássaro",
    path: (c1, c2) => (
      <>
        <path d="M4 30 C 16 22, 26 24, 32 32 C 38 18, 50 12, 60 14 C 50 20, 42 30, 36 44 C 28 36, 16 32, 4 30 Z" fill={c1} />
        <circle cx="50" cy="17" r="2.5" fill={c2} />
        <path d="M36 44 L40 56 L30 48 Z" fill={c2} />
      </>
    ),
  },
  {
    name: "Sol",
    path: (c1, c2) => (
      <>
        <circle cx="32" cy="32" r="13" fill={c1} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={32 + Math.cos(a) * 18} y1={32 + Math.sin(a) * 18} x2={32 + Math.cos(a) * 27} y2={32 + Math.sin(a) * 27} stroke={c2} strokeWidth="4" strokeLinecap="round" />;
        })}
      </>
    ),
  },
  {
    name: "Chevron",
    path: (c1, c2) => (
      <>
        <path d="M8 18 L32 34 L56 18 L56 30 L32 46 L8 30 Z" fill={c1} />
        <path d="M8 36 L32 52 L56 36 L56 44 L32 60 L8 44 Z" fill={c2} />
      </>
    ),
  },
  {
    name: "Rosa dos ventos",
    path: (c1, c2) => (
      <>
        <path d="M32 4 L37 27 L60 32 L37 37 L32 60 L27 37 L4 32 L27 27 Z" fill={c1} />
        <path d="M32 18 L35 29 L46 32 L35 35 L32 46 L29 35 L18 32 L29 29 Z" fill={c2} />
      </>
    ),
  },
];

export function Logo({ logo, c1, c2, size = 40, rounded = true }: { logo: number; c1: string; c2: string; size?: number; rounded?: boolean }) {
  const L = LOGOS[logo % LOGOS.length];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={rounded ? "rounded-xl" : ""} style={{ background: "#0b1322" }} aria-hidden>
      {L.path(c1, c2)}
    </svg>
  );
}

/**
 * Silhueta ilustrativa por família de aeronave (desenho próprio, NÃO é foto).
 * Usada como substituta quando não há foto verificada e para a prévia da pintura.
 */
export function Silhouette({ family, c1 = "#cbd5e1", c2 = "#22d3ee", className, title }: { family: Family; c1?: string; c2?: string; className?: string; title?: string }) {
  const long = family === "widebody" || family === "superjumbo";
  const prop = family === "turboprop";
  const w = long ? 300 : family === "narrowbody" ? 260 : 230;
  const body = long ? 22 : 16;
  const y = 60;
  return (
    <svg viewBox="0 0 320 120" className={className} aria-hidden>
      {/* fuselagem */}
      <path d={`M${20} ${y} Q ${20} ${y - body / 2} ${44} ${y - body / 2} L ${w - 30} ${y - body / 2} Q ${w} ${y - body / 2 + 2} ${w + 4} ${y + 2} Q ${w - 6} ${y + body / 2} ${w - 40} ${y + body / 2} L ${44} ${y + body / 2} Q ${20} ${y + body / 2} ${20} ${y} Z`} fill={c1} />
      {family === "superjumbo" && <path d={`M60 ${y - body / 2} Q 90 ${y - body - 6} 160 ${y - body - 6} L ${w - 60} ${y - body - 6} Q ${w - 30} ${y - body - 4} ${w - 20} ${y - body / 2} Z`} fill={c1} />}
      {/* faixa da pintura */}
      <path d={`M${44} ${y + 2} L ${w - 20} ${y + 2} L ${w - 30} ${y + body / 2 - 2} L ${44} ${y + body / 2 - 2} Z`} fill={c2} opacity={0.95} />
      {/* janelas */}
      {!title && Array.from({ length: Math.floor((w - 110) / 9) }).map((_, i) => (
        <rect key={i} x={70 + i * 9} y={y - 4} width={4} height={4} rx={1.5} fill="#0b1322" opacity={0.7} />
      ))}
      {title && (
        <text x={(w + 40) / 2} y={y - 0.6} textAnchor="middle" fontSize={6.4} fontWeight={700} letterSpacing={1.2} fill={c2} style={{ textTransform: "uppercase", fontFamily: "'Barlow Semi Condensed', sans-serif" }}>
          {title.toUpperCase().slice(0, 26)}
        </text>
      )}
      {/* cabine */}
      <path d={`M${w - 16} ${y - 4} L ${w - 4} ${y - 2} L ${w - 10} ${y - 6} Z`} fill="#0b1322" opacity={0.8} />
      {/* deriva */}
      {prop ? (
        <>
          <path d={`M30 ${y - body / 2} L 18 ${y - 46} L 34 ${y - 46} L 56 ${y - body / 2} Z`} fill={c2} />
          <path d={`M14 ${y - 46} L 44 ${y - 46} L 40 ${y - 41} L 16 ${y - 41} Z`} fill={c1} />
        </>
      ) : (
        <path d={`M28 ${y - body / 2} L 14 ${y - (long ? 56 : 46)} L 30 ${y - (long ? 56 : 46)} L 64 ${y - body / 2} Z`} fill={c2} />
      )}
      {/* asa */}
      {prop ? (
        <path d={`M120 ${y - body / 2 + 1} L 150 ${y - body / 2 - 3} L 178 ${y - body / 2 - 3} L 160 ${y - body / 2 + 1} Z`} fill={c1} stroke="#0b1322" strokeOpacity={0.3} />
      ) : (
        <path d={`M${w * 0.42} ${y + 4} L ${w * 0.6} ${y + 4} L ${w * 0.5} ${y + 26} L ${w * 0.44} ${y + 26} Z`} fill={c1} stroke="#0b1322" strokeOpacity={0.35} />
      )}
      {/* motores */}
      {prop ? (
        <>
          <rect x={146} y={y - body / 2 - 6} width={22} height={8} rx={4} fill="#94a3b8" />
          <line x1={168} y1={y - body / 2 - 16} x2={168} y2={y - body / 2 + 6} stroke="#94a3b8" strokeWidth={2} />
        </>
      ) : (
        <rect x={w * 0.46} y={y + 12} width={long ? 30 : 24} height={long ? 12 : 10} rx={5} fill="#94a3b8" />
      )}
      {/* trem de pouso */}
      <g stroke="#64748b" strokeWidth={2}>
        <line x1={w - 40} y1={y + body / 2} x2={w - 40} y2={y + body / 2 + 10} />
        <line x1={w * 0.52} y1={y + body / 2} x2={w * 0.52} y2={y + body / 2 + 10} />
      </g>
      <circle cx={w - 40} cy={y + body / 2 + 12} r={3} fill="#334155" />
      <circle cx={w * 0.52} cy={y + body / 2 + 12} r={4} fill="#334155" />
    </svg>
  );
}
