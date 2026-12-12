import { useEffect, useState } from "react";

/**
 * Layout compacto (abas embaixo e painéis em tela cheia): celular em pé ou deitado
 * e tablet em pé. O layout de computador precisa de pelo menos 1024 × 500 px
 * para caber o menu lateral, o painel e a barra do topo sem nada ficar de fora.
 */
export const COMPACT_QUERY = "(max-width: 1023px), (max-height: 499px)";

export function isCompact(): boolean {
  return window.matchMedia(COMPACT_QUERY).matches;
}

export interface Viewport {
  w: number;
  h: number;
  compact: boolean;
}

function read(): Viewport {
  return { w: window.innerWidth, h: window.innerHeight, compact: isCompact() };
}

/** Tamanho da janela, atualizado quando ela muda (girar o celular, redimensionar). */
export function useViewport(): Viewport {
  const [v, setV] = useState(read);
  useEffect(() => {
    const f = () =>
      setV((o) => {
        const n = read();
        return n.w === o.w && n.h === o.h && n.compact === o.compact ? o : n;
      });
    window.addEventListener("resize", f);
    window.addEventListener("orientationchange", f);
    return () => {
      window.removeEventListener("resize", f);
      window.removeEventListener("orientationchange", f);
    };
  }, []);
  return v;
}
