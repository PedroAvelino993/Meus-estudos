import { Check, Lock, Scale } from "lucide-react";
import { useState } from "react";
import { AIRCRAFT, AIRCRAFT_BY_ID, CATEGORY_LABEL, type Category } from "../data/aircraft";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { PurchaseDialog, type PurchaseReq } from "../panels/Purchase";
import { SourceLink } from "../panels/ModelPanel";
import { AircraftPhoto } from "../ui/AircraftPhoto";
import { money, num } from "../ui/format";
import { EstimateNote, Segmented, Tag, cx } from "../ui/kit";

type Tab = "new" | "used" | "compare";

export function Shop() {
  const { e, s } = useGame();
  const ui = useUi();
  const [tab, setTab] = useState<Tab>("new");
  const [cat, setCat] = useState<Category | "all">("all");
  const [buy, setBuy] = useState<PurchaseReq | null>(null);
  const [cmp, setCmp] = useState<string[]>(["atr72-600", "a320neo", "b787-9"].filter((x) => AIRCRAFT_BY_ID[x]));
  const models = AIRCRAFT.filter((m) => cat === "all" || m.category === cat);
  const used = s.used.filter((o) => cat === "all" || AIRCRAFT_BY_ID[o.model].category === cat).sort((a, b) => AIRCRAFT_BY_ID[a.model].game.seats - AIRCRAFT_BY_ID[b.model].game.seats || a.price - b.price);
  const days = Math.max(0, Math.ceil((s.usedRefreshAt - s.time) / 1440));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "new", label: "Novos" },
            { value: "used", label: `Usados (${s.used.length})` },
            { value: "compare", label: "Comparar" },
          ]}
        />
        {tab !== "compare" && (
          <Segmented
            size="sm"
            value={cat}
            onChange={setCat}
            options={[{ value: "all", label: "Todos" }, ...(["regional", "medio", "longo"] as Category[]).map((c) => ({ value: c, label: CATEGORY_LABEL[c] }))]}
          />
        )}
      </div>
      <p className="text-xs text-ink-400">
        Caixa disponível: <b className="text-ink-100">{money(s.cash)}</b>. Preços do jogo são estimativas de mercado (não são preços oficiais); a ficha de cada modelo mostra o preço de tabela publicado e a fonte.
      </p>

      {tab === "new" && (
        <div className="grid gap-3 cq2:grid-cols-2">
          {models.map((m) => {
            const lock = e.canBuyModel(m.id);
            const owned = s.fleet.filter((a) => a.model === m.id).length;
            return (
              <div key={m.id} className={cx("card overflow-hidden", !lock.ok && "opacity-75")}>
                <button className="block w-full text-left" onClick={() => ui.select({ type: "model", id: m.id })}>
                  <div className="relative">
                    <AircraftPhoto model={m} className="aspect-[16/8] w-full" c1={s.id.color2} c2={s.id.color1} />
                    <div className="absolute left-2 top-2 flex gap-1">
                      <Tag tone={m.category === "longo" ? "violet" : m.category === "medio" ? "cyan" : "plain"}>{CATEGORY_LABEL[m.category]}</Tag>
                      {owned > 0 && <Tag tone="good">{owned} na frota</Tag>}
                    </div>
                    {!lock.ok && (
                      <div className="absolute right-2 top-2">
                        <Tag tone="warn">
                          <Lock size={10} /> nível {m.game.level}
                        </Tag>
                      </div>
                    )}
                  </div>
                  <div className="px-3 pt-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold">{m.name}</h3>
                      <span className="text-xs text-ink-400">{m.manufacturer}</span>
                    </div>
                    <div className="mt-1 grid grid-cols-3 gap-1 text-[11px] text-ink-300">
                      <span>{m.game.seats} assentos</span>
                      <span>{num(m.game.rangeKm)} km</span>
                      <span className="truncate">{m.facts.power.perEngine.split(" (")[0]}</span>
                    </div>
                  </div>
                </button>
                <div className="flex items-end justify-between gap-2 px-3 pb-3 pt-2">
                  <div>
                    <div className="num text-lg font-semibold">
                      {m.game.priceNew ? money(m.game.priceNew) : "Só usados"}
                      {m.game.priceNew && <EstimateNote>jogo</EstimateNote>}
                    </div>
                    <div className="text-[11px] text-ink-400">{m.game.priceNew ? `ou leasing ${money(m.game.leaseNew)}/mês` : "produção encerrada"}</div>
                  </div>
                  <div className="flex gap-1.5">
                    {m.game.priceNew ? (
                      <>
                        <button className="btn-ghost !px-2.5 !py-1.5 text-xs" disabled={!lock.ok} onClick={() => setBuy({ modelId: m.id, mode: "lease" })}>
                          Leasing
                        </button>
                        <button className="btn-primary !px-2.5 !py-1.5 text-xs" disabled={!lock.ok || s.cash < m.game.priceNew} onClick={() => setBuy({ modelId: m.id, mode: "buy" })}>
                          Comprar
                        </button>
                      </>
                    ) : (
                      <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => setTab("used")}>
                        Ver usados
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "used" && (
        <div className="space-y-2">
          <p className="text-xs text-ink-400">Novas ofertas em {days} dia(s). Preço de usado = estimativa do jogo pela idade e condição.</p>
          {used.map((o) => {
            const m = AIRCRAFT_BY_ID[o.model];
            const lock = e.canBuyModel(o.model);
            return (
              <div key={o.id} className={cx("card flex flex-col gap-3 overflow-hidden cq:flex-row", !lock.ok && "opacity-70")}>
                <button className="cq:w-44" onClick={() => ui.select({ type: "model", id: m.id })}>
                  <AircraftPhoto model={m} credit="none" className="aspect-[16/9] h-full w-full cq:aspect-auto" c1={s.id.color2} c2={s.id.color1} />
                </button>
                <div className="flex flex-1 flex-wrap items-center justify-between gap-3 px-3 pb-3 cq:py-3 cq:pl-0">
                  <div className="min-w-0">
                    <div className="font-semibold">{m.name}</div>
                    <div className="text-xs text-ink-400">
                      Fabricado em {o.buildYear} · {num(o.hours)} h · condição {o.condition}% · {o.seller}
                    </div>
                    {!lock.ok && <div className="mt-0.5 text-xs text-amber-300">{lock.reasons[0]}</div>}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="num text-lg font-semibold">{money(o.price)}</div>
                      <div className="text-[11px] text-ink-400">ou {money(o.lease)}/mês</div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button className="btn-primary !px-2.5 !py-1 text-xs" disabled={!lock.ok || s.cash < o.price} onClick={() => setBuy({ modelId: o.model, offerId: o.id, mode: "buy" })}>
                        Comprar
                      </button>
                      <button className="btn-ghost !px-2.5 !py-1 text-xs" disabled={!lock.ok} onClick={() => setBuy({ modelId: o.model, offerId: o.id, mode: "lease" })}>
                        Leasing
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {used.length === 0 && <p className="text-sm text-ink-400">Nenhuma oferta nesta categoria agora.</p>}
        </div>
      )}

      {tab === "compare" && <Compare ids={cmp} setIds={setCmp} />}
      {buy && <PurchaseDialog req={buy} onClose={() => setBuy(null)} />}
    </div>
  );
}

function Compare({ ids, setIds }: { ids: string[]; setIds: (v: string[]) => void }) {
  const { s } = useGame();
  const models = ids.map((i) => AIRCRAFT_BY_ID[i]);
  const toggle = (id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 4 ? [...ids.slice(1), id] : [...ids, id]);
  const rows: [string, (m: (typeof models)[number]) => React.ReactNode, boolean?][] = [
    ["Fabricante", (m) => m.manufacturer],
    ["Categoria", (m) => CATEGORY_LABEL[m.category]],
    ["Entrada em serviço", (m) => m.facts.introduction.value],
    ["Passageiros (típico)", (m) => m.facts.seatsTypical.value],
    ["Alcance (fonte)", (m) => `${num(m.facts.rangeKm.value)} km`],
    ["Cruzeiro", (m) => m.facts.cruise.value],
    ["Potência / empuxo por motor", (m) => `${m.facts.power.perEngine} ${m.facts.power.kind === "shp" ? "(turboélice)" : "(jato)"}`],
    ["Motores", (m) => m.facts.engines.value],
    ["Peso máx. de decolagem", (m) => `${num(m.facts.mtowT.value, 1)} t`],
    ["Consumo de referência", (m) => m.facts.fuelBurn.value],
    ["Preço de tabela publicado", (m) => (m.facts.listPrice ? `US$ ${num(m.facts.listPrice.value, 1)} mi (${m.facts.listPrice.note})` : "—")],
    ["Preço no jogo", (m) => (m.game.priceNew ? money(m.game.priceNew) : "só usados"), true],
    ["Leasing no jogo", (m) => `${money(m.game.leaseNew)}/mês`, true],
    ["Assentos no jogo", (m) => m.game.seats, true],
    ["Custo por hora (tripulação + manutenção)", (m) => money(m.game.crewHr + m.game.maintHr), true],
    ["Nível exigido", (m) => m.game.level, true],
  ];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {AIRCRAFT.map((m) => (
          <button key={m.id} onClick={() => toggle(m.id)} className={cx("chip", ids.includes(m.id) && "!border-cyan-400/60 !bg-cyan-400/15 !text-cyan-200")}>
            {ids.includes(m.id) && <Check size={11} />}
            {m.name}
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-400">
        <Scale size={12} className="mr-1 inline" />
        Escolha até 4 modelos. Linhas com <EstimateNote>jogo</EstimateNote> são valores da simulação; as demais vêm das fontes citadas na ficha.
      </p>
      <div className="scroll-y overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead>
            <tr className="bg-night-850">
              <th className="w-40 px-3 py-2" />
              {models.map((m) => (
                <th key={m.id} className="px-3 py-2 align-bottom">
                  <AircraftPhoto model={m} credit="none" className="mb-1.5 aspect-[16/9] w-full rounded-md" c1={s.id.color2} c2={s.id.color1} />
                  <div className="font-display text-sm font-semibold">{m.name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn, game]) => (
              <tr key={label} className="border-t border-white/5">
                <td className="px-3 py-1.5 text-ink-400">
                  {label}
                  {game && <EstimateNote>jogo</EstimateNote>}
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-1.5 text-ink-100">
                    {fn(m)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-white/5">
              <td className="px-3 py-1.5 text-ink-400">Fonte</td>
              {models.map((m) => (
                <td key={m.id} className="px-3 py-1.5 text-[10.5px] text-ink-400">
                  <SourceLink source={m.facts.rangeKm.source} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
