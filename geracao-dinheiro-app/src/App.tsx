import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Intro } from "./components/Intro";
import { Cover } from "./components/Cover";
import { Reader, Sumario } from "./components/Reader";
import { PrintView } from "./components/PrintView";
import { chapterBySlug } from "./content/chapters";
import { useRoute, useSaved } from "./lib/store";

export default function App() {
  const { page, arg } = useRoute();
  const saved = useSaved();
  const [intro, setIntro] = useState(() => page === "" && !sessionStorage.getItem("gd:intro") && !new URLSearchParams(location.search).has("semabertura"));
  const done = useCallback(() => { sessionStorage.setItem("gd:intro", "1"); setIntro(false); }, []);
  useEffect(() => { document.documentElement.classList.toggle("reading", saved.reading && page === "cap"); }, [saved.reading, page]);
  useEffect(() => { if (page !== "cap") window.scrollTo(0, 0); }, [page]);

  let view: JSX.Element;
  if (page === "cap" && chapterBySlug(arg)) view = <Reader slug={arg} />;
  else if (page === "sumario") view = <Sumario />;
  else if (page === "imprimir") view = <PrintView />;
  else view = <Cover />;

  return (
    <div className="grain">
      {intro && <Intro onDone={done} />}
      <AnimatePresence mode="wait">
        <motion.div key={page === "cap" ? "cap" : page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>{view}</motion.div>
      </AnimatePresence>
    </div>
  );
}
