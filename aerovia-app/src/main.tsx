import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import "@fontsource/barlow-semi-condensed/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "./index.css";
import { App } from "./App";

// Tela fixa: o iPhone ignora "maximum-scale" para o zoom de pinça, então bloqueamos o gesto.
// O mapa continua com o próprio zoom (ele trata os toques sozinho).
document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
// Se o navegador deslocar a página (teclado do celular, foco num campo), ela volta para o lugar.
const typing = () => !!document.activeElement?.matches("input:not([type=range]):not([type=checkbox]), textarea, select");
const backInPlace = () => {
  if ((window.scrollX || window.scrollY) && !typing()) window.scrollTo(0, 0);
};
window.addEventListener("scroll", backInPlace, { passive: true });
window.visualViewport?.addEventListener("resize", backInPlace);
document.addEventListener("focusout", () => window.setTimeout(backInPlace, 60));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
