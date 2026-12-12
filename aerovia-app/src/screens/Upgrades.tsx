import { Lock } from "lucide-react";
import { UPGRADES } from "../data/upgrades";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { money } from "../ui/format";
import { failMsg } from "../ui/helpers";
import { iconFor } from "../ui/icons";
import { cx } from "../ui/kit";

export function Upgrades() {
  const { e, s } = useGame();
  const ui = useUi();
  const rep = e.reputationTarget();
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-300">
        Melhorias são permanentes e valem para toda a companhia. Cada nível custa mais que o anterior. Caixa: <b className="text-ink-100">{money(s.cash)}</b>
      </p>
      <div className="grid gap-2.5 cq:grid-cols-2">
        {UPGRADES.map((u) => {
          const lvl = s.upgrades[u.id];
          const max = lvl >= u.maxLevel;
          const locked = s.level < u.minCompanyLevel;
          const cost = max ? 0 : u.cost(lvl + 1);
          const Icon = iconFor(u.icon);
          return (
            <div key={u.id} className={cx("card flex flex-col px-3.5 py-3", locked && "opacity-70")}>
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-300">
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{u.name}</div>
                  <p className="text-xs text-ink-400">{u.description}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-1" aria-label={`Nível ${lvl} de ${u.maxLevel}`}>
                {Array.from({ length: u.maxLevel }).map((_, i) => (
                  <span key={i} className={cx("h-1.5 flex-1 rounded-full", i < lvl ? "bg-cyan-400" : "bg-white/10")} />
                ))}
              </div>
              <div className="mt-2 text-xs">
                <div className="text-ink-300">Agora: {lvl ? u.effect(lvl) : "sem efeito"}</div>
                {!max && <div className="text-emerald-300">Próximo: {u.effect(lvl + 1)}</div>}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="num text-base font-semibold">{max ? "Nível máximo" : money(cost)}</span>
                {locked ? (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                    <Lock size={12} /> nível {u.minCompanyLevel}
                  </span>
                ) : (
                  !max && (
                    <button
                      className="btn-primary !px-3 !py-1.5 text-xs"
                      disabled={s.cash < cost}
                      onClick={() => {
                        const r = e.buyUpgrade(u.id);
                        if (!r.ok) ui.toast("Não foi possível", failMsg(r), "err");
                      }}
                    >
                      Melhorar
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="card px-4 py-3">
        <div className="label mb-2">Como a reputação é formada (alvo: {Math.round(rep.total)})</div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs cq:grid-cols-2">
          {rep.parts.map((p) => (
            <div key={p.label} className="flex justify-between">
              <span className="text-ink-400">{p.label}</span>
              <span className={cx("num", p.value > 0 && p.label !== "Base" ? "text-good" : p.value < 0 ? "text-bad" : "text-ink-200")}>
                {p.value > 0 && p.label !== "Base" ? "+" : ""}
                {p.value.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-ink-500">A reputação atual ({Math.round(s.reputation)}) se aproxima do alvo um pouco a cada dia e aumenta sua fatia de mercado.</p>
      </div>
    </div>
  );
}
