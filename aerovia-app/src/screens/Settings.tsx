import { Download, ExternalLink, RotateCcw, Save, Skull, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { AIRCRAFT } from "../data/aircraft";
import { saveLocal, serialize } from "../engine/save";
import { useGame } from "../hooks/game";
import { useApp, useUi } from "../hooks/ui";
import { compact, dateStr, money, num } from "../ui/format";
import { Confirm, Modal, Section, Segmented } from "../ui/kit";

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const { e, s } = useGame();
  const app = useApp();
  const ui = useUi();
  const [confirmNew, setConfirmNew] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const set = s.settings;

  const exportSave = () => {
    const blob = new Blob([serialize(s)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aerovia-${s.id.code.toLowerCase()}-${dateStr(s.time).replace(/ /g, "-")}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <Modal title="Configurações" onClose={onClose} wide>
      <div className="grid gap-x-6 lg:grid-cols-2">
        <div>
          <Section title="Moeda">
            <div className="flex flex-wrap items-center gap-3">
              <Segmented
                value={set.currency}
                onChange={(v) => e.setSettings({ currency: v })}
                options={[
                  { value: "USD", label: "US$ (dólar)" },
                  { value: "BRL", label: "R$ (real)" },
                ]}
              />
              <label className="flex items-center gap-2 text-sm text-ink-300">
                1 US$ =
                <input
                  type="number"
                  min={1}
                  max={20}
                  step={0.05}
                  className="input !w-24 !py-1"
                  value={set.brlRate}
                  onChange={(ev) => {
                    const v = Number(ev.target.value);
                    if (v >= 1 && v <= 20) e.setSettings({ brlRate: v });
                  }}
                  aria-label="Cotação do dólar em reais"
                />
                R$
              </label>
            </div>
            <p className="mt-1.5 text-xs text-ink-400">A simulação calcula tudo em dólar; o real é só conversão na tela, pela cotação que você definir. Notificações antigas ficam em US$.</p>
          </Section>
          <Section title="Notificações e mapa">
            <div className="space-y-1">
              {(
                [
                  ["notifyArrivals", "Avisar a chegada de cada voo", "Gera muitas notificações em frotas grandes."],
                  ["showCompetitors", "Mostrar concorrentes no mapa", "Rotas e aviões das rivais."],
                  ["showAllAirports", "Mostrar todos os aeroportos", "Desligado: só suas estações e hubs rivais."],
                  ["showLabels", "Mostrar códigos IATA no mapa", ""],
                ] as const
              ).map(([k, label, hint]) => (
                <label key={k} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-white/5">
                  <span className="text-sm">
                    {label}
                    {hint && <span className="block text-[11px] text-ink-400">{hint}</span>}
                  </span>
                  <input type="checkbox" className="h-5 w-5 accent-cyan-400" checked={set[k]} onChange={(ev) => e.setSettings({ [k]: ev.target.checked })} />
                </label>
              ))}
            </div>
          </Section>
          <Section title="Jogo salvo">
            <p className="mb-2 text-xs text-ink-400">O progresso é salvo sozinho no navegador a cada 12 segundos e ao fechar a página. Use o arquivo .json para levar o jogo para outro aparelho.</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                className="btn-ghost"
                onClick={() => {
                  setMsg(saveLocal(s) ? "Jogo salvo neste navegador." : "Não foi possível salvar (armazenamento cheio ou bloqueado).");
                }}
              >
                <Save size={15} /> Salvar agora
              </button>
              <button className="btn-ghost" onClick={exportSave}>
                <Download size={15} /> Exportar .json
              </button>
              <button className="btn-ghost" onClick={() => file.current?.click()}>
                <Upload size={15} /> Importar .json
              </button>
              <button className="btn-danger" onClick={() => setConfirmNew(true)}>
                <RotateCcw size={15} /> Novo jogo
              </button>
            </div>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (ev) => {
                const f = ev.target.files?.[0];
                if (!f) return;
                const err = app.load(await f.text());
                setMsg(err ?? "Jogo importado.");
                ev.target.value = "";
              }}
            />
            {msg && <p className="mt-2 text-sm text-cyan-200">{msg}</p>}
          </Section>
          <Section title="Atalhos">
            <ul className="space-y-1 text-xs text-ink-300">
              <li>
                <kbd className="chip">Espaço</kbd> pausar / continuar
              </li>
              <li>
                <kbd className="chip">1</kbd> <kbd className="chip">2</kbd> <kbd className="chip">3</kbd> <kbd className="chip">4</kbd> velocidades 1x, 2x, 5x, 10x
              </li>
              <li>
                <kbd className="chip">Esc</kbd> fechar painel de detalhes
              </li>
              <li>Mapa: arraste para mover, roda do mouse ou pinça para zoom, duplo clique aproxima.</li>
            </ul>
          </Section>
        </div>
        <div>
          <Section title="Sobre os dados">
            <div className="space-y-2 text-xs leading-relaxed text-ink-300">
              <p>
                <b className="text-ink-100">Aeroportos:</b> coordenadas, códigos IATA/ICAO, cidades e países do{" "}
                <a className="text-cyan-300 hover:underline" href="https://ourairports.com/data/" target="_blank" rel="noreferrer">
                  OurAirports
                </a>{" "}
                (domínio público). Passageiros por ano da infobox de cada aeroporto na Wikipédia; quando não havia número, o jogo usa uma estimativa, marcada com “≈”. Distâncias calculadas pelas coordenadas (grande círculo).
              </p>
              <p>
                <b className="text-ink-100">Mapa:</b> fronteiras do Natural Earth, via pacote world-atlas (domínio público).
              </p>
              <p>
                <b className="text-ink-100">Aeronaves:</b> dados técnicos da Wikipédia (que cita fabricantes e fichas de certificação), com a fonte em cada linha da ficha. Potência de turboélices em SHP e empuxo de jatos em kN. Preços, custos, demanda e concorrentes do jogo são estimativas de balanceamento, sempre marcadas como tal.
              </p>
              <p>
                <b className="text-ink-100">Concorrentes:</b> todas as companhias rivais são fictícias.
              </p>
            </div>
          </Section>
          <Section title="Créditos das fotos">
            <ul className="space-y-1.5 text-xs text-ink-300">
              {AIRCRAFT.map((m) => (
                <li key={m.id}>
                  <b className="text-ink-100">{m.name}:</b>{" "}
                  {m.photo ? (
                    <>
                      {m.photo.author} ·{" "}
                      <a className="text-cyan-300 hover:underline" href={m.photo.licenseUrl} target="_blank" rel="noreferrer">
                        {m.photo.license}
                      </a>{" "}
                      ·{" "}
                      <a className="inline-flex items-center gap-0.5 text-cyan-300 hover:underline" href={m.photo.page} target="_blank" rel="noreferrer">
                        arquivo <ExternalLink size={9} />
                      </a>
                    </>
                  ) : (
                    <span className="text-amber-300">sem foto verificada — ilustração substituta</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-ink-500">As fotos são carregadas da Wikimedia Commons. Sem internet, o jogo mostra uma ilustração marcada como substituta.</p>
          </Section>
        </div>
      </div>
      {confirmNew && (
        <Confirm
          title="Começar um novo jogo?"
          tone="danger"
          confirmLabel="Apagar e recomeçar"
          onClose={() => setConfirmNew(false)}
          onConfirm={() => {
            ui.setSettings(false);
            app.newGame();
          }}
        >
          O jogo atual ({s.id.name}, {dateStr(s.time)}) será apagado deste navegador. Se quiser guardá-lo, exporte o arquivo .json antes.
        </Confirm>
      )}
    </Modal>
  );
}

export function GameOver() {
  const { s } = useGame();
  const app = useApp();
  if (!s.flags.gameOver) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur">
      <div className="glass w-full max-w-md rounded-2xl p-6 text-center">
        <Skull size={36} className="mx-auto text-red-300" />
        <h2 className="mt-3 font-display text-3xl font-semibold">Falência</h2>
        <p className="mt-2 text-sm text-ink-300">
          A {s.id.name} ficou mais de 60 dias com o caixa muito negativo ({money(s.cash)}) e encerrou as operações em {dateStr(s.time)}.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
          <div className="card px-2 py-2">
            <div className="label">Passageiros</div>
            <div className="num text-lg">{compact(s.stats.pax)}</div>
          </div>
          <div className="card px-2 py-2">
            <div className="label">Voos</div>
            <div className="num text-lg">{num(s.stats.flights)}</div>
          </div>
          <div className="card px-2 py-2">
            <div className="label">Nível</div>
            <div className="num text-lg">{s.level}</div>
          </div>
        </div>
        <button className="btn-primary mt-5 w-full" onClick={app.newGame}>
          <RotateCcw size={16} /> Fundar outra companhia
        </button>
      </div>
    </div>
  );
}
