import { FolderOpen, MapPin, Plane, Rocket } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { AIRPORT_BY_IATA, SIZE_LABEL, countryName, suggestedBases, type Airport } from "../data/airports";
import { makeRegistration } from "../data/registration";
import type { Identity } from "../engine/types";
import { AirportPicker } from "../ui/AirportPicker";
import { LOGOS, Logo, Silhouette } from "../ui/Brand";
import { compact } from "../ui/format";
import { flag } from "../ui/helpers";
import { cx } from "../ui/kit";

const PALETTE = ["#22d3ee", "#0ea5e9", "#2563eb", "#7c3aed", "#db2777", "#e11d48", "#ea580c", "#f59e0b", "#16a34a", "#0f766e", "#f8fafc", "#1e293b"];

function initials(name: string): string {
  const words = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-Z0-9]+$/.test(w));
  const ini = words.map((w) => w[0]).join("").toUpperCase();
  return (ini.length >= 2 ? ini : name.replace(/[^A-Za-z]/g, "").toUpperCase()).slice(0, 3) || "AV";
}

export function NewGame({ onStart, onImport }: { onStart: (id: Identity) => void; onImport: (text: string) => string | null }) {
  const [name, setName] = useState("Aerovia Linhas Aéreas");
  const [code, setCode] = useState("AVL");
  const [codeTouched, setCodeTouched] = useState(false);
  const [c1, setC1] = useState("#22d3ee");
  const [c2, setC2] = useState("#f8fafc");
  const [logo, setLogo] = useState(0);
  const [base, setBase] = useState<Airport>(AIRPORT_BY_IATA.GRU ?? suggestedBases()[0]);
  const [err, setErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const bases = useMemo(() => suggestedBases(), []);
  const reg = makeRegistration(base.country, 1, code);
  const valid = name.trim().length >= 3 && /^[A-Z0-9]{2,3}$/.test(code);

  const start = () => {
    if (!valid) {
      setErr("Dê um nome com pelo menos 3 letras e uma sigla de 2 ou 3 caracteres.");
      return;
    }
    onStart({ name: name.trim(), code, color1: c1, color2: c2, logo, base: base.iata, country: base.country });
  };

  return (
    <div className="flex h-full flex-col bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.14),transparent_55%),linear-gradient(180deg,#070b14,#05080f)]">
      <div className="scroll-y min-h-0 flex-1">
      <div className="mx-auto max-w-5xl px-4 pb-8 pt-6 sm:pt-12 lg:pb-16">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
            <Plane size={13} /> Simulador de companhia aérea
          </div>
          <h1 className="mt-4 font-display text-5xl font-bold tracking-tight sm:text-6xl">
            AERO<span className="text-cyan-400">VIA</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-ink-300">Comece com um ATR 72-600 e US$ 6 milhões. Abra rotas reais, compre aviões reais, enfrente concorrentes e transforme uma companhia regional numa gigante global.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="glass cq min-w-0 space-y-5 rounded-2xl p-5">
            <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
              <label className="block">
                <span className="label">Nome da companhia</span>
                <input
                  className="input mt-1"
                  value={name}
                  maxLength={40}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!codeTouched) setCode(initials(e.target.value));
                  }}
                />
              </label>
              <label className="block">
                <span className="label">Sigla</span>
                <input
                  className="input mt-1 font-mono uppercase"
                  value={code}
                  maxLength={3}
                  onChange={(e) => {
                    setCodeTouched(true);
                    setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                  }}
                />
              </label>
            </div>

            <div>
              <span className="label">Cores</span>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[
                  ["Principal", c1, setC1],
                  ["Secundária", c2, setC2],
                ].map(([label, val, set]) => (
                  <div key={label as string}>
                    <div className="mb-1 text-xs text-ink-400">{label as string}</div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {PALETTE.map((c) => (
                        <button
                          key={c}
                          className={cx("h-7 w-7 rounded-lg border-2 transition", val === c ? "scale-110 border-white" : "border-transparent hover:border-white/40")}
                          style={{ background: c }}
                          onClick={() => (set as (v: string) => void)(c)}
                          aria-label={`Cor ${c}`}
                        />
                      ))}
                      <input type="color" className="h-7 w-9 cursor-pointer rounded-lg border border-line bg-transparent" value={val as string} onChange={(e) => (set as (v: string) => void)(e.target.value)} aria-label={`Cor ${label} personalizada`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="label">Emblema</span>
              <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {LOGOS.map((l, i) => (
                  <button key={l.name} onClick={() => setLogo(i)} className={cx("rounded-xl border-2 p-0.5 transition", logo === i ? "border-cyan-400" : "border-transparent hover:border-white/30")} title={l.name} aria-label={`Emblema ${l.name}`}>
                    <Logo logo={i} c1={c1} c2={c2} size={44} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label">Base principal (seu primeiro hub)</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {bases.map((b) => (
                  <button key={b.iata} onClick={() => setBase(b)} className={cx("chip !py-1", base.iata === b.iata && "!border-cyan-400 !bg-cyan-400/15 !text-cyan-100")}>
                    {flag(b.country)} {b.iata}
                  </button>
                ))}
              </div>
              <div className="mt-2">
                <AirportPicker placeholder="Ou busque qualquer aeroporto com mais de 1 milhão de passageiros/ano" filter={(a) => a.size >= 1} onPick={setBase} />
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-line bg-night-850 px-3 py-2 text-sm">
                <MapPin size={15} className="text-amber-300" />
                <span className="min-w-0 flex-1 truncate">
                  {flag(base.country)} <b>{base.city}</b> ({base.iata}) · {base.name}
                </span>
                <span className="text-xs text-ink-400">
                  {SIZE_LABEL[base.size]} · {compact(base.pax)} pax/ano
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-ink-500">Você começa com voos domésticos em {countryName(base.country)}; o continente libera no nível 3 e o mundo no nível 6. Bases grandes têm mais demanda e mais concorrência.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass overflow-hidden rounded-2xl">
              <div className="label px-5 pt-4">Pintura da frota</div>
              <div className="relative px-4 pb-2 pt-2">
                <Silhouette family="narrowbody" c1={c2} c2={c1} className="w-full" title={name} />
              </div>
              <div className="flex items-center gap-3 border-t border-line px-5 py-3">
                <Logo logo={logo} c1={c1} c2={c2} size={48} />
                <div className="min-w-0">
                  <div className="truncate font-display text-lg font-semibold">{name || "Sua companhia"}</div>
                  <div className="text-xs text-ink-400">
                    Sigla {code || "—"} · voos {code}101/{code}102 · matrícula {reg}
                  </div>
                </div>
              </div>
            </div>
            <div className="glass rounded-2xl p-5 text-sm text-ink-300">
              <div className="label mb-2">Você começa com</div>
              <ul className="space-y-1.5">
                <li>• 1 ATR 72-600 (2018, próprio) na base</li>
                <li>• US$ 6 milhões em caixa</li>
                <li>• Estação e hub em {base.city}</li>
                <li>• Companhias rivais espalhadas pelo mundo</li>
              </ul>
            </div>
            {err && <p className="hidden text-sm text-bad lg:block">{err}</p>}
            <button className="btn-primary hidden w-full !py-3 text-base lg:inline-flex" onClick={start} disabled={!valid}>
              <Rocket size={18} /> Fundar a companhia
            </button>
            <button className="btn-ghost w-full" onClick={() => file.current?.click()}>
              <FolderOpen size={16} /> Carregar jogo salvo (.json)
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const msg = onImport(await f.text());
                if (msg) setErr(msg);
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </div>
      </div>
      {/* celular e tablet: o botão de começar fica sempre visível embaixo */}
      <div className="glass safe-bottom safe-x shrink-0 rounded-none border-x-0 border-b-0 px-4 pt-3 lg:hidden">
        {err && <p className="mb-2 text-sm text-bad">{err}</p>}
        <button className="btn-primary mb-3 w-full !py-3 text-base" onClick={start} disabled={!valid}>
          <Rocket size={18} /> Fundar a companhia
        </button>
      </div>
    </div>
  );
}
