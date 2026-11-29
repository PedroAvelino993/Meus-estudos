// Fotos (Unsplash, licença Unsplash: uso livre, inclusive comercial). Ficam em public/fotos.
// No PDF usamos cópias menores (public/fotos/pdf) para o arquivo final ficar abaixo de 10 MB.
import { createContext, useContext } from "react";

export const PrintCtx = createContext(false);
export const photo = (key: string, pdf = false) => `./fotos/${pdf ? "pdf/" : ""}${key}.jpg`;
export const usePhoto = () => { const pdf = useContext(PrintCtx); return (key: string) => photo(key, pdf); };
