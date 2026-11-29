// Versão para impressão / PDF: todos os capítulos em sequência, mantendo a identidade visual.
import { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { CHAPTERS } from "../content/chapters";
import { go } from "../lib/store";
import { StaticCtx } from "./Blocks";
import { ChapterBody } from "./Reader";
import { Icon } from "./icons";
import { photo as basePhoto, PrintCtx } from "../lib/photos";
const photo = (k: string) => basePhoto(k, true);

export function PrintView() {
  useEffect(() => { document.documentElement.classList.remove("reading"); window.scrollTo(0, 0); }, []);
  return (
    <PrintCtx.Provider value={true}>
    <StaticCtx.Provider value={true}>
      <div className="bg-ink-950">
        <div className="no-print sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-ink-900/90 px-4 py-3 backdrop-blur">
          <button onClick={() => history.length > 1 ? history.back() : go("")} className="inline-flex items-center gap-2 text-sm font-semibold text-mist-200 hover:text-lime-400"><ArrowLeft size={16} />Voltar</button>
          <span className="hidden text-sm text-mist-400 sm:block">Na janela de impressão, escolha <b className="text-white">Salvar como PDF</b> e ative <b className="text-white">Gráficos de fundo</b>.</span>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-4 py-2 text-sm font-bold text-ink-950"><Printer size={16} />Imprimir / PDF</button>
        </div>

        {/* capa */}
        <section className="print-page glow-bg relative flex min-h-[297mm] flex-col justify-between overflow-hidden p-[18mm]">
          <div className="absolute inset-[8mm] rounded-[10mm] border border-white/10" />
          <div className="relative font-mono text-xs tracking-[.3em] text-lime-400">EDIÇÃO 2026 · MANUAL DE NEGÓCIOS PARA JOVENS</div>
          <div className="relative">
            <div className="font-display text-[34mm] font-extrabold leading-[.88] tracking-tight text-white">A GERAÇÃO</div>
            <svg viewBox="0 0 520 124" className="mt-[3mm] block h-auto w-[148mm] overflow-visible" role="img" aria-label="do dinheiro">
              <defs><linearGradient id="capa-grad" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#c6f135" /><stop offset=".55" stopColor="#34d399" /><stop offset="1" stopColor="#10b981" /></linearGradient></defs>
              <text x="0" y="100" fill="url(#capa-grad)" style={{ fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontSize: 112 }}>do dinheiro</text>
            </svg>
            <p className="mt-8 max-w-[140mm] text-[5.2mm] leading-relaxed text-mist-200"><b className="text-white">10 maneiras inteligentes de ganhar dinheiro sendo adolescente em 2026</b> — planos de negócio simplificados, ferramentas reais, preços, roteiros de abordagem e um plano de 30 dias.</p>
          </div>
          <div className="relative grid grid-cols-3 gap-[4mm]">
            {["capa", "videos-curtos", "habilidade-em-negocio"].map((k) => (
              <div key={k} className="relative h-[46mm] overflow-hidden rounded-[5mm] border border-white/10">
                <img src={photo(k)} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
              </div>
            ))}
          </div>
          <div className="relative flex items-end justify-between text-sm text-mist-400"><span>E-book interativo</span><span className="font-mono">geração do dinheiro</span></div>
        </section>

        {/* sumário */}
        <section className="print-page min-h-[297mm] p-[18mm]">
          <div className="font-mono text-xs tracking-[.3em] text-lime-400">SUMÁRIO</div>
          <div className="mt-6 space-y-[1.6mm]">
            {CHAPTERS.map((c) => (
              <div key={c.slug} className="flex items-center gap-4 border-b border-white/[.07] pb-[1.6mm]">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-emerald-400"><Icon name={c.icon} size={15} /></span>
                <span className="w-24 font-mono text-xs tracking-[.15em] text-lime-400">{c.label.toUpperCase()}</span>
                <span className="flex-1 font-display font-bold text-white">{c.title}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs text-mist-500">Fotos: Unsplash (unsplash.com), usadas sob a Licença Unsplash. Valores em R$ e exemplos de pessoas são ilustrativos.</p>
        </section>

        {CHAPTERS.map((c) => (
          <section key={c.slug} className="print-page px-[16mm] pb-[14mm] pt-[16mm]">
            <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10 text-lime-400"><Icon name={c.icon} size={19} /></span><span className="font-mono text-xs tracking-[.22em] text-lime-400">{c.label.toUpperCase()}</span></div>
            <h1 className="mt-5 font-display text-[11mm] font-extrabold leading-[1.05] tracking-tight text-white">{c.title}</h1>
            <p className="mt-3 font-serif text-[6mm] italic leading-snug text-mist-300">{c.subtitle}</p>
            <div className="print-keep-grad mt-6 h-[3px] w-24 rounded bg-gradient-to-r from-emerald-500 to-lime-400" />
            <div className="relative mb-[7mm] mt-7 h-[78mm] overflow-hidden rounded-[6mm] border border-white/10">
              <img src={photo(c.slug)} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
            </div>
            <div className="max-w-none [&_.pt-16]:pt-10">
              <ChapterBody c={c} />
            </div>
          </section>
        ))}
      </div>
    </StaticCtx.Provider>
    </PrintCtx.Provider>
  );
}
