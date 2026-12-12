import { ExternalLink, Lock, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { AIRCRAFT_BY_ID, CATEGORY_LABEL, FAMILY_LABEL, type AircraftModel, type Sourced } from "../data/aircraft";
import { SIZE_LABEL } from "../data/airports";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { AircraftPhoto } from "../ui/AircraftPhoto";
import { getCurrency, money, num } from "../ui/format";
import { EstimateNote, KV, PanelHeader, Section } from "../ui/kit";
import { PurchaseDialog, type PurchaseReq } from "./Purchase";

/** Converte "Wikipédia (en) — "Artigo"" num link para o artigo. */
export function SourceLink({ source }: { source: string }) {
  const m = source.match(/Wikip[ée]dia \((en|pt)\) — "(.+)"/);
  if (!m) return <span>{source}</span>;
  const url = `https://${m[1]}.wikipedia.org/wiki/${encodeURIComponent(m[2].replace(/ /g, "_"))}`;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 hover:text-cyan-300 hover:underline">
      {source} <ExternalLink size={9} />
    </a>
  );
}

function F<T>({ k, f, fmt }: { k: string; f: Sourced<T> | null | undefined; fmt?: (v: T) => string }) {
  if (!f) return <KV k={k} v={<span className="text-ink-500">não informado na fonte</span>} />;
  return (
    <KV
      k={k}
      v={fmt ? fmt(f.value) : String(f.value)}
      hint={
        <>
          {f.note && <span className="block">{f.note}</span>}
          <SourceLink source={f.source} />
        </>
      }
    />
  );
}

/** Ficha técnica: dados reais (com fonte) separados dos valores do jogo (estimativas). */
export function ModelSheet({ m }: { m: AircraftModel }) {
  const f = m.facts;
  const usd = (v: number) => `US$ ${num(v, v < 100 ? 1 : 0)} milhões`;
  return (
    <>
      <Section title="Ficha técnica (dados reais)">
        <div className="card px-3.5 py-1">
          <KV k="Fabricante" v={m.manufacturer} />
          <KV k="Designador ICAO" v={<span className="font-mono">{m.icao}</span>} />
          {f.firstFlightOrLaunch && <F k="Lançamento / 1º voo" f={f.firstFlightOrLaunch} />}
          <F k="Entrada em serviço" f={f.introduction} />
          <F k="Passageiros (típico)" f={f.seatsTypical} />
          <F k="Passageiros (máximo)" f={f.seatsMax} fmt={(v) => num(v)} />
          <F k="Carga" f={f.cargo} />
          <F k="Alcance" f={f.rangeKm} fmt={(v) => `${num(v)} km`} />
          <F k="Velocidade de cruzeiro" f={f.cruise} />
          <F k="Motores" f={f.engines} />
          <KV
            k={f.power.kind === "shp" ? "Potência por motor (turboélice)" : "Empuxo por motor (jato)"}
            v={f.power.perEngine}
            hint={
              <>
                <span className="block">{f.power.kind === "shp" ? "SHP = potência no eixo" : "kN = quilonewtons de empuxo"}</span>
                <SourceLink source={f.power.source} />
              </>
            }
          />
          <F k="Peso máximo de decolagem" f={f.mtowT} fmt={(v) => `${num(v, 1)} t`} />
          <F k="Consumo de referência" f={f.fuelBurn} />
          <F k="Comprimento" f={f.length} />
          <F k="Envergadura" f={f.wingspan} />
        </div>
        {f.status && <p className="mt-2 rounded-lg border border-amber-400/25 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">{f.status}</p>}
      </Section>

      <Section title="Preços">
        <div className="card px-3.5 py-1">
          <KV
            k="Preço de tabela (publicado)"
            v={f.listPrice ? usd(f.listPrice.value) : <span className="text-ink-500">não informado</span>}
            hint={
              f.listPrice ? (
                <>
                  <span className="block">{f.listPrice.note}; companhias costumam pagar bem menos</span>
                  <SourceLink source={f.listPrice.source} />
                </>
              ) : undefined
            }
          />
          {f.marketValue && (
            <KV
              k="Valor de mercado (publicado)"
              v={usd(f.marketValue.value)}
              hint={
                <>
                  {f.marketValue.note && <span className="block">{f.marketValue.note}</span>}
                  <SourceLink source={f.marketValue.source} />
                </>
              }
            />
          )}
          <KV
            k={
              <>
                Preço no jogo (novo)
                <EstimateNote>estimativa</EstimateNote>
              </>
            }
            v={m.game.priceNew ? money(m.game.priceNew) : "fora de produção"}
            hint={getCurrency() === "BRL" ? "convertido pela taxa definida nas configurações" : "estimativa de mercado para balancear o jogo"}
          />
          <KV
            k={
              <>
                Leasing no jogo (novo)
                <EstimateNote>estimativa</EstimateNote>
              </>
            }
            v={m.game.priceNew ? `${money(m.game.leaseNew)}/mês` : "só usados"}
          />
        </div>
      </Section>

      <Section
        title={
          <>
            Valores da simulação <EstimateNote>jogo</EstimateNote>
          </>
        }
      >
        <div className="card px-3.5 py-1">
          <KV k="Assentos na configuração do jogo" v={m.game.seats} />
          <KV k="Alcance usado" v={`${num(m.game.rangeKm)} km`} />
          <KV k="Velocidade usada" v={`${m.game.cruiseKmh} km/h`} />
          <KV k="Consumo" v={`${num(m.game.burnKgKm, 2)} kg/km + ${num(m.game.ltoKg)} kg por decolagem`} />
          <KV k="Tripulação" v={`${money(m.game.crewHr)}/h de voo`} />
          <KV k="Manutenção" v={`${money(m.game.maintHr)}/h + revisão de ${money(m.game.checkCost)}`} />
          <KV k="Tempo mínimo de solo" v={`${m.game.turnMin} min`} />
          <KV k="Carga no porão" v={`${num(m.game.cargoT, 1)} t por voo`} />
          <KV k="Aeroporto mínimo (regra do jogo)" v={SIZE_LABEL[m.game.minAirport]} />
          <KV k="Liberado no nível" v={m.game.level} />
        </div>
      </Section>
    </>
  );
}

export function ModelPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { e, s } = useGame();
  const ui = useUi();
  const m = AIRCRAFT_BY_ID[id];
  const [buy, setBuy] = useState<PurchaseReq | null>(null);
  const lock = e.canBuyModel(id);
  const used = s.used.filter((o) => o.model === id);
  const owned = s.fleet.filter((a) => a.model === id).length;
  return (
    <div className="flex h-full flex-col">
      <PanelHeader kicker={`${CATEGORY_LABEL[m.category]} · ${FAMILY_LABEL[m.family]}`} title={m.name} sub={`${m.manufacturer}${owned ? ` · ${owned} na sua frota` : ""}`} onClose={onClose} />
      <div className="scroll-y flex-1">
        <AircraftPhoto model={m} credit="full" className="aspect-[16/9] max-h-[34vh] w-full" c1={s.id.color2} c2={s.id.color1} />
        <div className="px-4 py-4">
          <div className="mb-4 grid grid-cols-3 gap-2 text-center">
            <div className="card px-2 py-2">
              <div className="label">Assentos</div>
              <div className="num text-lg font-semibold">{m.game.seats}</div>
            </div>
            <div className="card px-2 py-2">
              <div className="label">Alcance</div>
              <div className="num text-lg font-semibold">{num(m.game.rangeKm)} km</div>
            </div>
            <div className="card px-2 py-2">
              <div className="label">{m.facts.power.kind === "shp" ? "Potência" : "Empuxo"}</div>
              <div className="num truncate text-lg font-semibold">{m.facts.power.perEngine.split(" (")[0]}</div>
            </div>
          </div>
          {!lock.ok ? (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
              <Lock size={15} /> {lock.reasons[0]} Você está no nível {s.level}.
            </div>
          ) : (
            <div className="mb-4 grid grid-cols-2 gap-2">
              <button className="btn-primary" disabled={!m.game.priceNew} onClick={() => setBuy({ modelId: id, mode: "buy" })}>
                <ShoppingCart size={15} /> Comprar novo
              </button>
              <button className="btn-ghost" disabled={!m.game.priceNew} onClick={() => setBuy({ modelId: id, mode: "lease" })}>
                Leasing novo
              </button>
            </div>
          )}
          {used.length > 0 && (
            <Section title={`Usados à venda (${used.length})`}>
              <div className="space-y-1.5">
                {used.map((o) => (
                  <div key={o.id} className="card flex items-center gap-2 px-3 py-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">
                        {o.buildYear} · condição {o.condition}%
                      </div>
                      <div className="text-[11px] text-ink-400">
                        {num(o.hours)} h · {o.seller}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="num font-semibold">{money(o.price)}</div>
                      <div className="text-[11px] text-ink-400">ou {money(o.lease)}/mês</div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button className="btn-primary !px-2 !py-1 text-xs" disabled={!lock.ok} onClick={() => setBuy({ modelId: id, offerId: o.id, mode: "buy" })}>
                        Comprar
                      </button>
                      <button className="btn-ghost !px-2 !py-1 text-xs" disabled={!lock.ok} onClick={() => setBuy({ modelId: id, offerId: o.id, mode: "lease" })}>
                        Leasing
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-ink-500">Preços de usados são do jogo (idade e condição). O mercado muda toda semana.</p>
            </Section>
          )}
          <ModelSheet m={m} />
          <p className="text-[11px] leading-snug text-ink-500">
            {m.photo ? (
              <>
                Foto: {m.photo.author}, {m.photo.license}, via Wikimedia Commons. Modelo conferido por: {m.photo.verifiedBy}.
              </>
            ) : (
              <>Sem foto verificada deste modelo: {m.noPhotoReason ?? "mostramos uma ilustração substituta."}</>
            )}
          </p>
          <button className="btn-ghost mt-4 w-full" onClick={() => ui.go("shop")}>
            Abrir loja de aeronaves
          </button>
        </div>
      </div>
      {buy && <PurchaseDialog req={buy} onClose={() => setBuy(null)} />}
    </div>
  );
}
