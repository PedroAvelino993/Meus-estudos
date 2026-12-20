import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, LocateFixed, Loader2, MapPin, Search, Star, X } from "lucide-react";
import { explainGoogleError } from "../engine/TilesLayer";
import { GooglePlaces, nominatimSearch, parseCoords, QUICK_PLACES, type PlaceLocation, type PlaceSuggestion } from "../lib/places";
import { loadRecent } from "../lib/settings";

/**
 * Busca de lugares: autocompletar do Google (Places API New) enquanto digita;
 * se a Places API não estiver disponível, busca no OpenStreetMap ao confirmar.
 */
export function SearchPanel({
  apiKey,
  onSelect,
  onClose,
  canClose,
}: {
  apiKey: string;
  onSelect: (p: PlaceLocation) => void;
  onClose: () => void;
  canClose: boolean;
}) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<PlaceSuggestion[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [googleOff, setGoogleOff] = useState(!apiKey);
  const places = useMemo(() => (apiKey ? new GooglePlaces(apiKey) : null), [apiKey]);
  const abort = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const recent = useMemo(loadRecent, []);

  useEffect(() => {
    const t = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 250);
    return () => window.clearTimeout(t);
  }, []);

  // autocompletar (só Google; o OSM não permite busca a cada tecla)
  useEffect(() => {
    const term = q.trim();
    const coords = parseCoords(term);
    if (coords) {
      setItems([coords]);
      return;
    }
    if (term.length < 3 || !places || googleOff) {
      if (term.length < 3) setItems([]);
      return;
    }
    const id = window.setTimeout(async () => {
      abort.current?.abort();
      const ctrl = new AbortController();
      abort.current = ctrl;
      setBusy(true);
      try {
        const r = await places.autocomplete(term, ctrl.signal);
        setItems(r);
        setNotice(r.length ? "" : "Nada encontrado. Tente outro nome ou toque em Buscar.");
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        const info = explainGoogleError(e, "places");
        setGoogleOff(true);
        setNotice(`Busca do Google indisponível (${info.title}). Usando OpenStreetMap: digite e toque em Buscar.`);
      } finally {
        setBusy(false);
      }
    }, 320);
    return () => window.clearTimeout(id);
  }, [q, places, googleOff]);

  const submit = async () => {
    const term = q.trim();
    if (!term) return;
    const coords = parseCoords(term);
    if (coords) return choose(coords);
    if (places && !googleOff) {
      if (items[0]) return choose(items[0]);
    }
    setBusy(true);
    setNotice("");
    try {
      const r = await nominatimSearch(term);
      setItems(r);
      if (!r.length) setNotice("Nada encontrado.");
    } catch {
      setNotice("Não foi possível buscar agora. Verifique a internet.");
    } finally {
      setBusy(false);
    }
  };

  const choose = async (s: PlaceSuggestion) => {
    if (s.lat !== undefined && s.lon !== undefined) {
      onSelect({ lat: s.lat, lon: s.lon, name: s.main, address: s.secondary });
      return;
    }
    if (!places) return;
    setBusy(true);
    try {
      onSelect(await places.details(s));
    } catch (e) {
      const info = explainGoogleError(e, "places");
      setNotice(`${info.title}. ${info.detail}`);
    } finally {
      setBusy(false);
    }
  };

  const myLocation = () => {
    if (!navigator.geolocation) {
      setNotice("Localização indisponível neste navegador.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBusy(false);
        onSelect({ lat: p.coords.latitude, lon: p.coords.longitude, name: "Minha localização", address: "" });
      },
      () => {
        setBusy(false);
        setNotice("Não foi possível obter sua localização (permissão negada ou sem sinal).");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const showQuick = q.trim().length < 3 && items.length === 0;

  return (
    <div className="absolute inset-0 z-40 flex justify-center bg-gradient-to-b from-black/70 via-black/40 to-black/20 safe-pt safe-pl safe-pr animate-fade-in">
      <div className="flex w-full max-w-[560px] flex-col px-3 pt-2" style={{ maxHeight: "calc(100% - max(var(--sab), 8px) - 24px)" }}>
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="label">World Drone Simulator</p>
            <h1 className="text-lg font-semibold leading-tight">Para onde vamos voar?</h1>
          </div>
          {canClose && (
            <button type="button" className="btn-icon" aria-label="Fechar busca" onClick={onClose}>
              <X size={18} />
            </button>
          )}
        </div>
        <form
          className="glass-strong flex items-center gap-2 rounded-2xl px-3"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Search size={18} className="shrink-0 text-ink-400" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cidade, endereço, praia, aeroporto…"
            className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink-500"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Buscar lugar"
          />
          {busy ? <Loader2 size={18} className="animate-spin text-accent-300" /> : null}
          <button type="submit" className="rounded-xl bg-accent-400 px-3 py-1.5 text-[13px] font-semibold text-[#06201c]">
            Buscar
          </button>
        </form>
        {notice && <p className="mt-2 rounded-xl bg-black/40 px-3 py-2 text-[12.5px] leading-snug text-warn">{notice}</p>}

        <div className="scroll-y mt-2 min-h-0 flex-1 pb-2">
          {items.length > 0 && (
            <ul className="glass-strong divide-y divide-white/5 overflow-hidden rounded-2xl">
              {items.map((s) => (
                <li key={s.id}>
                  <button type="button" className="flex w-full items-center gap-3 px-3.5 py-3 text-left active:bg-white/10" onClick={() => void choose(s)}>
                    <MapPin size={16} className="shrink-0 text-accent-300" />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">{s.main}</span>
                      {s.secondary && <span className="block truncate text-[12px] text-ink-400">{s.secondary}</span>}
                    </span>
                  </button>
                </li>
              ))}
              {googleOff && items.some((i) => i.source === "osm") && (
                <li className="px-3.5 py-2 text-[10.5px] text-ink-500">Resultados: © colaboradores do OpenStreetMap (Nominatim)</li>
              )}
            </ul>
          )}

          {showQuick && (
            <>
              <button type="button" className="glass mt-1 flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left active:bg-white/10" onClick={myLocation}>
                <LocateFixed size={16} className="text-accent-300" />
                <span className="text-[14px] font-medium">Usar minha localização</span>
              </button>
              {recent.length > 0 && (
                <>
                  <p className="label mb-1.5 mt-4 px-1">Recentes</p>
                  <div className="glass divide-y divide-white/5 overflow-hidden rounded-2xl">
                    {recent.map((r) => (
                      <button
                        key={`${r.lat},${r.lon}`}
                        type="button"
                        className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left active:bg-white/10"
                        onClick={() => onSelect({ lat: r.lat, lon: r.lon, name: r.name, address: r.detail })}
                      >
                        <Clock size={15} className="shrink-0 text-ink-400" />
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px]">{r.name}</span>
                          <span className="block truncate text-[11.5px] text-ink-500">{r.detail}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <p className="label mb-1.5 mt-4 px-1">Sugestões com 3D detalhado</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {QUICK_PLACES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="glass rounded-2xl px-3 py-2.5 text-left active:bg-white/10"
                    onClick={() => void choose(p)}
                  >
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                      <Star size={12} className="shrink-0 text-accent-300" />
                      <span className="truncate">{p.main}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink-400">{p.secondary}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 px-1 text-[11.5px] leading-snug text-ink-400">
                A cobertura 3D fotorrealista do Google é ótima em grandes cidades. Em áreas rurais ou cidades pequenas, o
                relevo aparece em baixa resolução (imagem borrada). Se isso acontecer, escolha um ponto de uma cidade
                maior próxima.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
