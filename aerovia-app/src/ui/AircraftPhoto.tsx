import { ExternalLink, ImageOff } from "lucide-react";
import { useState } from "react";
import type { AircraftModel } from "../data/aircraft";
import { Silhouette } from "./Brand";
import { cx } from "./kit";

/**
 * Foto real do modelo (Wikimedia Commons) com crédito e licença.
 * Se a foto não carregar (sem internet ou servidor indisponível), tenta o outro servidor da
 * Wikimedia e, por fim, mostra uma silhueta marcada claramente como ilustração substituta —
 * nunca a foto de outro avião.
 */
export function AircraftPhoto({ model, className, credit = "short", c1, c2 }: { model: AircraftModel; className?: string; credit?: "none" | "short" | "full"; c1?: string; c2?: string }) {
  const [stage, setStage] = useState(0); // 0 = principal, 1 = alternativa, 2 = falhou
  const p = model.photo;
  const showFallback = !p || stage >= 2;
  return (
    <figure className={cx("relative overflow-hidden bg-night-850", className)}>
      {!showFallback && p ? (
        <img
          key={stage}
          src={stage === 0 ? p.src : p.alt}
          alt={`${model.name} — ${p.caption}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setStage((s) => s + 1)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-night-700 to-night-850 p-3">
          <Silhouette family={model.family} c1={c1 ?? "#cbd5e1"} c2={c2 ?? "#38bdf8"} className="w-[82%] max-w-[360px]" />
          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            <ImageOff size={11} /> Ilustração substituta — não é foto do {model.name}
          </span>
        </div>
      )}
      {credit !== "none" && !showFallback && p && (
        <figcaption className="pointer-events-auto absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2.5 pb-1.5 pt-6 text-[10px] leading-tight text-white/80">
          {credit === "full" && <div className="mb-0.5 text-[11px] text-white/90">{p.caption}</div>}
          Foto: {p.author} ·{" "}
          <a href={p.licenseUrl} target="_blank" rel="noreferrer" className="underline decoration-white/30 hover:text-white">
            {p.license}
          </a>{" "}
          ·{" "}
          <a href={p.page} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline decoration-white/30 hover:text-white">
            Wikimedia Commons <ExternalLink size={9} />
          </a>
        </figcaption>
      )}
      {credit === "full" && showFallback && model.noPhotoReason && (
        <figcaption className="absolute inset-x-0 bottom-0 px-3 pb-2 text-center text-[10.5px] text-ink-400">{model.noPhotoReason}</figcaption>
      )}
      {credit === "full" && showFallback && model.photo && (
        <figcaption className="absolute inset-x-0 bottom-0 px-3 pb-2 text-center text-[10.5px] text-ink-400">
          Não foi possível carregar a foto agora.{" "}
          <a className="underline" href={model.photo.page} target="_blank" rel="noreferrer">
            Ver no Wikimedia Commons
          </a>
        </figcaption>
      )}
    </figure>
  );
}
