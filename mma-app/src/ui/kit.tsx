// Peças de interface reutilizadas: janelas, seletores grandes, barras, bandeira, avisos.
import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { flagDataUrl } from "../art/flags";

export function Sheet({ title, onClose, children, wide = false, footer }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center animate-fade-in" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-coal-850 shadow-2xl sm:rounded-[28px] animate-slide-up ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}>
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
          <div className="font-display text-[26px] leading-none tracking-wide">{title}</div>
          <button className="btn-dark h-10 w-10 shrink-0 rounded-full" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        <div className="scroll-y flex-1 px-4 py-4 sm:px-5">{children}</div>
        {footer && <div className="border-t border-white/[0.06] px-4 py-3 safe-pb sm:px-5">{footer}</div>}
      </div>
    </div>
  );
}

export function Stepper({ label, value, onPrev, onNext, sub }: { label: string; value: ReactNode; onPrev: () => void; onNext: () => void; sub?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] p-1.5">
      <button className="btn-dark h-12 w-12 shrink-0 rounded-xl" onClick={onPrev} aria-label={`${label} anterior`}>
        <ChevronLeft size={24} />
      </button>
      <div className="min-w-0 flex-1 text-center">
        <div className="label !text-[10px]">{label}</div>
        <div className="truncate font-cond text-[17px] font-bold leading-tight">{value}</div>
        {sub && <div className="truncate text-[11px] text-ink-400">{sub}</div>}
      </div>
      <button className="btn-dark h-12 w-12 shrink-0 rounded-xl" onClick={onNext} aria-label={`${label} seguinte`}>
        <ChevronRight size={24} />
      </button>
    </div>
  );
}

export const cycle = (i: number, d: number, n: number) => (i + d + n) % n;

export function Swatches({ label, colors, value, onPick }: { label: string; colors: string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div>
      <div className="label mb-1.5">{label}</div>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => onPick(c)}
            className={`h-10 w-10 rounded-xl border-2 transition active:scale-90 ${value === c ? "border-white ring-2 ring-white/30" : "border-white/10"}`}
            style={{ background: c }}
            aria-label={`Cor ${c}`}
          />
        ))}
      </div>
    </div>
  );
}

export function Bar({ value, max = 100, color = "#e62929", h = 8, className = "" }: { value: number; max?: number; color?: string; h?: number; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-full bg-white/[0.08] ${className}`} style={{ height: h }}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%`, background: color }} />
    </div>
  );
}

export function Flag({ code, className = "h-4 w-6" }: { code: string; className?: string }) {
  return <img src={flagDataUrl(code, 48, 32)} alt={code} className={`${className} rounded-[3px] object-cover shadow`} draggable={false} />;
}

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 font-cond text-[13px] font-semibold ${className}`}>{children}</span>;
}

export function Toggle({ label, on, onChange, sub }: { label: string; on: boolean; onChange: (v: boolean) => void; sub?: string }) {
  return (
    <button className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-left" onClick={() => onChange(!on)}>
      <div>
        <div className="font-cond text-[17px] font-bold">{label}</div>
        {sub && <div className="text-xs text-ink-400">{sub}</div>}
      </div>
      <div className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-good" : "bg-white/15"}`}>
        <div className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
      </div>
    </button>
  );
}

/** Aviso curto que some sozinho. */
export function useToast() {
  const [toast, setToast] = useState<{ text: string; k: number; tone: "ok" | "bad" | "info" } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);
  const view = toast ? (
    <div key={toast.k} className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center px-4 safe-pt">
      <div className={`max-w-md rounded-2xl border px-4 py-3 text-center font-cond text-[16px] font-semibold shadow-2xl animate-pop ${toast.tone === "bad" ? "border-blood-500/40 bg-blood-700/90" : toast.tone === "ok" ? "border-good/40 bg-[#0f3a24]/95" : "border-white/15 bg-coal-700/95"}`}>
        {toast.text}
      </div>
    </div>
  ) : null;
  return { show: (text: string, tone: "ok" | "bad" | "info" = "info") => text && setToast({ text, k: Math.random(), tone }), view };
}

export function Confirm({ title, text, yes, onYes, onClose, danger = false }: { title: string; text: string; yes: string; onYes: () => void; onClose: () => void; danger?: boolean }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="mb-5 text-ink-200">{text}</p>
      <div className="grid grid-cols-2 gap-3">
        <button className="btn-dark h-14 text-xl" onClick={onClose}>
          Cancelar
        </button>
        <button className={`${danger ? "btn-red" : "btn-gold"} h-14 text-xl`} onClick={onYes}>
          {yes}
        </button>
      </div>
    </Sheet>
  );
}

/** Pequeno gráfico de linha (evolução). */
export function Spark({ data, color = "#f7c948", h = 64 }: { data: number[]; color?: string; h?: number }) {
  if (data.length < 2) return <div className="flex items-center justify-center text-xs text-ink-400" style={{ height: h }}>Treine e lute para ver sua evolução.</div>;
  const min = Math.min(...data) - 1, max = Math.max(...data) + 1;
  const W = 300;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, h - 6 - ((v - min) / (max - min)) * (h - 12)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="w-full" style={{ height: h }} preserveAspectRatio="none">
      <path d={`${d} L${W},${h} L0,${h} Z`} fill={color} opacity={0.12} />
      <path d={d} fill="none" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={4} fill={color} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
