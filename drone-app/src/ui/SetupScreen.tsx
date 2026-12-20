import { useState } from "react";
import { ChevronDown, KeyRound, ShieldCheck, Smartphone, ExternalLink } from "lucide-react";
import { looksLikeGoogleKey } from "../lib/settings";

/** Passo a passo da chave (também usado nas configurações). */
export function KeyGuide() {
  return (
    <ol className="list-decimal space-y-2 pl-5 text-[13px] leading-snug text-ink-200">
      <li>
        Abra o <b>Google Cloud Console</b> (console.cloud.google.com), entre com sua conta Google e crie um projeto.
      </li>
      <li>
        Em <b>Faturamento</b>, vincule uma conta de faturamento ao projeto. O Google exige isso mesmo para o uso dentro
        da cota gratuita.
      </li>
      <li>
        Em <b>APIs e serviços › Biblioteca</b>, ative a <b>Map Tiles API</b> (mapa 3D) e a <b>Places API (New)</b>
        (busca de endereços).
      </li>
      <li>
        Em <b>APIs e serviços › Credenciais</b>, crie uma <b>chave de API</b>.
      </li>
      <li>
        Restrinja a chave (muito importante):
        <ul className="mt-1 list-disc space-y-1 pl-4 text-ink-300">
          <li>
            <b>Restrição de aplicativo:</b> “Sites (referenciadores HTTP)” → adicione{" "}
            <code className="rounded bg-black/40 px-1 text-[12px]">{location.origin}/*</code>
          </li>
          <li>
            <b>Restrição de API:</b> só “Map Tiles API” e “Places API (New)”.
          </li>
          <li>
            Opcional: em <b>Cotas</b>, limite as requisições por dia para nunca passar do que você quer gastar.
          </li>
        </ul>
      </li>
      <li>Copie a chave (começa com “AIza…”) e cole abaixo.</li>
    </ol>
  );
}

export function CostNotes() {
  return (
    <div className="space-y-2 text-[12.5px] leading-snug text-ink-300">
      <p>
        <b className="text-ink-100">Mapa 3D (Photorealistic 3D Tiles):</b> o Google cobra por sessão de carregamento
        do mapa (cada vez que o simulador abre o mapa 3D). Há uma cota mensal gratuita; acima dela, a cobrança é por mil
        sessões, conforme a tabela de preços do Google Maps Platform.
      </p>
      <p>
        <b className="text-ink-100">Busca (Places API New):</b> autocompletar + detalhes do lugar contam como uma sessão
        de busca. Também tem cota mensal gratuita.
      </p>
      <p>
        O Google não tem “teto” automático de gastos: configure <b>cotas diárias</b> e <b>alertas de orçamento</b> no
        Cloud Console. Os valores mudam com o tempo — confira a página oficial de preços antes de usar muito.
      </p>
      <p>
        <b className="text-ink-100">Gratuito, sem chave:</b> altitude do terreno (Open-Meteo) e busca reserva
        (OpenStreetMap/Nominatim).
      </p>
    </div>
  );
}

export function KeyForm({ initial, onSave, onRemove }: { initial: string; onSave: (k: string) => void; onRemove?: () => void }) {
  const [k, setK] = useState(initial);
  const valid = looksLikeGoogleKey(k);
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (k.trim()) onSave(k.trim());
      }}
    >
      <label className="label block" htmlFor="gkey">
        Chave de API do Google Maps Platform
      </label>
      <input
        id="gkey"
        className="field num"
        value={k}
        onChange={(e) => setK(e.target.value)}
        placeholder="AIza..."
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode="text"
      />
      {k && !valid && <p className="text-[12px] text-warn">Formato incomum: chaves do Google começam com “AIza” e têm 39 caracteres.</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary flex-1" disabled={!k.trim()}>
          <KeyRound size={16} /> Salvar e abrir o mapa
        </button>
        {onRemove && initial && (
          <button type="button" className="btn-ghost" onClick={onRemove}>
            Remover
          </button>
        )}
      </div>
      <p className="flex items-start gap-1.5 text-[11.5px] leading-snug text-ink-400">
        <ShieldCheck size={14} className="mt-px shrink-0 text-good" />
        A chave fica salva só neste navegador. Ela não é enviada para nenhum servidor além do Google, nem fica no código
        do site.
      </p>
    </form>
  );
}

function Fold({ title, children, open: initial = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="rounded-2xl bg-white/5">
      <button type="button" className="flex w-full items-center justify-between px-4 py-3 text-left text-[14px] font-semibold" onClick={() => setOpen((o) => !o)}>
        {title}
        <ChevronDown size={16} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

/** Tela inicial sem chave: explica, configura a chave e oferece o teste de sensores. */
export function SetupScreen({ onSaveKey, onTestSensors }: { onSaveKey: (k: string) => void; onTestSensors: () => void }) {
  return (
    <div className="absolute inset-0 z-40 flex justify-center bg-[radial-gradient(ellipse_at_top,rgba(45,212,191,0.12),transparent_60%),linear-gradient(#0a0e16,#05080f)] safe-pt safe-pl safe-pr">
      <div className="scroll-y w-full max-w-[560px] px-4 pb-10">
        <div className="pt-4">
          <p className="label">Simulador de drone</p>
          <h1 className="mt-1 text-[28px] font-semibold leading-tight">World Drone Simulator</h1>
          <p className="mt-2 text-[14px] leading-snug text-ink-300">
            Pilote um drone virtual sobre cidades reais em 3D. No celular, você controla inclinando e girando o próprio
            aparelho — sem precisar ficar apertando botões.
          </p>
        </div>

        <div className="glass-strong mt-5 space-y-4 rounded-3xl p-4">
          <div>
            <h2 className="text-[16px] font-semibold">1. Conecte o mapa 3D do Google</h2>
            <p className="mt-1 text-[12.5px] leading-snug text-ink-400">
              As cidades em 3D fotorrealista vêm da Map Tiles API do Google, que exige uma chave sua (com cota gratuita
              mensal).
            </p>
          </div>
          <KeyForm initial="" onSave={onSaveKey} />
          <Fold title="Como criar a chave (passo a passo)">
            <KeyGuide />
            <a
              className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent-300"
              href="https://console.cloud.google.com/google/maps-apis/overview"
              target="_blank"
              rel="noreferrer"
            >
              Abrir Google Cloud Console <ExternalLink size={12} />
            </a>
          </Fold>
          <Fold title="Custos e limites">
            <CostNotes />
          </Fold>
        </div>

        <div className="glass mt-4 rounded-3xl p-4">
          <h2 className="text-[16px] font-semibold">Enquanto isso: teste os sensores</h2>
          <p className="mt-1 text-[12.5px] leading-snug text-ink-400">
            Verifique se o seu celular envia os dados de movimento e calibre a posição neutra. (Não precisa da chave.)
          </p>
          <button type="button" className="btn-ghost mt-3 w-full" onClick={onTestSensors}>
            <Smartphone size={16} /> Testar sensores de movimento
          </button>
        </div>

        <p className="mt-5 text-[11.5px] leading-snug text-ink-500">
          Simulador virtual: não controla drones reais. Dados do mapa © Google e respectivos fornecedores. No iPhone, use
          o Safari; para tela cheia, toque em Compartilhar › Adicionar à Tela de Início.
        </p>
      </div>
    </div>
  );
}
