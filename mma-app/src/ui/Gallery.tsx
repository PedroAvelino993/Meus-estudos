import { useEffect, useRef } from "react";
import { DEFAULT_APPEARANCE, type Appearance } from "../art/appearance";
import { drawFighter, drawPair } from "../art/fighter";
import { DUOS, DUO_NAMES } from "../art/duo";
import { dimsFor } from "../art/rig";
import { POSES, type PoseName } from "../art/poses";
import { drawFlag } from "../art/flags";
import { realAppearance, rosterFor } from "../game/roster";

const LOOKS: Partial<Appearance>[] = [
  {},
  { skin: 6, hair: 9, beard: 3, body: "musculoso", shortBase: "#f2b705", shortAccent: "#111318", shortPattern: 3, gloves: "#b81d24", tattoos: ["braco", "peito"] },
  { skin: 0, hair: 10, hairColor: 7, beard: 2, beardColor: 7, face: 3, nose: 3, shortBase: "#0b3d91", shortPattern: 2, flag: "IE", body: "magro" },
  { skin: 4, hair: 7, beard: 4, face: 4, body: "pesado", shortBase: "#c8102e", shortAccent: "#f4f4f4", shortPattern: 6, gloves: "#1f4fb8", cauliflower: true, tattoos: ["antebraco", "perna", "costela"] },
  { skin: 2, hair: 6, beard: 5, mustache: 2, shortBase: "#0f7b3f", shortAccent: "#f2b705", shortPattern: 2, flag: "BR", tattoos: ["ombro"] },
  { skin: 7, hair: 5, beard: 6, shortBase: "#6d2c91", shortAccent: "#00a3c4", shortPattern: 7, gloves: "#f2f2f2" },
];
const ROW: PoseName[] = ["guarda", "jab", "direto", "chuteAlto", "chuteMedio", "atingidoCabeca"];

export default function Gallery() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const params = new URLSearchParams(location.search);
    const mode = params.get("gallery");
    const W = 1500, H = 900;
    c.width = W * 2;
    c.height = H * 2;
    const ctx = c.getContext("2d")!;
    const go = () => {
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.fillStyle = "#2b2f3a";
      ctx.fillRect(0, 0, W, H);
      if (mode === "duo") {
        const A = { ...DEFAULT_APPEARANCE, ...LOOKS[1] } as Appearance;
        const B = { ...DEFAULT_APPEARANCE, ...LOOKS[3] } as Appearance;
        const k = Number(params.get("k") ?? 0.6);
        const only = params.get("n");
        const list = only ? [only] : DUO_NAMES;
        const sc = only ? 3.6 : 1.5;
        list.forEach((n, i) => {
          const d = DUOS[n as keyof typeof DUOS](dimsFor(A), dimsFor(B), k);
          const x = only ? 420 : 120 + (i % 5) * 290;
          const y = only ? 820 : 380 + Math.floor(i / 5) * 440;
          drawPair(ctx, { app: A, pose: d.a, x, y, facing: 1, scale: sc }, { app: B, pose: d.b, x: x + d.bx * sc, y, facing: d.same ? 1 : -1, scale: sc }, d.order);
          ctx.fillStyle = "#fff";
          ctx.font = "16px sans-serif";
          ctx.fillText(n, x - 40, y + 30);
        });
        return;
      }
      if (mode === "real") {
        // ?gallery=real&div=3 : elenco real de uma categoria
        const div = Number(params.get("div") ?? 3);
        rosterFor(div).forEach(({ def, rank }, i) => {
          const x = 90 + (i % 9) * 160;
          const y = 400 + Math.floor(i / 9) * 450;
          drawFighter(ctx, { app: realAppearance(def, div), pose: POSES.guarda, x, y, facing: 1, scale: 1.25 });
          drawFlag(ctx, def.country, x - 50, y + 16, 24, 16);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText(`${rank < 0 ? "★" : rank === 0 ? "C" : "#" + rank} ${def.last}`, x - 22, y + 30);
        });
        return;
      }
      if (mode === "zoom") {
        const app = { ...DEFAULT_APPEARANCE, ...LOOKS[Number(params.get("i") ?? 0)] } as Appearance;
        drawFighter(ctx, { app, pose: POSES[(params.get("p") as PoseName) ?? "guarda"], x: 560, y: 860, facing: 1, scale: 4.4 });
        return;
      }
      LOOKS.forEach((lk, i) => {
        const app = { ...DEFAULT_APPEARANCE, ...lk } as Appearance;
        const pose = POSES[ROW[i % ROW.length]];
        drawFighter(ctx, { app, pose, x: 130 + i * 240, y: 400, facing: 1, scale: 1.75 });
        drawFighter(ctx, { app, pose: POSES.guarda, x: 160 + i * 240, y: 860, facing: i % 2 ? -1 : 1, scale: 1.75 });
      });
    };
    document.fonts.ready.then(go);
  }, []);
  return <canvas ref={ref} style={{ width: 1500, height: 900 }} />;
}
