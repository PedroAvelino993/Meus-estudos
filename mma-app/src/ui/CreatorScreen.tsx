// Criação do lutador: identidade, aparência e uniforme com prévia ao vivo.
import { useMemo, useState } from "react";
import { ArrowLeft, Dices, Shirt } from "lucide-react";
import {
  BEARDS,
  BODY_TYPES,
  bodyScaleForDivision,
  BROWS,
  DEFAULT_APPEARANCE,
  EYES,
  FACE_SHAPES,
  GLOVE_COLORS,
  GLOVE_NAMES,
  HAIR_COLOR_NAMES,
  HAIR_COLORS,
  HAIRS,
  KIT_COLORS,
  MUSTACHES,
  NOSES,
  SHORT_PATTERNS,
  SKIN_TONES,
  TATTOOS,
  type Appearance,
} from "../art/appearance";
import { COUNTRIES } from "../art/flags";
import type { PoseName } from "../art/poses";
import type { Style } from "../fight/engine";
import type { NewPlayerInput } from "../game/career";
import { DIVISIONS, STYLES } from "../game/data";
import { genAppearance } from "../game/gen";
import FighterCanvas from "./FighterCanvas";
import { cycle, Flag, Stepper, Swatches } from "./kit";

const TABS = ["Identidade", "Aparência", "Uniforme"] as const;
const PREVIEW: PoseName[] = ["guarda", "empe", "direto", "chuteAlto", "comemora", "bracosAbertos"];

export default function CreatorScreen({ onBack, onCreate, initial, kitOnly = false }: { onBack: () => void; onCreate: (inp: NewPlayerInput) => void; initial?: NewPlayerInput; kitOnly?: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>(kitOnly ? "Uniforme" : "Identidade");
  const [first, setFirst] = useState(initial?.first ?? "");
  const [last, setLast] = useState(initial?.last ?? "");
  const [nick, setNick] = useState(initial?.nick ?? "");
  const [country, setCountry] = useState(initial?.country ?? "BR");
  const [age, setAge] = useState(initial?.age ?? 21);
  const [div, setDiv] = useState(initial?.div ?? 3);
  const [style, setStyle] = useState<Style>(initial?.style ?? "completo");
  const [app, setApp] = useState<Appearance>(initial?.app ?? { ...DEFAULT_APPEARANCE, ...bodyScaleForDivision(3) });
  const [pose, setPose] = useState(0);
  const [shirt, setShirt] = useState(false);
  const [touched, setTouched] = useState(false);

  const set = (p: Partial<Appearance>) => setApp((a) => ({ ...a, ...p }));
  const view = useMemo(() => ({ ...app, ...bodyScaleForDivision(div) }), [app, div]);
  const ok = first.trim().length >= 2 && last.trim().length >= 2;
  const ci = Math.max(0, COUNTRIES.findIndex((c) => c.code === country));
  const si = Math.max(0, STYLES.findIndex((s) => s.id === style));
  const tattoo = (id: string) => set({ tattoos: app.tattoos.includes(id) ? app.tattoos.filter((t) => t !== id) : [...app.tattoos, id] });

  function randomize() {
    const g = genAppearance(Math.floor(Math.random() * 1e9), country, div, style);
    setApp({ ...g, flag: country, logos: app.logos });
  }
  function submit() {
    setTouched(true);
    if (!ok) {
      setTab("Identidade");
      return;
    }
    onCreate({ first: first.trim(), last: last.trim(), nick: nick.trim(), country, age, div, style, app: { ...view } });
  }

  return (
    <div className="flex h-full w-full flex-col bg-coal-900 lg:flex-row short:flex-row">
      {/* prévia */}
      <div className="relative h-[40dvh] shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_50%_80%,#2a1014_0%,#0c0e14_60%)] lg:h-full lg:w-[44%] short:h-full short:w-[38%]">
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[radial-gradient(ellipse_at_50%_100%,rgba(230,41,41,.18),transparent_70%)]" />
        <button className="absolute inset-0" onClick={() => setPose((p) => (p + 1) % PREVIEW.length)} aria-label="Trocar pose da prévia">
          <FighterCanvas app={view} pose={PREVIEW[pose]} animate shirt={shirt} />
        </button>
        <div className="absolute left-3 top-3 flex gap-2 safe-pt">
          <button className="btn-dark h-11 w-11 rounded-full" onClick={onBack} aria-label="Voltar">
            <ArrowLeft size={22} />
          </button>
        </div>
        <div className="absolute right-3 top-3 flex gap-2 safe-pt">
          <button className={`btn-dark h-11 rounded-full px-3 font-cond text-sm ${shirt ? "!bg-white/20" : ""}`} onClick={() => setShirt((s) => !s)}>
            <Shirt size={18} /> Entrada
          </button>
          {!kitOnly && (
            <button className="btn-dark h-11 rounded-full px-3 font-cond text-sm" onClick={randomize}>
              <Dices size={18} /> Aleatório
            </button>
          )}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
          <div className="font-display text-[34px] leading-none drop-shadow-lg">{first || last ? `${first} ${last}` : "Seu lutador"}</div>
          {nick && <div className="font-cond text-sm font-semibold uppercase tracking-[0.25em] text-gold-400">"{nick}"</div>}
          <div className="text-[11px] text-ink-400">Toque no lutador para ver outras poses</div>
        </div>
      </div>

      {/* controles */}
      <div className="flex min-h-0 flex-1 flex-col">
        {!kitOnly && (
          <div className="flex gap-1.5 p-3 pb-2 short:p-2">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`btn h-12 flex-1 text-[19px] ${tab === t ? "bg-white text-coal-950" : "bg-white/[0.05] text-ink-300"}`}>
                {t}
              </button>
            ))}
          </div>
        )}
        <div className="scroll-y min-h-0 flex-1 space-y-2.5 px-3 pb-4">
          {tab === "Identidade" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Nome" value={first} onChange={setFirst} bad={touched && first.trim().length < 2} placeholder="Ex.: Lucas" />
                <Field label="Sobrenome" value={last} onChange={setLast} bad={touched && last.trim().length < 2} placeholder="Ex.: Ferreira" />
              </div>
              <Field label="Apelido (opcional)" value={nick} onChange={setNick} placeholder='Ex.: "Trovão"' />
              <Stepper
                label="Nacionalidade"
                value={
                  <span className="inline-flex items-center gap-2">
                    <Flag code={country} /> {COUNTRIES[ci].name}
                  </span>
                }
                onPrev={() => {
                  const c = COUNTRIES[cycle(ci, -1, COUNTRIES.length)].code;
                  setCountry(c);
                  set({ flag: c });
                }}
                onNext={() => {
                  const c = COUNTRIES[cycle(ci, 1, COUNTRIES.length)].code;
                  setCountry(c);
                  set({ flag: c });
                }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <Stepper label="Idade" value={`${age} anos`} onPrev={() => setAge((a) => Math.max(18, a - 1))} onNext={() => setAge((a) => Math.min(32, a + 1))} sub={age <= 21 ? "Muito potencial" : age >= 28 ? "Mais pronto, menos teto" : "Equilibrado"} />
                <Stepper label="Categoria" value={DIVISIONS[div].short} onPrev={() => setDiv((d) => cycle(d, -1, DIVISIONS.length))} onNext={() => setDiv((d) => cycle(d, 1, DIVISIONS.length))} sub={`até ${DIVISIONS[div].kg} kg`} />
              </div>
              <Stepper label="Estilo de luta" value={STYLES[si].name} sub={STYLES[si].desc} onPrev={() => setStyle(STYLES[cycle(si, -1, STYLES.length)].id)} onNext={() => setStyle(STYLES[cycle(si, 1, STYLES.length)].id)} />
            </>
          )}
          {tab === "Aparência" && (
            <>
              <div>
                <div className="label mb-1.5">Tom de pele</div>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TONES.map((s, i) => (
                    <button key={s.name} onClick={() => set({ skin: i })} className={`h-10 w-10 rounded-full border-2 ${app.skin === i ? "border-white ring-2 ring-white/30" : "border-white/10"}`} style={{ background: `linear-gradient(135deg, ${s.light}, ${s.base} 55%, ${s.shadow})` }} aria-label={s.name} />
                  ))}
                </div>
              </div>
              <Stepper label="Corpo" value={BODY_TYPES.find((b) => b.id === app.body)?.name} onPrev={() => set({ body: BODY_TYPES[cycle(BODY_TYPES.findIndex((b) => b.id === app.body), -1, BODY_TYPES.length)].id })} onNext={() => set({ body: BODY_TYPES[cycle(BODY_TYPES.findIndex((b) => b.id === app.body), 1, BODY_TYPES.length)].id })} />
              <div className="grid grid-cols-2 gap-2.5">
                <Stepper label="Rosto" value={FACE_SHAPES[app.face]} onPrev={() => set({ face: cycle(app.face, -1, FACE_SHAPES.length) })} onNext={() => set({ face: cycle(app.face, 1, FACE_SHAPES.length) })} />
                <Stepper label="Nariz" value={NOSES[app.nose]} onPrev={() => set({ nose: cycle(app.nose, -1, NOSES.length) })} onNext={() => set({ nose: cycle(app.nose, 1, NOSES.length) })} />
                <Stepper label="Olhos" value={EYES[app.eyes]} onPrev={() => set({ eyes: cycle(app.eyes, -1, EYES.length) })} onNext={() => set({ eyes: cycle(app.eyes, 1, EYES.length) })} />
                <Stepper label="Sobrancelhas" value={BROWS[app.brows]} onPrev={() => set({ brows: cycle(app.brows, -1, BROWS.length) })} onNext={() => set({ brows: cycle(app.brows, 1, BROWS.length) })} />
              </div>
              <Stepper label="Cabelo" value={HAIRS[app.hair]} onPrev={() => set({ hair: cycle(app.hair, -1, HAIRS.length) })} onNext={() => set({ hair: cycle(app.hair, 1, HAIRS.length) })} />
              <Swatches label={`Cor do cabelo · ${HAIR_COLOR_NAMES[app.hairColor]}`} colors={HAIR_COLORS} value={HAIR_COLORS[app.hairColor]} onPick={(c) => set({ hairColor: HAIR_COLORS.indexOf(c) })} />
              <div className="grid grid-cols-2 gap-2.5">
                <Stepper label="Barba" value={BEARDS[app.beard]} onPrev={() => set({ beard: cycle(app.beard, -1, BEARDS.length) })} onNext={() => set({ beard: cycle(app.beard, 1, BEARDS.length) })} />
                <Stepper label="Bigode" value={MUSTACHES[app.mustache]} onPrev={() => set({ mustache: cycle(app.mustache, -1, MUSTACHES.length) })} onNext={() => set({ mustache: cycle(app.mustache, 1, MUSTACHES.length) })} />
              </div>
              <Swatches label="Cor da barba" colors={HAIR_COLORS} value={HAIR_COLORS[app.beardColor]} onPick={(c) => set({ beardColor: HAIR_COLORS.indexOf(c) })} />
              <div>
                <div className="label mb-1.5">Tatuagens e marcas</div>
                <div className="flex flex-wrap gap-2">
                  {TATTOOS.map((t) => (
                    <button key={t.id} onClick={() => tattoo(t.id)} className={`btn h-10 rounded-xl px-3 font-cond text-[15px] ${app.tattoos.includes(t.id) ? "bg-white text-coal-950" : "bg-white/[0.06] text-ink-200"}`}>
                      {t.name}
                    </button>
                  ))}
                  <button onClick={() => set({ cauliflower: !app.cauliflower })} className={`btn h-10 rounded-xl px-3 font-cond text-[15px] ${app.cauliflower ? "bg-white text-coal-950" : "bg-white/[0.06] text-ink-200"}`}>
                    Orelha de couve-flor
                  </button>
                </div>
              </div>
            </>
          )}
          {tab === "Uniforme" && (
            <>
              <Swatches label="Cor do short" colors={KIT_COLORS} value={app.shortBase} onPick={(c) => set({ shortBase: c })} />
              <Swatches label="Cor dos detalhes" colors={KIT_COLORS} value={app.shortAccent} onPick={(c) => set({ shortAccent: c })} />
              <Stepper label="Estampa" value={SHORT_PATTERNS[app.shortPattern]} onPrev={() => set({ shortPattern: cycle(app.shortPattern, -1, SHORT_PATTERNS.length) })} onNext={() => set({ shortPattern: cycle(app.shortPattern, 1, SHORT_PATTERNS.length) })} />
              {app.shortPattern === 2 && (
                <Stepper
                  label="Bandeira no short"
                  value={
                    <span className="inline-flex items-center gap-2">
                      <Flag code={app.flag} /> {COUNTRIES.find((c) => c.code === app.flag)?.name}
                    </span>
                  }
                  onPrev={() => set({ flag: COUNTRIES[cycle(Math.max(0, COUNTRIES.findIndex((c) => c.code === app.flag)), -1, COUNTRIES.length)].code })}
                  onNext={() => set({ flag: COUNTRIES[cycle(Math.max(0, COUNTRIES.findIndex((c) => c.code === app.flag)), 1, COUNTRIES.length)].code })}
                />
              )}
              <Swatches label={`Luvas · ${GLOVE_NAMES[Math.max(0, GLOVE_COLORS.indexOf(app.gloves))]}`} colors={GLOVE_COLORS} value={app.gloves} onPick={(c) => set({ gloves: c })} />
              <Stepper label="Roupa de entrada" value={app.walkout.kind === "moletom" ? "Moletom com capuz" : "Camiseta"} onPrev={() => { set({ walkout: { ...app.walkout, kind: app.walkout.kind === "moletom" ? "camiseta" : "moletom" } }); setShirt(true); }} onNext={() => { set({ walkout: { ...app.walkout, kind: app.walkout.kind === "moletom" ? "camiseta" : "moletom" } }); setShirt(true); }} />
              <Swatches label="Cor da roupa de entrada" colors={KIT_COLORS} value={app.walkout.color} onPick={(c) => { set({ walkout: { ...app.walkout, color: c } }); setShirt(true); }} />
              {!kitOnly && <p className="px-1 text-xs text-ink-400">Os logotipos dos patrocinadores aparecem no short quando você assinar contratos.</p>}
            </>
          )}
        </div>
        <div className="border-t border-white/[0.06] p-3 safe-pb short:p-2">
          <button className="btn-red h-16 w-full text-[28px] short:h-12 short:text-[22px]" onClick={submit}>
            {kitOnly ? "Salvar uniforme" : "Começar carreira"}
          </button>
          {touched && !ok && <div className="mt-1.5 text-center text-sm text-blood-400">Preencha nome e sobrenome.</div>}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, bad }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; bad?: boolean }) {
  return (
    <label className="block">
      <div className="label mb-1">{label}</div>
      <input
        value={value}
        maxLength={18}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`h-12 w-full select-text rounded-xl border bg-white/[0.05] px-3 font-cond text-[18px] font-semibold outline-none placeholder:text-ink-500 focus:border-white/40 ${bad ? "border-blood-500" : "border-white/10"}`}
      />
    </label>
  );
}
