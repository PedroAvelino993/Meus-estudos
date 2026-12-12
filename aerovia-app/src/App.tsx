import { useMemo, useRef, useState } from "react";
import { GameEngine, newGame } from "./engine/engine";
import { clearLocal, deserialize, loadLocal, saveLocal } from "./engine/save";
import type { Identity } from "./engine/types";
import { GameProvider } from "./hooks/game";
import { AppCtx, type AppActions } from "./hooks/ui";
import { NewGame } from "./screens/NewGame";
import { Shell } from "./screens/Shell";

interface Session {
  engine: GameEngine;
  fresh: boolean;
  loaded: boolean;
}

function fromSave(): Session | null {
  const s = loadLocal();
  if (!s) return null;
  s.speed = 0; // retoma em pausa
  return { engine: new GameEngine(s), fresh: false, loaded: true };
}

export function App() {
  const [session, setSession] = useState<Session | null>(fromSave);
  const ref = useRef(session);
  ref.current = session;

  const actions: AppActions = useMemo(
    () => ({
      newGame: () => {
        if (ref.current) ref.current.engine.retired = true;
        clearLocal();
        setSession(null);
      },
      load: (text: string) => {
        try {
          const s = deserialize(text);
          s.speed = 0;
          if (ref.current) ref.current.engine.retired = true;
          saveLocal(s);
          setSession({ engine: new GameEngine(s), fresh: false, loaded: true });
          return null;
        } catch (err) {
          return err instanceof Error ? err.message : "Arquivo inválido.";
        }
      },
    }),
    [],
  );

  const start = (id: Identity) => {
    const s = newGame(id);
    saveLocal(s);
    setSession({ engine: new GameEngine(s), fresh: true, loaded: false });
  };

  return (
    <AppCtx.Provider value={actions}>
      {session ? (
        <GameProvider key={session.engine.s.createdAt + session.engine.s.id.name} engine={session.engine}>
          <Shell fresh={session.fresh} loaded={session.loaded} />
        </GameProvider>
      ) : (
        <NewGame onStart={start} onImport={actions.load} />
      )}
    </AppCtx.Provider>
  );
}
