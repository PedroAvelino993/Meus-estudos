import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { POSES } from "./art/poses";
import type { FightResult } from "./fight/engine";
import { sfx } from "./fight/sfx";
import {
  aiPlan,
  applyFightResult,
  clearCareer,
  fightDayMod,
  loadCareer,
  nameOf,
  newCareer,
  nickOf,
  player,
  rankLabel,
  rankOf,
  recommendPlan,
  recStr,
  retire,
  saveCareer,
  setNameOverrides,
  syncLogos,
  type NewPlayerInput,
} from "./game/career";
import { applyOrgNames, orgById } from "./game/data";
import { appOf, fighterIn } from "./game/gen";
import type { Career, PostFight, Settings } from "./game/types";
import CreatorScreen from "./ui/CreatorScreen";
import type { FightSetup } from "./ui/FightScreen";
import HubScreen from "./ui/HubScreen";
import { useToast } from "./ui/kit";
import MenuScreen from "./ui/MenuScreen";
import { PostFightScreen, RetireScreen } from "./ui/ResultScreens";
import { SettingsSheet } from "./ui/Sheets";

const FightScreen = lazy(() => import("./ui/FightScreen"));
const Gallery = lazy(() => import("./ui/Gallery"));
const DevFight = lazy(() => import("./ui/DevFight"));
const DevDirector = lazy(() => import("./ui/DevFight").then((m) => ({ default: m.DevDirector })));

const SETTINGS_KEY = "mma-legacy-settings";
const DEFAULT_SETTINGS: Settings = { sound: true, speed: 1, timer: true, names: {}, orgNames: {} };

function loadSettings(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}") };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

type Screen = "menu" | "criar" | "central" | "uniforme" | "luta" | "pos" | "fim";

export default function App() {
  const q = new URLSearchParams(location.search);
  if (q.has("gallery") || q.has("luta") || q.has("dir"))
    return <Suspense fallback={null}>{q.has("gallery") ? <Gallery /> : q.has("luta") ? <DevFight /> : <DevDirector />}</Suspense>;
  return <Game />;
}

function Game() {
  const [settings, setSettingsState] = useState<Settings>(() => {
    const s = loadSettings();
    setNameOverrides(s.names);
    applyOrgNames(s.orgNames);
    return s;
  });
  const career = useRef<Career | null>(loadCareer());
  const [, setRev] = useState(0);
  const [screen, setScreen] = useState<Screen>("menu");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [setup, setSetup] = useState<FightSetup | null>(null);
  const [pf, setPf] = useState<PostFight | null>(null);
  const toast = useToast();
  const c = career.current;

  const setSettings = (s: Settings) => {
    setSettingsState(s);
    setNameOverrides(s.names);
    applyOrgNames(s.orgNames);
    sfx.setEnabled(s.sound);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  };
  useEffect(() => sfx.setEnabled(settings.sound), [settings.sound]);

  /** Executa uma ação na carreira, salva e redesenha. */
  const act = useCallback(<T,>(fn: (c: Career) => T): T => {
    const cc = career.current!;
    const r = fn(cc);
    if (!cc.finished && player(cc).age >= 42) {
      retire(cc);
      setScreen("fim");
    }
    saveCareer(cc);
    setRev((n) => n + 1);
    return r;
  }, []);

  function create(inp: NewPlayerInput) {
    const cc = newCareer(inp);
    career.current = cc;
    saveCareer(cc);
    setScreen("central");
    setRev((n) => n + 1);
  }

  function startFight() {
    const cc = career.current!;
    const b = cc.player.booking;
    if (!b) return;
    const p = player(cc);
    const opp = cc.fighters[b.opp];
    const org = orgById(b.org);
    syncLogos(cc);
    const oppRank = rankOf(cc, opp.id);
    setSetup({
      sides: [
        { name: nameOf(cc, p), nick: nickOf(p), country: p.country, record: recStr(p), app: appOf(p), fin: { ...fighterIn(p, fightDayMod(cc)), name: nameOf(cc, p) }, rank: rankLabel(rankOf(cc, "player")) },
        { name: nameOf(cc, opp), nick: nickOf(opp), country: opp.country, record: recStr(opp), app: appOf(opp), fin: { ...fighterIn(opp), name: nameOf(cc, opp) }, rank: oppRank === null ? undefined : rankLabel(oppRank) },
      ],
      org: { name: org.name, color: org.color, accent: org.accent, tier: org.tier },
      rounds: b.rounds,
      title: b.title,
      seed: cc.seed + cc.week * 131 + cc.uid,
      event: b.event,
      plan1: aiPlan(opp.style),
      recommended: recommendPlan(cc, opp.id),
    });
    sfx.ensure();
    setScreen("luta");
  }

  function fightDone(r: FightResult) {
    const res = act((cc) => applyFightResult(cc, r));
    setPf(res);
    setSetup(null);
    setScreen(career.current?.finished ? "fim" : "pos");
  }

  function doRetire() {
    act((cc) => retire(cc));
    setSettingsOpen(false);
    setScreen("fim");
  }
  function doDelete() {
    clearCareer();
    career.current = null;
    setSettingsOpen(false);
    setScreen("menu");
    setRev((n) => n + 1);
  }

  // evita que a página role ou dê zoom com gestos
  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault();
    document.addEventListener("gesturestart", prevent);
    return () => document.removeEventListener("gesturestart", prevent);
  }, []);

  let view: React.ReactNode = null;
  if (screen === "menu" || (screen !== "criar" && !c)) {
    view = (
      <MenuScreen
        hasSave={!!c}
        playerApp={c ? appOf(player(c)) : undefined}
        onNew={() => setScreen("criar")}
        onContinue={() => setScreen(c?.finished ? "fim" : "central")}
        onSettings={() => setSettingsOpen(true)}
      />
    );
  } else if (screen === "criar") {
    view = <CreatorScreen onBack={() => setScreen("menu")} onCreate={create} />;
  } else if (c && screen === "uniforme") {
    const p = player(c);
    view = (
      <CreatorScreen
        kitOnly
        initial={{ first: p.first, last: p.last, nick: p.nick, country: p.country, age: p.age, div: p.div, style: p.style, app: appOf(p) }}
        onBack={() => setScreen("central")}
        onCreate={(inp) => {
          act((cc) => {
            const pp = player(cc);
            pp.app = { ...inp.app, logos: pp.app?.logos ?? [] };
            syncLogos(cc);
          });
          toast.show("Uniforme salvo!", "ok");
          setScreen("central");
        }}
      />
    );
  } else if (c && screen === "luta" && setup) {
    view = (
      <Suspense fallback={<div className="flex h-full items-center justify-center font-display text-3xl">Carregando…</div>}>
        <FightScreen setup={setup} sound={settings.sound} speed0={settings.speed} timer={settings.timer} onDone={fightDone} />
      </Suspense>
    );
  } else if (c && screen === "pos" && pf) {
    view = <PostFightScreen c={c} pf={pf} onContinue={() => setScreen("central")} />;
  } else if (c && (screen === "fim" || c.finished)) {
    view = <RetireScreen c={c} onMenu={() => setScreen("menu")} onNew={() => { clearCareer(); career.current = null; setScreen("criar"); }} />;
  } else if (c) {
    view = <HubScreen c={c} act={act} toast={toast.show} onFight={startFight} onSettings={() => setSettingsOpen(true)} onKit={() => setScreen("uniforme")} />;
  }

  return (
    <div className="h-full w-full">
      {view}
      {settingsOpen && (
        <SettingsSheet
          settings={settings}
          setSettings={setSettings}
          c={c}
          onClose={() => setSettingsOpen(false)}
          onRetire={screen === "central" ? doRetire : undefined}
          onDelete={doDelete}
          onMenu={screen !== "menu" ? () => { setSettingsOpen(false); setScreen("menu"); } : undefined}
        />
      )}
      {toast.view}
    </div>
  );
}

// mantém POSES no pacote principal (usado pela prévia e pelo menu)
void POSES;
