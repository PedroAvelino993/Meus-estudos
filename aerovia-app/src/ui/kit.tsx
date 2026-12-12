import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]): string {
  return c.filter(Boolean).join(" ");
}

export function Stat({ label, value, sub, tone, icon }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "good" | "bad" | "warn"; icon?: ReactNode }) {
  return (
    <div className="card min-w-0 px-3.5 py-3">
      <div className="label flex items-center gap-1.5">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className={cx("num mt-1 truncate text-[22px] font-semibold leading-tight", tone === "good" && "text-good", tone === "bad" && "text-bad", tone === "warn" && "text-amber-300")}>{value}</div>
      {sub && <div className="mt-0.5 truncate text-xs text-ink-400">{sub}</div>}
    </div>
  );
}

export function Bar({ value, tone = "cyan", className }: { value: number; tone?: "cyan" | "good" | "bad" | "warn" | "plain"; className?: string }) {
  const v = Math.max(0, Math.min(1, value));
  const color = { cyan: "bg-cyan-400", good: "bg-emerald-400", bad: "bg-red-400", warn: "bg-amber-400", plain: "bg-ink-300" }[tone];
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full bg-white/10", className)}>
      <div className={cx("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function conditionTone(c: number): "good" | "warn" | "bad" {
  return c >= 60 ? "good" : c >= 40 ? "warn" : "bad";
}

export function Section({ title, right, children, className }: { title: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("mb-5", className)}>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h3 className="font-display text-[15px] font-semibold uppercase tracking-wide text-ink-200">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

export function Empty({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      {icon && <div className="text-ink-400">{icon}</div>}
      <div className="font-semibold text-ink-100">{title}</div>
      {body && <p className="max-w-sm text-sm text-ink-400">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Modal({ title, onClose, children, wide, footer }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx("glass flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl animate-slide-up sm:rounded-2xl", wide ? "sm:max-w-4xl" : "sm:max-w-lg")} role="dialog" aria-modal="true">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <button className="rounded-lg p-1.5 text-ink-300 hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        <div className="scroll-y flex-1 px-5 py-4">{children}</div>
        {footer && <div className="border-t border-line px-5 py-3 safe-bottom">{footer}</div>}
      </div>
    </div>
  );
}

export function Segmented<T extends string | number>({ value, options, onChange, size = "md" }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; size?: "sm" | "md" }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-night-850 p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          onClick={() => onChange(o.value)}
          className={cx(
            "rounded-md font-semibold transition",
            size === "sm" ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
            o.value === value ? "bg-cyan-400 text-night-950" : "text-ink-300 hover:text-white",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function KV({ k, v, hint }: { k: ReactNode; v: ReactNode; hint?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/5 py-2 text-sm last:border-0">
      <span className="text-ink-400">{k}</span>
      <span className="text-right text-ink-100">
        {v}
        {hint && <span className="block text-[11px] text-ink-500">{hint}</span>}
      </span>
    </div>
  );
}

export function Tag({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "cyan" | "good" | "bad" | "warn" | "violet" }) {
  const t = {
    plain: "border-line bg-night-700/70 text-ink-200",
    cyan: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
    good: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    bad: "border-red-400/30 bg-red-400/10 text-red-300",
    warn: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    violet: "border-violet-400/30 bg-violet-400/10 text-violet-300",
  }[tone];
  return <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold", t)}>{children}</span>;
}

export function EstimateNote({ children }: { children: ReactNode }) {
  return <span className="ml-1 inline-flex rounded border border-amber-400/30 bg-amber-400/10 px-1 py-px text-[9.5px] font-bold uppercase tracking-wide text-amber-300">{children}</span>;
}

export function Confirm({
  title,
  children,
  confirmLabel,
  tone = "primary",
  onConfirm,
  onClose,
}: {
  title: ReactNode;
  children: ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button
            className={tone === "danger" ? "btn-danger" : "btn-primary"}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      }
    >
      <div className="text-sm text-ink-200">{children}</div>
    </Modal>
  );
}

export function PanelHeader({ kicker, title, sub, onClose, right }: { kicker?: ReactNode; title: ReactNode; sub?: ReactNode; onClose?: () => void; right?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 [@media(max-height:499px)]:py-1.5">
      <div className="min-w-0">
        {kicker && <div className="label text-cyan-300 [@media(max-height:499px)]:hidden">{kicker}</div>}
        <h2 className="truncate font-display text-xl font-semibold leading-tight">{title}</h2>
        {sub && <div className="mt-0.5 truncate text-xs text-ink-400">{sub}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {right}
        {onClose && (
          <button className="rounded-lg p-2 text-ink-300 hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
