import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Engine, type Phase, type ToastTone } from "./engine/Engine";
import type { InputAction } from "./engine/InputManager";
import type { TilesErrorInfo } from "./engine/TilesLayer";
import { loadApiKey, loadCalibration, pushRecent, saveApiKey, type CameraMode } from "./lib/settings";
import type { PlaceLocation } from "./lib/places";
import { hasOrientationApi, isTouchDevice, MotionController, type SensorStatus } from "./sensors/MotionController";
import { CalibrationOverlay } from "./ui/Calibration";
import { ActionRail, CAMERA_ORDER, TouchLayer } from "./ui/Controls";
import { Attribution, BatteryChip, Compass, CoordsLine, MiniMap, SensorChip, TelemetryPanel, TopRightButtons } from "./ui/Hud";
import { useSettings, useTelemetry, useViewport } from "./ui/hooks";
import { LandedBar, PauseMenu, PlacingBar, TilesErrorPanel, Toasts, type ToastItem } from "./ui/Overlays";
import { SearchPanel } from "./ui/SearchPanel";
import { SettingsSheet, type SettingsTab } from "./ui/SettingsSheet";
import { SetupScreen } from "./ui/SetupScreen";

type View = "setup" | "search" | null;

export default function App() {
  const [settings, update] = useSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const [apiKey, setApiKey] = useState(loadApiKey);
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  // Modo de desenvolvimento/teste: ?tileset=URL&lat=..&lon=.. carrega um tileset 3D público no lugar do Google.
  const devTileset = params.get("tileset");

  const motion = useMemo(() => new MotionController(settingsRef.current.tuning, loadCalibration()), []);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>(motion.status);
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [view, setView] = useState<View>(() => (apiKey || devTileset ? "search" : "setup"));
  const [tilesError, setTilesError] = useState<TilesErrorInfo | null>(null);
  const [attribution, setAttribution] = useState("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [calibOpen, setCalibOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>("controle");
  const openSettings = (tab: SettingsTab = "controle") => {
    setSettingsTab(tab);
    setSettingsOpen(true);
  };
  const [userPaused, setUserPaused] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const calibratedThisSession = useRef(false);
  const sensorWarned = useRef(false);
  const t = useTelemetry(engine);
  const vp = useViewport();

  const toast = useCallback((text: string, tone: ToastTone = "info") => {
    const id = Date.now() + Math.random();
    setToasts((l) => [...l.filter((x) => x.text !== text).slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), tone === "bad" ? 3800 : 2600);
  }, []);

  useEffect(() => {
    motion.onStatus = setSensorStatus;
    return () => {
      motion.onStatus = null;
    };
  }, [motion]);

  const actionRef = useRef<(a: InputAction) => void>(() => undefined);

  // ---------- motor 3D ----------
  useEffect(() => {
    const el = containerRef.current!;
    const e = new Engine(el, settingsRef.current, motion, {
      onToast: toast,
      onTilesError: (info, fatal) => (fatal ? setTilesError(info) : toast(info.title, "warn")),
      onAttribution: setAttribution,
      onPhase: setPhase,
      onAction: (a) => actionRef.current(a),
    });
    setEngine(e);
    (window as unknown as { __engine?: Engine }).__engine = e;
    return () => {
      e.dispose();
      setEngine(null);
    };
  }, [motion, toast]);

  useEffect(() => {
    engine?.applySettings(settings);
  }, [engine, settings]);

  useEffect(() => {
    if (!engine) return;
    if (devTileset) engine.setSource({ kind: "url", url: devTileset });
    else engine.setSource(apiKey ? { kind: "google", key: apiKey } : null);
  }, [engine, apiKey, devTileset]);

  useEffect(() => {
    if (!engine || !devTileset) return;
    const lat = Number(params.get("lat"));
    const lon = Number(params.get("lon"));
    if (Number.isFinite(lat) && Number.isFinite(lon) && params.has("lat")) {
      void engine.goTo(lat, lon, "Tileset de teste");
      setView(null);
    }
  }, [engine, devTileset, params]);

  // pausa efetiva: pelo usuário ou por painéis abertos durante o voo
  const overlayOpen = calibOpen || settingsOpen || view !== null || tilesError !== null;
  useEffect(() => {
    if (!engine) return;
    engine.setPaused(phase === "flying" && (userPaused || overlayOpen));
  }, [engine, phase, userPaused, overlayOpen]);

  // ---------- sensores ----------
  const wantMotion = settings.controlMode !== "touch";
  const startSensors = useCallback(() => {
    // precisa ser chamado direto no toque (exigência do iOS para pedir permissão)
    void motion.start();
  }, [motion]);

  useEffect(() => {
    if (phase === "flying" && wantMotion && sensorStatus === "active" && !calibratedThisSession.current && !calibOpen) setCalibOpen(true);
  }, [phase, wantMotion, sensorStatus, calibOpen]);

  useEffect(() => {
    if (!wantMotion || phase !== "flying") return;
    if (["no-data", "unsupported", "insecure", "denied"].includes(sensorStatus) && !sensorWarned.current) {
      sensorWarned.current = true;
      toast(sensorStatus === "denied" ? "Sensores sem permissão: usando joysticks" : "Sensores indisponíveis: usando joysticks", "warn");
    }
  }, [sensorStatus, wantMotion, phase, toast]);

  const needsSensors = wantMotion && sensorStatus !== "active" && hasOrientationApi() && isTouchDevice();

  // ---------- ações ----------
  const setCamera = useCallback((m: CameraMode) => update((s) => ({ ...s, camera: m })), [update]);
  const nextSpeed = useCallback(() => {
    if (!engine) return;
    const n = engine.speedNext();
    update((s) => ({ ...s, flight: { ...s.flight, level: n } }));
    toast(`Velocidade: ${engine.speedLabel(n)}`);
  }, [engine, update, toast]);

  actionRef.current = (a: InputAction) => {
    switch (a.type) {
      case "pause":
        if (phase === "flying") setUserPaused((p) => !p);
        break;
      case "camera-next":
        setCamera(CAMERA_ORDER[(CAMERA_ORDER.indexOf(settingsRef.current.camera) + 1) % CAMERA_ORDER.length]);
        break;
      case "calibrate":
        if (wantMotion) setCalibOpen(true);
        break;
      case "speed-next":
        nextSpeed();
        break;
      default:
        break;
    }
  };

  const takeoff = () => {
    if (!engine) return;
    engine.audio.unlock();
    if (wantMotion && ["idle", "denied", "no-data"].includes(sensorStatus) && hasOrientationApi()) startSensors();
    if (engine.takeoff()) {
      setUserPaused(false);
      if (wantMotion && sensorStatus === "active" && !calibratedThisSession.current) setCalibOpen(true);
    }
  };

  const selectPlace = (p: PlaceLocation) => {
    if (!engine) return;
    pushRecent({ name: p.name, detail: p.address, lat: p.lat, lon: p.lon });
    setView(null);
    setUserPaused(false);
    void engine.goTo(p.lat, p.lon, p.name);
  };

  const saveKey = (k: string) => {
    saveApiKey(k);
    setApiKey(k);
    setTilesError(null);
    setView("search");
    setSettingsOpen(false);
    toast("Chave salva neste aparelho", "good");
  };

  const removeKey = () => {
    saveApiKey(null);
    setApiKey("");
    setSettingsOpen(false);
    setView("setup");
  };

  const flying = phase === "flying" && t?.phase === "flying";
  const motionActive = sensorStatus === "active" && motion.pipeline.calibration !== null;
  const showAttribution = !!engine?.hasSource && phase !== "idle";
  const horizontalRail = vp.landscape;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0a0e16]">
      <div ref={containerRef} className="absolute inset-0" data-testid="viewport" />

      {/* ---------- HUD de voo ---------- */}
      {flying && t && engine && (
        <div className="pointer-events-none absolute inset-0 z-20" data-testid="hud">
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 safe-pt safe-pl safe-pr">
            <div className={`flex gap-2 ${vp.landscape ? "flex-row items-start" : "flex-col items-start"}`}>
              <TelemetryPanel t={t} units={settings.units} />
              <div className="flex flex-col items-start gap-1">
                <MiniMap t={t} expanded={mapExpanded} onToggle={() => setMapExpanded((v) => !v)} />
                <CoordsLine t={t} />
              </div>
            </div>
            <div className="absolute left-1/2 top-0 -translate-x-1/2 safe-pt">
              <Compass engine={engine} t={t} />
              <div className="mt-1 flex flex-col items-center gap-1">
                {t.maneuver && <span className="chip glass text-accent-300">{t.maneuver}</span>}
                {t.rth && <span className="chip glass text-accent-300">Voltando para casa</span>}
                {t.landing && !t.rth && <span className="chip glass">Pousando</span>}
                {t.noGround && <span className="chip glass text-warn">Relevo carregando…</span>}
                {t.tilesLoading > 0 && (
                  <span className="chip glass text-ink-300">
                    <Loader2 size={11} className="animate-spin" /> mapa
                  </span>
                )}
                {settings.showFps && (
                  <span className="chip glass text-ink-300 num">
                    {t.fps} fps · {t.memoryMB} MB
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <TopRightButtons onPause={() => setUserPaused(true)} onSettings={() => openSettings()} />
              <BatteryChip v={t.battery} landed={t.landed} />
              <button
                type="button"
                className="pointer-events-auto"
                onClick={() => {
                  if (wantMotion && sensorStatus !== "active") startSensors();
                  if (wantMotion) setCalibOpen(true);
                  else openSettings();
                }}
                aria-label="Sensores e calibração"
              >
                <SensorChip status={sensorStatus} hz={motion.hz} mode={settings.controlMode} lastSource={engine.input.lastSource} />
              </button>
            </div>
          </div>

          {horizontalRail ? (
            <div className="absolute inset-x-0 flex justify-center" style={{ bottom: "calc(max(var(--sab), 8px) + 30px)" }}>
              <ActionRail engine={engine} t={t} settings={settings} onCamera={setCamera} onSpeed={nextSpeed} horizontal />
            </div>
          ) : (
            <div className="absolute right-0 top-[30%] safe-pr">
              <ActionRail engine={engine} t={t} settings={settings} onCamera={setCamera} onSpeed={nextSpeed} />
            </div>
          )}

          <TouchLayer engine={engine} settings={settings} motionActive={motionActive} landscape={vp.landscape} />
          <LandedBar t={t} onSwap={() => engine.swapBattery()} />
        </div>
      )}

      {phase === "placing" && view === null && (
        <PlacingBar t={t} onTakeoff={takeoff} onSearch={() => setView("search")} needsSensors={needsSensors} />
      )}

      {showAttribution && <Attribution text={attribution} google={!devTileset} />}

      <Toasts items={toasts} />

      {/* ---------- telas ---------- */}
      {view === "setup" && (
        <SetupScreen
          onSaveKey={saveKey}
          onTestSensors={() => {
            if (sensorStatus !== "active") startSensors();
            setCalibOpen(true);
          }}
        />
      )}
      {view === "search" && (
        <SearchPanel
          apiKey={devTileset ? "" : apiKey}
          onSelect={selectPlace}
          onClose={() => setView(null)}
          canClose={phase !== "idle"}
        />
      )}

      {userPaused && flying && !settingsOpen && !calibOpen && view === null && (
        <PauseMenu
          t={t}
          motionMode={wantMotion}
          onResume={() => setUserPaused(false)}
          onCalibrate={() => {
            if (sensorStatus !== "active") startSensors();
            setCalibOpen(true);
          }}
          onSettings={() => openSettings()}
          onSearch={() => {
            setUserPaused(false);
            setView("search");
          }}
          onSwapBattery={() => engine?.swapBattery()}
        />
      )}

      {calibOpen && (
        <CalibrationOverlay
          motion={motion}
          status={sensorStatus}
          onStart={startSensors}
          canSkip={phase !== "flying" || motion.pipeline.calibration !== null || sensorStatus !== "active"}
          onUseTouch={() => {
            update((s) => ({ ...s, controlMode: "touch" }));
            setCalibOpen(false);
          }}
          onClose={(ok) => {
            if (ok) calibratedThisSession.current = true;
            else if (motion.pipeline.calibration) calibratedThisSession.current = true;
            engine?.input.resetAbsoluteYaw();
            setCalibOpen(false);
          }}
        />
      )}

      {settingsOpen && engine && (
        <SettingsSheet
          settings={settings}
          update={update}
          onClose={() => setSettingsOpen(false)}
          motion={motion}
          sensorStatus={sensorStatus}
          onStartSensors={startSensors}
          onCalibrate={() => {
            setSettingsOpen(false);
            setCalibOpen(true);
          }}
          apiKey={apiKey}
          onSaveKey={saveKey}
          onRemoveKey={removeKey}
          memoryMB={t?.memoryMB ?? 0}
          initialTab={settingsTab}
        />
      )}

      {tilesError && (
        <TilesErrorPanel
          info={tilesError}
          onFixKey={() => {
            setTilesError(null);
            openSettings("mapa");
          }}
          onRetry={() => {
            setTilesError(null);
            engine?.reloadSource();
          }}
          onSensorsOnly={() => {
            setTilesError(null);
            if (sensorStatus !== "active") startSensors();
            setCalibOpen(true);
          }}
        />
      )}
    </div>
  );
}
