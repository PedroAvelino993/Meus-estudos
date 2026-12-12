/**
 * Mapa-múndi interativo em <canvas>.
 *  - Projeção de Mercator (d3-geo) com arrastar, zoom (roda do mouse, botões e pinça no celular).
 *  - Países do Natural Earth (pacote world-atlas); detalhe 1:50m carregado sob demanda ao aproximar.
 *  - Rotas desenhadas como arcos de grande círculo, aviões animados pela posição real do voo
 *    (horário de partida/chegada da simulação), sombra de noite calculada pela hora do jogo.
 * Três camadas: base (oceano e países), rede (rotas e aeroportos) e dinâmica (aviões, seleção).
 */
import { geoCircle, geoContains, geoGraticule10, geoMercator, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry, MultiLineString } from "geojson";
import { Crosshair, Info, Layers, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world110 from "world-atlas/countries-110m.json";
import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORTS, AIRPORT_BY_IATA, type Airport } from "../data/airports";
import { compPlanePositions } from "../engine/ai";
import { gameDate } from "../engine/economy";
import type { GameEngine } from "../engine/engine";
import { interpolate } from "../engine/geo";
import type { GameState } from "../engine/types";
import { useEngine } from "../hooks/game";
import { useUi, type Selection } from "../hooks/ui";
import { isCompact } from "../ui/layout";
import { cx } from "../ui/kit";
import { mapApi } from "./mapApi";

const RAD = Math.PI / 180;
const LAT_TOP = 80;
const LAT_BOTTOM = -58;

interface View {
  k: number;
  x: number;
  y: number;
}

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * RAD) / 2));
const sx = (v: View, lon: number) => v.x + v.k * lon * RAD;
const sy = (v: View, lat: number) => v.y - v.k * mercY(lat);
const invLon = (v: View, X: number) => (X - v.x) / (v.k * RAD);
const invLat = (v: View, Y: number) => Math.atan(Math.sinh((v.y - Y) / v.k)) / RAD;

function clampView(v: View, W: number, H: number): View {
  const minK = W / (2 * Math.PI);
  const k = Math.max(minK, Math.min(60000, v.k));
  const half = Math.PI * k;
  const x = 2 * half <= W ? W / 2 : Math.max(W - half, Math.min(half, v.x));
  const top = k * mercY(LAT_TOP);
  const bot = k * mercY(LAT_BOTTOM);
  const y = top - bot <= H ? (top + H + bot) / 2 : Math.max(H + bot, Math.min(top, v.y));
  return { k, x, y };
}

// ───────────── geometria dos países ─────────────
type Countries = { features: Feature<Geometry>[]; borders: MultiLineString };
function toCountries(topo: Topology): Countries {
  const obj = topo.objects.countries as GeometryCollection;
  const fc = feature(topo, obj) as unknown as FeatureCollection<Geometry>;
  // a Antártida fica fora do mapa do jogo
  const features = fc.features.filter((f) => String(f.id) !== "010");
  const borders = mesh(topo, obj, (a, b) => a !== b) as MultiLineString;
  return { features, borders };
}
const C110 = toCountries(world110 as unknown as Topology);
let C50: Countries | null = null;
let loading50 = false;

// ───────────── arcos de grande círculo (cache) ─────────────
const arcCache = new Map<string, [number, number][]>();
function arc(a: string, b: string): [number, number][] {
  const key = a < b ? `${a}${b}` : `${b}${a}`;
  let pts = arcCache.get(key);
  if (!pts) {
    const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
    const approx = Math.hypot(A.lon - B.lon, A.lat - B.lat);
    const n = Math.max(6, Math.min(72, Math.round(approx / 2)));
    pts = [];
    for (let i = 0; i <= n; i++) pts.push(interpolate(A.lat, A.lon, B.lat, B.lon, i / n));
    if (a > b) pts.reverse();
    arcCache.set(key, pts);
  }
  return a < b ? pts : [...pts].reverse();
}

function traceArc(ctx: CanvasRenderingContext2D, v: View, pts: [number, number][], out?: number[]): void {
  let prev: number | null = null;
  for (const [lon, lat] of pts) {
    const X = sx(v, lon), Y = sy(v, lat);
    if (prev === null || Math.abs(X - prev) > Math.PI * v.k) ctx.moveTo(X, Y);
    else ctx.lineTo(X, Y);
    if (out) {
      if (prev !== null && Math.abs(X - prev) > Math.PI * v.k) out.push(NaN, NaN);
      out.push(X, Y);
    }
    prev = X;
  }
}

/** Desenho de avião visto de cima, apontando para cima (norte), ~20 px. */
const PLANE = new Path2D(
  "M0,-10 C1.2,-10 1.7,-8.6 1.7,-7 L1.7,-2.6 L9.5,2 L9.5,4.2 L1.7,1.9 L1.3,6.6 L4.2,8.6 L4.2,10 L0,9 L-4.2,10 L-4.2,8.6 L-1.3,6.6 L-1.7,1.9 L-9.5,4.2 L-9.5,2 L-1.7,-2.6 L-1.7,-7 C-1.7,-8.6 -1.2,-10 0,-10 Z",
);

function reachOk(s: GameState, reach: number, ap: Airport): boolean {
  if (reach >= 2) return true;
  const home = AIRPORT_BY_IATA[s.id.base];
  return reach === 1 ? ap.continent === home.continent : ap.country === s.id.country;
}

interface Hit {
  kind: "airport" | "aircraft" | "comp" | "route" | "comproute";
  id: string;
  label: string;
  sub?: string;
  a?: string;
  b?: string;
  compId?: string;
}

interface Frame {
  airports: { x: number; y: number; ap: Airport; r: number }[];
  routes: { id: string; pts: number[] }[];
  compRoutes: { compId: string; a: string; b: string; pts: number[] }[];
  planes: { x: number; y: number; hit: Hit }[];
}

function segDist(px: number, py: number, pts: number[]): number {
  let best = Infinity;
  for (let i = 0; i + 3 < pts.length; i += 2) {
    const x1 = pts[i], y1 = pts[i + 1], x2 = pts[i + 2], y2 = pts[i + 3];
    if (Number.isNaN(x1) || Number.isNaN(x2)) continue;
    const dx = x2 - x1, dy = y2 - y1;
    const L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L));
    best = Math.min(best, Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)));
  }
  return best;
}

function sunPosition(time: number): [number, number] {
  const d = gameDate(time);
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const doy = (d.getTime() - start) / 86_400_000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (doy + 10));
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60;
  const lon = -15 * (hours - 12);
  return [lon, decl];
}

export function WorldMap() {
  const engine = useEngine();
  const ui = useUi();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const uiRef = useRef(ui);
  uiRef.current = ui;
  const [hover, setHover] = useState<{ x: number; y: number; hit: Hit } | null>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const [legend, setLegend] = useState(false);
  const [, force] = useState(0);
  const s = engine.s;

  useEffect(() => {
    const cv = canvas.current!;
    const box = wrap.current!;
    const ctx = cv.getContext("2d")!;
    const base = document.createElement("canvas");
    const net = document.createElement("canvas");
    const bctx = base.getContext("2d")!;
    const nctx = net.getContext("2d")!;
    let W = 0, H = 0, dpr = 1;
    let view: View = { k: 300, x: 0, y: 0 };
    let baseKey = "";
    let netKey = "";
    let netAt = 0;
    let lastVersion = -1;
    let anim: { from: View; to: View; t0: number; dur: number } | null = null;
    let raf = 0;
    let initialized = false;
    const frame: Frame = { airports: [], routes: [], compRoutes: [], planes: [] };
    let servedKey = "";
    let servedSet110 = new Set<number>();
    let servedSet50 = new Set<number>();

    const isMobile = () => isCompact();
    const freeLeft = () => (isMobile() ? 0 : uiRef.current.panelInset);
    const freeRight = () => (isMobile() || !uiRef.current.sel ? 0 : 412);

    const centerOn = (lon: number, lat: number, k: number): View => {
      const fl = freeLeft();
      const cxp = fl + (W - fl - freeRight()) / 2;
      return clampView({ k, x: cxp - k * lon * RAD, y: H / 2 + k * mercY(lat) }, W, H);
    };

    const resize = () => {
      const r = box.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [cv, base, net]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      if (!initialized) {
        const b = AIRPORT_BY_IATA[engine.s.id.base];
        const span = isCompact() ? 34 : 62;
        const fl = freeLeft();
        view = centerOn(b.lon, b.lat, (W - fl) / (span * RAD));
        initialized = true;
      } else view = clampView(view, W, H);
      baseKey = netKey = "";
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();

    const flyTo = (lon: number, lat: number, span?: number) => {
      const fl = freeLeft();
      const free = Math.max(240, W - fl - freeRight());
      const k = span ? free / (span * RAD) : Math.max(view.k, free / (80 * RAD));
      anim = { from: { ...view }, to: centerOn(lon, lat, k), t0: performance.now(), dur: 650 };
    };
    const zoomBy = (f: number, cxp = (freeLeft() + W) / 2, cyp = H / 2) => {
      const lon = invLon(view, cxp), lat = invLat(view, cyp);
      const k = view.k * f;
      const to = clampView({ k, x: cxp - k * lon * RAD, y: cyp + k * mercY(lat) }, W, H);
      anim = { from: { ...view }, to, t0: performance.now(), dur: 220 };
    };
    mapApi.flyTo = flyTo;
    mapApi.zoomBy = (f) => zoomBy(f);

    // ───────────── camadas ─────────────
    const countries = () => (view.k > 900 && C50 ? C50 : C110);

    const servedSets = (st: GameState) => {
      const key = Object.keys(st.stations).sort().join(",");
      if (key !== servedKey) {
        servedKey = key;
        const pts = Object.keys(st.stations).map((i) => AIRPORT_BY_IATA[i]).filter(Boolean);
        const calc = (c: Countries) => {
          const set = new Set<number>();
          for (const ap of pts) {
            const idx = c.features.findIndex((f) => geoContains(f, [ap.lon, ap.lat]));
            if (idx >= 0) set.add(idx);
          }
          return set;
        };
        servedSet110 = calc(C110);
        servedSet50 = C50 ? calc(C50) : new Set();
      }
      return countries() === C50 ? servedSet50 : servedSet110;
    };

    const drawBase = () => {
      const st = engine.s;
      const c = countries();
      const served = servedSets(st);
      const key = `${view.k.toFixed(3)}|${view.x.toFixed(1)}|${view.y.toFixed(1)}|${W}|${H}|${c === C50}|${servedKey}|${st.id.color1}`;
      if (key === baseKey) return;
      baseKey = key;
      const g = bctx;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#071021");
      grad.addColorStop(1, "#050b16");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      const proj = geoMercator().scale(view.k).translate([view.x, view.y]).precision(0.6);
      const path = geoPath(proj, g);
      g.beginPath();
      path(geoGraticule10());
      g.strokeStyle = "rgba(148,178,230,0.055)";
      g.lineWidth = 1;
      g.stroke();
      g.beginPath();
      c.features.forEach((f, i) => {
        if (!served.has(i)) path(f);
      });
      g.fillStyle = "#111d33";
      g.fill();
      if (served.size) {
        g.beginPath();
        c.features.forEach((f, i) => {
          if (served.has(i)) path(f);
        });
        g.fillStyle = "#15263f";
        g.fill();
        g.globalAlpha = 0.1;
        g.fillStyle = st.id.color1;
        g.fill();
        g.globalAlpha = 1;
      }
      g.beginPath();
      path(c.borders);
      g.strokeStyle = "rgba(148,178,230,0.17)";
      g.lineWidth = 0.7;
      g.stroke();
      g.beginPath();
      c.features.forEach((f) => path(f));
      g.strokeStyle = "rgba(110,150,215,0.30)";
      g.lineWidth = 0.8;
      g.stroke();
      if (view.k > 900 && !C50 && !loading50) {
        loading50 = true;
        import("world-atlas/countries-50m.json")
          .then((m) => {
            C50 = toCountries((m.default ?? m) as unknown as Topology);
            servedKey = "";
            baseKey = "";
          })
          .catch(() => {
            loading50 = false;
          });
      }
    };

    const drawNet = (now: number) => {
      const st = engine.s;
      const set = st.settings;
      const key = `${view.k.toFixed(3)}|${view.x.toFixed(1)}|${view.y.toFixed(1)}|${W}|${H}|${set.showCompetitors}|${set.showAllAirports}|${set.showLabels}`;
      const changedView = key !== netKey;
      if (!changedView && (engine.version === lastVersion || now - netAt < 900)) return;
      netKey = key;
      netAt = now;
      lastVersion = engine.version;
      const g = nctx;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      frame.routes = [];
      frame.compRoutes = [];
      frame.airports = [];
      const z = Math.max(0.85, Math.min(1.7, Math.sqrt(view.k / 700)));
      // rotas dos concorrentes
      if (set.showCompetitors) {
        g.lineWidth = 1;
        for (const comp of st.competitors) {
          g.strokeStyle = comp.color;
          g.globalAlpha = 0.26;
          g.beginPath();
          for (const r of comp.routes) {
            const pts: number[] = [];
            traceArc(g, view, arc(r.a, r.b), pts);
            frame.compRoutes.push({ compId: comp.id, a: r.a, b: r.b, pts });
          }
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      // rotas do jogador (brilho + traço)
      const c1 = st.id.color1;
      for (const pass of [0, 1]) {
        g.beginPath();
        for (const r of st.routes) {
          const pts: number[] = [];
          traceArc(g, view, arc(r.a, r.b), pass ? pts : undefined);
          if (pass) frame.routes.push({ id: r.id, pts });
        }
        g.strokeStyle = c1;
        g.globalAlpha = pass ? 0.95 : 0.18;
        g.lineWidth = pass ? 1.7 : 6;
        g.stroke();
      }
      g.globalAlpha = 1;
      // aeroportos
      const reach = engine.reach();
      const minSize = view.k < 260 ? 3 : view.k < 520 ? 2 : view.k < 1100 ? 1 : 0;
      const labelSize = view.k < 450 ? 5 : view.k < 900 ? 4 : view.k < 1800 ? 3 : view.k < 3500 ? 2 : view.k < 7000 ? 1 : 0;
      const occupied: [number, number, number, number][] = [];
      const free = (x: number, y: number, w: number, h: number) => {
        for (const o of occupied) if (x < o[0] + o[2] && x + w > o[0] && y < o[1] + o[3] && y + h > o[1]) return false;
        occupied.push([x, y, w, h]);
        return true;
      };
      const compHubs = new Map<string, string>();
      if (set.showCompetitors) for (const c of st.competitors) compHubs.set(c.hub, c.color);
      const list = [...AIRPORTS].sort((a, b) => a.pax - b.pax);
      const labels: { x: number; y: number; text: string; strong: boolean }[] = [];
      for (const ap of list) {
        const station = st.stations[ap.iata];
        if (!station && !set.showAllAirports && !compHubs.has(ap.iata)) continue;
        if (!station && ap.size < minSize && !compHubs.has(ap.iata)) continue;
        const X = sx(view, ap.lon), Y = sy(view, ap.lat);
        if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue;
        const r = ([1.5, 1.9, 2.4, 3, 3.7][ap.size] ?? 2) * z;
        if (station) {
          if (station.hub) {
            g.beginPath();
            g.arc(X, Y, r + 5.5, 0, Math.PI * 2);
            g.fillStyle = c1;
            g.globalAlpha = 0.18;
            g.fill();
            g.globalAlpha = 1;
          }
          g.beginPath();
          g.arc(X, Y, r + (station.hub ? 2.4 : 1.4), 0, Math.PI * 2);
          g.fillStyle = c1;
          g.fill();
          g.lineWidth = station.hub ? 2 : 1.3;
          g.strokeStyle = "#f8fafc";
          g.stroke();
        } else {
          const ok = reachOk(st, reach, ap);
          g.beginPath();
          g.arc(X, Y, r, 0, Math.PI * 2);
          g.fillStyle = ok ? "rgba(214,224,240,0.85)" : "rgba(100,116,139,0.55)";
          g.fill();
          const hc = compHubs.get(ap.iata);
          if (hc) {
            g.save();
            g.translate(X, Y);
            g.rotate(Math.PI / 4);
            g.strokeStyle = hc;
            g.lineWidth = 1.6;
            g.strokeRect(-r - 2.5, -r - 2.5, (r + 2.5) * 2, (r + 2.5) * 2);
            g.restore();
          }
        }
        frame.airports.push({ x: X, y: Y, ap, r: r + 2 });
        if (set.showLabels && (station || ap.size >= labelSize)) labels.push({ x: X, y: Y, text: ap.iata, strong: !!station });
      }
      // rótulos: estações primeiro, depois os maiores aeroportos
      labels.sort((a, b) => Number(b.strong) - Number(a.strong));
      g.font = "600 10.5px 'Inter Variable', Inter, sans-serif";
      g.textBaseline = "middle";
      for (const l of labels) {
        const w = g.measureText(l.text).width + 4;
        if (!free(l.x + 6, l.y - 7, w, 14)) continue;
        g.lineWidth = 3;
        g.strokeStyle = "rgba(5,10,20,0.85)";
        g.strokeText(l.text, l.x + 7, l.y);
        g.fillStyle = l.strong ? "#f1f5f9" : "rgba(201,213,234,0.75)";
        g.fillText(l.text, l.x + 7, l.y);
      }
    };

    const drawPlane = (g: CanvasRenderingContext2D, X: number, Y: number, ang: number, scale: number, fill: string, stroke: string) => {
      g.save();
      g.translate(X, Y);
      g.rotate(ang + Math.PI / 2);
      g.scale(scale, scale);
      g.fillStyle = fill;
      g.strokeStyle = stroke;
      g.lineWidth = 1.6 / scale;
      g.stroke(PLANE);
      g.fill(PLANE);
      g.restore();
    };

    const posOn = (a: Airport, b: Airport, t: number): [number, number, number] => {
      const [lon, lat] = interpolate(a.lat, a.lon, b.lat, b.lon, t);
      const t2 = t < 0.97 ? t + 0.02 : t - 0.02;
      const [lon2, lat2] = interpolate(a.lat, a.lon, b.lat, b.lon, t2);
      const X = sx(view, lon), Y = sy(view, lat);
      let X2 = sx(view, lon2);
      const Y2 = sy(view, lat2);
      if (Math.abs(X2 - X) > Math.PI * view.k) X2 += X2 > X ? -2 * Math.PI * view.k : 2 * Math.PI * view.k;
      let ang = Math.atan2(Y2 - Y, X2 - X);
      if (t >= 0.97) ang += Math.PI;
      return [X, Y, ang];
    };

    const draw = (now: number) => {
      if (anim) {
        const p = Math.min(1, (now - anim.t0) / anim.dur);
        const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        // interpolação em escala logarítmica para o zoom ficar natural
        const k = Math.exp(Math.log(anim.from.k) + (Math.log(anim.to.k) - Math.log(anim.from.k)) * e);
        const fl = freeLeft();
        const cxp = fl + (W - fl - freeRight()) / 2;
        const lonF = invLon(anim.from, cxp), latF = invLat(anim.from, H / 2);
        const lonT = invLon(anim.to, cxp), latT = invLat(anim.to, H / 2);
        const lon = lonF + (lonT - lonF) * e, lat = latF + (latT - latF) * e;
        view = clampView({ k, x: cxp - k * lon * RAD, y: H / 2 + k * mercY(lat) }, W, H);
        if (p >= 1) {
          view = anim.to;
          anim = null;
        }
      }
      const st = engine.s;
      drawBase();
      drawNet(now);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // noite
      const [slon, slat] = sunPosition(st.time);
      const proj = geoMercator().scale(view.k).translate([view.x, view.y]).precision(1);
      const path = geoPath(proj, ctx);
      ctx.beginPath();
      path(geoCircle().center([slon + 180, -slat]).radius(90)());
      ctx.fillStyle = "rgba(0,3,12,0.30)";
      ctx.fill();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(net, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const u = uiRef.current;
      const sel: Selection | null = u.sel;
      const c1 = st.id.color1;
      // destaques
      ctx.lineCap = "round";
      if (sel?.type === "route" || (sel?.type === "aircraft" && st.fleet.find((a) => a.id === sel.id)?.routeId)) {
        const rid = sel.type === "route" ? sel.id : st.fleet.find((a) => a.id === sel.id)!.routeId!;
        const r = st.routes.find((x) => x.id === rid);
        if (r) {
          ctx.beginPath();
          traceArc(ctx, view, arc(r.a, r.b));
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3.2;
          ctx.globalAlpha = 0.9;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      if (sel?.type === "competitor") {
        const comp = st.competitors.find((c) => c.id === sel.id);
        if (comp) {
          ctx.beginPath();
          for (const r of comp.routes) traceArc(ctx, view, arc(r.a, r.b));
          ctx.strokeStyle = comp.color;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }
      if (sel?.type === "comproute") {
        const comp = st.competitors.find((c) => c.id === sel.id);
        ctx.beginPath();
        traceArc(ctx, view, arc(sel.a, sel.b));
        ctx.strokeStyle = comp?.color ?? "#fff";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      if (u.preview && AIRPORT_BY_IATA[u.preview.a] && AIRPORT_BY_IATA[u.preview.b]) {
        ctx.beginPath();
        traceArc(ctx, view, arc(u.preview.a, u.preview.b));
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -now / 40;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // aviões dos concorrentes
      frame.planes = [];
      const zs = Math.max(0.55, Math.min(1.25, Math.sqrt(view.k / 900)));
      if (st.settings.showCompetitors) {
        for (const comp of st.competitors) {
          for (const r of comp.routes) {
            const A = AIRPORT_BY_IATA[r.a], B = AIRPORT_BY_IATA[r.b];
            for (const p of compPlanePositions(r, st.time)) {
              const [X, Y, ang] = p.forward ? posOn(A, B, p.t) : posOn(B, A, p.t);
              if (X < -12 || X > W + 12 || Y < -12 || Y > H + 12) continue;
              drawPlane(ctx, X, Y, ang, 0.52 * zs, comp.color, "rgba(4,8,18,0.9)");
              frame.planes.push({ x: X, y: Y, hit: { kind: "comp", id: comp.id, compId: comp.id, a: r.a, b: r.b, label: `${comp.name}`, sub: `${r.a} ⇄ ${r.b} · ${AIRCRAFT_BY_ID[r.model]?.name ?? ""}` } });
            }
          }
        }
      }
      // aviões do jogador
      for (const ac of st.fleet) {
        if (ac.phase !== "air" || !ac.flight) continue;
        const f = ac.flight;
        const t = Math.max(0, Math.min(1, (st.time - f.dep) / Math.max(1, f.arr - f.dep)));
        if (st.time < f.dep) continue; // atrasado, ainda no solo
        const [X, Y, ang] = posOn(AIRPORT_BY_IATA[f.from], AIRPORT_BY_IATA[f.to], t);
        if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue;
        const selected = sel?.type === "aircraft" && sel.id === ac.id;
        if (selected) {
          ctx.beginPath();
          ctx.arc(X, Y, 15 + Math.sin(now / 200) * 2, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255,255,255,0.8)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        drawPlane(ctx, X, Y, ang, 0.82 * zs + (selected ? 0.15 : 0), c1, "#f8fafc");
        frame.planes.push({ x: X, y: Y, hit: { kind: "aircraft", id: ac.id, label: `${f.no} · ${ac.reg}`, sub: `${f.from} → ${f.to} · ${f.pax}/${f.seats} pax` } });
      }
      // aeroporto selecionado
      if (sel?.type === "airport") {
        const ap = AIRPORT_BY_IATA[sel.id];
        if (ap) {
          const X = sx(view, ap.lon), Y = sy(view, ap.lat);
          const ph = (now % 1600) / 1600;
          ctx.beginPath();
          ctx.arc(X, Y, 6 + ph * 18, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(251,191,36,${1 - ph})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(X, Y, 7, 0, Math.PI * 2);
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    // ───────────── interação ─────────────
    const hitTest = (x: number, y: number, touch: boolean): Hit | null => {
      const tol = touch ? 18 : 11;
      let best: { d: number; hit: Hit } | null = null;
      for (const p of frame.planes) {
        const d = Math.hypot(p.x - x, p.y - y) - (p.hit.kind === "aircraft" ? 4 : 0);
        if (d < tol && (!best || d < best.d)) best = { d, hit: p.hit };
      }
      if (best) return best.hit;
      for (const a of frame.airports) {
        const d = Math.hypot(a.x - x, a.y - y) - a.r;
        if (d < tol * 0.8 && (!best || d < best.d)) {
          best = { d, hit: { kind: "airport", id: a.ap.iata, label: `${a.ap.city} (${a.ap.iata})`, sub: a.ap.name } };
        }
      }
      if (best) return best.hit;
      for (const r of frame.routes) {
        const d = segDist(x, y, r.pts);
        if (d < tol * 0.6 && (!best || d < best.d)) {
          const rt = engine.s.routes.find((q) => q.id === r.id);
          if (rt) best = { d, hit: { kind: "route", id: r.id, label: `${rt.a} ⇄ ${rt.b}`, sub: "Sua rota" } };
        }
      }
      if (best) return best.hit;
      for (const r of frame.compRoutes) {
        const d = segDist(x, y, r.pts);
        if (d < tol * 0.45 && (!best || d < best.d)) {
          const comp = engine.s.competitors.find((c) => c.id === r.compId);
          best = { d, hit: { kind: "comproute", id: r.compId, compId: r.compId, a: r.a, b: r.b, label: `${r.a} ⇄ ${r.b}`, sub: comp?.name } };
        }
      }
      return best?.hit ?? null;
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let drag: { x: number; y: number; vx: number; vy: number; moved: number; t: number; touch: boolean } | null = null;
    let pinch: { d: number; k: number; mx: number; my: number; vx: number; vy: number } | null = null;
    const local = (e: PointerEvent | WheelEvent | MouseEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onDown = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId);
      const p = local(e);
      pointers.set(e.pointerId, p);
      anim = null;
      if (pointers.size === 1) {
        drag = { x: p.x, y: p.y, vx: view.x, vy: view.y, moved: 0, t: performance.now(), touch: e.pointerType !== "mouse" };
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.k, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, vx: view.x, vy: view.y };
        drag = null;
      }
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const k = pinch.k * (d / Math.max(1, pinch.d));
        const lon = (pinch.mx - pinch.vx) / (pinch.k * RAD);
        const lat = Math.atan(Math.sinh((pinch.vy - pinch.my) / pinch.k)) / RAD;
        view = clampView({ k, x: mx - k * lon * RAD, y: my + k * mercY(lat) }, W, H);
        return;
      }
      if (drag) {
        const dx = p.x - drag.x, dy = p.y - drag.y;
        drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
        if (drag.moved > 4) view = clampView({ k: view.k, x: drag.vx + dx, y: drag.vy + dy }, W, H);
        return;
      }
      if (e.pointerType === "mouse") {
        const h = hitTest(p.x, p.y, false);
        cv.style.cursor = h ? "pointer" : "grab";
        setHover((old) => (h ? (old && old.hit.label === h.label && Math.abs(old.x - p.x) < 2 && Math.abs(old.y - p.y) < 2 ? old : { x: p.x, y: p.y, hit: h }) : old ? null : old));
      }
    };
    const onUp = (e: PointerEvent) => {
      const p = local(e);
      pointers.delete(e.pointerId);
      if (pinch) {
        if (pointers.size < 2) pinch = null;
        drag = null;
        return;
      }
      if (drag && drag.moved < 6 && performance.now() - drag.t < 600) {
        const h = hitTest(p.x, p.y, drag.touch);
        const u = uiRef.current;
        if (!h) u.select(null);
        else if (h.kind === "airport") u.select({ type: "airport", id: h.id });
        else if (h.kind === "aircraft") u.select({ type: "aircraft", id: h.id });
        else if (h.kind === "route") u.select({ type: "route", id: h.id });
        else if (h.kind === "comp" || h.kind === "comproute") u.select({ type: "comproute", id: h.compId!, a: h.a!, b: h.b! });
      }
      drag = null;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      anim = null;
      const p = local(e);
      const f = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016));
      const lon = invLon(view, p.x), lat = invLat(view, p.y);
      const k = view.k * f;
      view = clampView({ k, x: p.x - k * lon * RAD, y: p.y + k * mercY(lat) }, W, H);
    };
    const onDbl = (e: MouseEvent) => {
      const p = local(e);
      zoomBy(2, p.x, p.y);
    };
    const onLeave = () => setHover(null);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("pointerleave", onLeave);
    cv.addEventListener("wheel", onWheel, { passive: false });
    cv.addEventListener("dblclick", onDbl);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      cv.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("wheel", onWheel);
      cv.removeEventListener("dblclick", onDbl);
      mapApi.flyTo = undefined;
      mapApi.zoomBy = undefined;
    };
  }, [engine]);

  const toggle = (k: "showCompetitors" | "showAllAirports" | "showLabels") => {
    engine.setSettings({ [k]: !s.settings[k] });
    force((x) => x + 1);
  };

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden bg-night-950">
      <canvas ref={canvas} className="block touch-none select-none" style={{ cursor: "grab" }} aria-label="Mapa-múndi com aeroportos, rotas e aviões" />
      {hover && (
        <div className="pointer-events-none absolute z-10 max-w-[260px] rounded-lg border border-line bg-night-900/95 px-2.5 py-1.5 text-xs shadow-panel" style={{ left: hover.x + 14, top: hover.y + 12 }}>
          <div className="font-semibold text-ink-100">{hover.hit.label}</div>
          {hover.hit.sub && <div className="text-ink-400">{hover.hit.sub}</div>}
        </div>
      )}
      <MapControls compact={ui.compact} engineRef={engine} layersOpen={layersOpen} setLayersOpen={setLayersOpen} toggle={toggle} legend={legend} setLegend={setLegend} />
    </div>
  );
}

function MapControls({
  compact,
  engineRef,
  layersOpen,
  setLayersOpen,
  toggle,
  legend,
  setLegend,
}: {
  compact: boolean;
  engineRef: GameEngine;
  layersOpen: boolean;
  setLayersOpen: (v: boolean) => void;
  toggle: (k: "showCompetitors" | "showAllAirports" | "showLabels") => void;
  legend: boolean;
  setLegend: (v: boolean) => void;
}) {
  const s = engineRef.s;
  const btn = "flex h-9 w-9 items-center justify-center rounded-lg text-ink-200 hover:bg-white/10 hover:text-white";
  return (
    <>
      <div className={cx("glass absolute z-20 flex flex-col rounded-xl p-1", compact ? "bottom-[calc(var(--tabs-h)+8px+env(safe-area-inset-bottom))] right-2 [@media(max-height:499px)]:flex-row" : "bottom-4 right-4")}>
        <button className={btn} onClick={() => mapApi.zoomBy?.(1.8)} aria-label="Aproximar">
          <Plus size={17} />
        </button>
        <button className={btn} onClick={() => mapApi.zoomBy?.(1 / 1.8)} aria-label="Afastar">
          <Minus size={17} />
        </button>
        <button
          className={btn}
          onClick={() => {
            const b = AIRPORT_BY_IATA[s.id.base];
            mapApi.flyTo?.(b.lon, b.lat, 40);
          }}
          aria-label="Centralizar na base"
          title="Centralizar na base"
        >
          <Crosshair size={16} />
        </button>
        <button className={cx(btn, layersOpen && "bg-white/10 text-white")} onClick={() => setLayersOpen(!layersOpen)} aria-label="Camadas do mapa" title="Camadas">
          <Layers size={16} />
        </button>
        <button className={cx(btn, legend && "bg-white/10 text-white")} onClick={() => setLegend(!legend)} aria-label="Legenda" title="Legenda">
          <Info size={16} />
        </button>
      </div>
      {layersOpen && (
        <div className={cx("glass absolute z-20 w-56 rounded-xl p-2 text-sm animate-fade-in", compact ? "bottom-[calc(var(--tabs-h)+8px+env(safe-area-inset-bottom))] right-[56px] [@media(max-height:499px)]:bottom-[calc(var(--tabs-h)+58px+env(safe-area-inset-bottom))] [@media(max-height:499px)]:right-2" : "bottom-4 right-[68px]")}>
          <div className="label px-2 pb-1">Camadas</div>
          {(
            [
              ["showCompetitors", "Concorrentes (rotas e aviões)"],
              ["showAllAirports", "Todos os aeroportos"],
              ["showLabels", "Códigos IATA"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5">
              <input type="checkbox" className="accent-cyan-400" checked={s.settings[k]} onChange={() => toggle(k)} />
              <span className="text-ink-200">{label}</span>
            </label>
          ))}
        </div>
      )}
      {legend && (
        <div className={cx("glass scroll-y absolute z-20 max-h-[calc(100%-140px)] w-60 rounded-xl p-3 text-xs animate-fade-in", compact ? "bottom-[calc(var(--tabs-h)+8px+env(safe-area-inset-bottom))] left-2" : "bottom-4 right-[68px]")}>
          <div className="label mb-2">Legenda</div>
          <ul className="space-y-1.5 text-ink-300">
            <li className="flex items-center gap-2">
              <span className="h-[3px] w-5 rounded-full" style={{ background: s.id.color1 }} /> Suas rotas
            </li>
            <li className="flex items-center gap-2">
              <span className="h-[2px] w-5 rounded-full bg-ink-400 opacity-60" /> Rotas de concorrentes (cor da empresa)
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-white" style={{ background: s.id.color1 }} /> Sua estação · maior = hub
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-ink-200" /> Destino disponível
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-ink-500" /> Bloqueado (libera com o nível)
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rotate-45 border-2 border-amber-400" /> Hub de concorrente
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-5 rounded bg-black/40" /> Noite (hora do jogo, UTC)
            </li>
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-ink-500">Tamanho do ponto = movimento anual de passageiros. Clique em aeroportos, rotas ou aviões para ver detalhes.</p>
        </div>
      )}
    </>
  );
}
