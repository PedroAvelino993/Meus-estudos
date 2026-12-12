import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { AircraftPhoto } from "../ui/AircraftPhoto";
import { money, num } from "../ui/format";
import { failMsg } from "../ui/helpers";
import { KV, Modal } from "../ui/kit";

export interface PurchaseReq {
  modelId: string;
  offerId?: string;
  mode: "buy" | "lease";
}

/** Confirmação de compra/leasing (aeronave nova ou usada). */
export function PurchaseDialog({ req, onClose }: { req: PurchaseReq; onClose: () => void }) {
  const { e, s } = useGame();
  const ui = useUi();
  const m = AIRCRAFT_BY_ID[req.modelId];
  const offer = req.offerId ? s.used.find((o) => o.id === req.offerId) : null;
  const year = e.year();
  const price = offer ? offer.price : m.game.priceNew ?? 0;
  const lease = offer ? offer.lease : m.game.leaseNew;
  const upfront = req.mode === "buy" ? price : lease * 2;
  const after = s.cash - upfront;
  const lock = e.canBuyModel(m.id);

  const confirm = () => {
    const r = offer ? e.buyUsed(offer.id, req.mode) : e.buyNew(m.id, req.mode);
    if (!r.ok) {
      ui.toast("Não foi possível", failMsg(r), "err");
      return;
    }
    onClose();
    ui.select({ type: "aircraft", id: r.id! });
  };

  return (
    <Modal
      title={`${req.mode === "buy" ? "Comprar" : "Leasing de"} ${m.name}${offer ? " usado" : " novo"}`}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className={after < 0 ? "text-sm text-bad" : "text-sm text-ink-400"}>Caixa depois: {money(after)}</span>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn-primary" disabled={after < 0 || !lock.ok} onClick={confirm}>
              Confirmar
            </button>
          </div>
        </div>
      }
    >
      <AircraftPhoto model={m} className="-mx-5 -mt-4 mb-4 aspect-[16/8] max-h-[30vh]" c1={s.id.color2} c2={s.id.color1} />
      <div className="card px-3.5 py-1">
        {offer && <KV k="Fabricação" v={`${offer.buildYear} (${year - offer.buildYear} anos)`} hint={`${num(offer.hours)} horas de voo · condição ${offer.condition}%`} />}
        {offer && <KV k="Vendedor" v={offer.seller} />}
        {req.mode === "buy" ? (
          <KV k="Preço à vista" v={money(price)} hint={offer ? "preço de usado no jogo (idade e condição)" : "estimativa de mercado usada no jogo — não é preço oficial"} />
        ) : (
          <>
            <KV k="Aluguel mensal" v={money(lease)} hint="estimativa do jogo, cobrada todo dia (1/30 por dia)" />
            <KV k="Depósito (2 meses)" v={money(lease * 2)} hint="pago agora" />
            <KV k="Devolução antecipada" v={`multa de ${money(lease * 2)}`} />
          </>
        )}
        <KV k="Assentos · alcance" v={`${m.game.seats} · ${num(m.game.rangeKm)} km`} />
        <KV k="Entrega" v="Imediata, na sua base" />
      </div>
      {!lock.ok && <p className="mt-3 text-sm text-amber-300">{lock.reasons[0]}</p>}
      {after < 0 && <p className="mt-3 text-sm text-bad">Caixa insuficiente. Considere o leasing ou um empréstimo em Finanças.</p>}
    </Modal>
  );
}
