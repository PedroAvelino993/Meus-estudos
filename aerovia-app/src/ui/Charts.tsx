import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Cores validadas para tema escuro (superfície #0d1524). */
export const SERIES = { a: "#0ea5e9", b: "#d97706" };

function useWidth<T extends HTMLElement>(): [React.RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  // mede antes de desenhar: o gráfico nunca nasce mais largo que o painel
  useLayoutEffect(() => {
    if (!ref.current) return;
    setW(Math.max(200, ref.current.clientWidth));
    const ro = new ResizeObserver((e) => setW(Math.max(200, e[0].contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function niceTicks(min: number, max: number, n = 4): number[] {
  if (max === min) max = min + 1;
  const span = max - min;
  const step0 = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n + 0.5) ?? mag * 10;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = start; v <= end + step * 0.01; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

interface TipState {
  x: number;
  i: number;
}

function Tooltip({ x, width, children }: { x: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x + 10, 0), width - 170);
  return (
    <div className="pointer-events-none absolute top-1 z-10 w-[160px] rounded-lg border border-line bg-night-900/95 px-2.5 py-1.5 text-[11px] shadow-panel" style={{ left }}>
      {children}
    </div>
  );
}

/** Barras positivas/negativas em torno do zero (ex.: lucro diário). */
export function PolarityBars({ values, labels, format, height = 170, title }: { values: number[]; labels: string[]; format: (v: number) => string; height?: number; title: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<TipState | null>(null);
  const padL = 78, padB = 20, padT = 8;
  const innerW = w - padL - 6;
  const min = Math.min(0, ...values), max = Math.max(0, ...values);
  const ticks = niceTicks(min, max);
  const lo = Math.min(ticks[0], min), hi = Math.max(ticks[ticks.length - 1], max);
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo || 1)) * (height - padT - padB);
  const bw = innerW / Math.max(values.length, 1);
  const barW = Math.max(2, bw - 2);
  return (
    <div ref={ref} className="relative" aria-label={title}>
      <svg width={w} height={height} role="img" aria-label={title} onPointerLeave={() => setTip(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - 4} y1={y(t)} y2={y(t)} stroke={t === 0 ? "rgba(203,213,234,0.45)" : "rgba(148,178,230,0.1)"} />
            <text x={padL - 6} y={y(t) + 3.5} textAnchor="end" className="fill-ink-400 text-[10px]">
              {format(t)}
            </text>
          </g>
        ))}
        {values.map((v, i) => {
          const x = padL + i * bw + 1;
          const top = v >= 0 ? y(v) : y(0);
          const h = Math.max(1, Math.abs(y(v) - y(0)));
          const r = Math.min(4, barW / 2, h);
          const color = v >= 0 ? SERIES.a : SERIES.b;
          // cantos arredondados só na ponta oposta à linha do zero
          const d =
            v >= 0
              ? `M${x},${top + h} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${top + h} Z`
              : `M${x},${top} V${top + h - r} Q${x},${top + h} ${x + r},${top + h} H${x + barW - r} Q${x + barW},${top + h} ${x + barW},${top + h - r} V${top} Z`;
          return (
            <g key={i}>
              <path d={d} fill={color} opacity={tip && tip.i !== i ? 0.55 : 1} />
              <rect x={padL + i * bw} y={padT} width={bw} height={height - padT - padB} fill="transparent" onPointerEnter={() => setTip({ x: padL + i * bw, i })} onPointerDown={() => setTip({ x: padL + i * bw, i })} />
            </g>
          );
        })}
        {labels.length > 0 &&
          [0, Math.floor(labels.length / 2), labels.length - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => (
            <text key={i} x={padL + i * bw + bw / 2} y={height - 5} textAnchor="middle" className="fill-ink-400 text-[10px]">
              {labels[i]}
            </text>
          ))}
      </svg>
      {tip && (
        <Tooltip x={tip.x} width={w}>
          <div className="text-ink-400">{labels[tip.i]}</div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm" style={{ background: values[tip.i] >= 0 ? SERIES.a : SERIES.b }} />
            <span className="font-semibold text-ink-100">{format(values[tip.i])}</span>
          </div>
        </Tooltip>
      )}
    </div>
  );
}

/** Linhas no mesmo eixo (no máximo 2 séries), com legenda, rótulo no fim e cursor. */
export function Lines({ series, labels, format, height = 180, title }: { series: { name: string; values: number[]; color: string }[]; labels: string[]; format: (v: number) => string; height?: number; title: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<TipState | null>(null);
  const padL = 78, padR = 70, padB = 20, padT = 10;
  const all = series.flatMap((s) => s.values);
  const ticks = niceTicks(Math.min(0, ...all), Math.max(...all, 1));
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const n = Math.max(1, labels.length - 1);
  const x = (i: number) => padL + (i / n) * (w - padL - padR);
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo || 1)) * (height - padT - padB);
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const px = e.clientX - r.left;
    const i = Math.round(((px - padL) / (w - padL - padR)) * n);
    if (i >= 0 && i <= n) setTip({ x: x(i), i });
  };
  return (
    <div ref={ref} className="relative">
      {series.length > 1 && (
        <div className="mb-1 flex gap-3 text-[11px] text-ink-300">
          {series.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <span className="h-[3px] w-3 rounded-full" style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
      <svg width={w} height={height} role="img" aria-label={title} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setTip(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR + 4} y1={y(t)} y2={y(t)} stroke={t === 0 ? "rgba(203,213,234,0.35)" : "rgba(148,178,230,0.1)"} />
            <text x={padL - 6} y={y(t) + 3.5} textAnchor="end" className="fill-ink-400 text-[10px]">
              {format(t)}
            </text>
          </g>
        ))}
        {series.map((s) => {
          const d = s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
          const last = s.values[s.values.length - 1] ?? 0;
          return (
            <g key={s.name}>
              <path d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              <text x={x(s.values.length - 1) + 6} y={y(last) + 3.5} className="fill-ink-200 text-[10.5px] font-semibold">
                {series.length > 1 ? s.name : format(last)}
              </text>
            </g>
          );
        })}
        {tip && <line x1={tip.x} x2={tip.x} y1={padT} y2={height - padB} stroke="rgba(203,213,234,0.35)" />}
        {tip &&
          series.map((s) => (
            <circle key={s.name} cx={tip.x} cy={y(s.values[tip.i] ?? 0)} r={4.5} fill={s.color} stroke="#0d1524" strokeWidth={2} />
          ))}
        {[0, Math.floor(n / 2), n].filter((v, i, a) => a.indexOf(v) === i).map((i) => (
          <text key={i} x={x(i)} y={height - 5} textAnchor="middle" className="fill-ink-400 text-[10px]">
            {labels[i]}
          </text>
        ))}
      </svg>
      {tip && (
        <Tooltip x={tip.x} width={w}>
          <div className="text-ink-400">{labels[tip.i]}</div>
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-ink-300">
                <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="font-semibold text-ink-100">{format(s.values[tip.i] ?? 0)}</span>
            </div>
          ))}
        </Tooltip>
      )}
    </div>
  );
}

export function Sparkline({ values, color = SERIES.a, height = 34 }: { values: number[]; color?: string; height?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  if (values.length < 2) return <div ref={ref} style={{ height }} />;
  const min = Math.min(...values), max = Math.max(...values);
  const x = (i: number) => (i / (values.length - 1)) * (w - 4) + 2;
  const y = (v: number) => 3 + (1 - (v - min) / (max - min || 1)) * (height - 6);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return (
    <div ref={ref}>
      <svg width={w} height={height} aria-hidden>
        <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={3} fill={color} />
      </svg>
    </div>
  );
}

/** Barras horizontais de magnitude (uma cor), com valores escritos. */
export function HBars({ items, format }: { items: { label: string; value: number }[]; format: (v: number) => string }) {
  const max = Math.max(1, ...items.map((i) => Math.abs(i.value)));
  return (
    <div className="space-y-1.5">
      {items.map((i) => (
        <div key={i.label} className="grid grid-cols-[120px_1fr_auto] items-center gap-2 text-xs cq:grid-cols-[170px_1fr_auto]">
          <span className="truncate text-ink-300">{i.label}</span>
          <div className="h-2.5 overflow-hidden rounded-r bg-white/5">
            <div className="h-full rounded-r" style={{ width: `${(Math.abs(i.value) / max) * 100}%`, background: SERIES.b }} />
          </div>
          <span className="num w-20 text-right text-ink-100">{format(i.value)}</span>
        </div>
      ))}
    </div>
  );
}
