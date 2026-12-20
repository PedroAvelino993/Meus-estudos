import { Camera, Raycaster, Scene, Sphere, Vector3, WebGLRenderer, type Intersection, type Object3D } from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { TilesRenderer } from "3d-tiles-renderer";
import { GoogleCloudAuthPlugin } from "3d-tiles-renderer/core/plugins";
import {
  GLTFExtensionsPlugin,
  LoadRegionPlugin,
  SphereRegion,
  TileCompressionPlugin,
  TilesFadePlugin,
  UnloadTilesPlugin,
} from "3d-tiles-renderer/plugins";
import type { GeoFrame } from "./geo";

export type TilesSource = { kind: "google"; key: string } | { kind: "url"; url: string };

export interface QualityPreset {
  pixelRatio: number;
  errorTarget: number;
  maxBytes: number;
  fade: boolean;
  regionError: number;
  maxJobs: number;
}

export interface TilesErrorInfo {
  code: "invalid-key" | "referrer" | "api-disabled" | "billing" | "quota" | "network" | "forbidden" | "unknown";
  status: number;
  title: string;
  detail: string;
}

/** Erro da API do Google com a resposta original. */
export class GoogleApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: { message?: string; status?: string; details?: { reason?: string }[] } | null,
  ) {
    super(body?.message || `HTTP ${status}`);
  }
}

/** Traduz um erro das APIs do Google para uma explicação em português. */
export function explainGoogleError(err: unknown, api: "tiles" | "places" = "tiles"): TilesErrorInfo {
  const apiName = api === "tiles" ? "Map Tiles API" : "Places API (New)";
  if (err instanceof GoogleApiError) {
    const msg = (err.body?.message || "").toLowerCase();
    const reasons = (err.body?.details || []).map((d) => d.reason || "").join(" ");
    const all = `${msg} ${reasons} ${err.body?.status || ""}`.toLowerCase();
    if (all.includes("api_key_invalid") || all.includes("api key not valid"))
      return { code: "invalid-key", status: err.status, title: "Chave de API inválida", detail: "Confira se copiou a chave inteira (começa com AIza)." };
    if (all.includes("referer") || all.includes("referrer"))
      return {
        code: "referrer",
        status: err.status,
        title: "Chave bloqueada para este site",
        detail: `Na restrição de sites da chave, inclua ${location.origin}/*`,
      };
    if (all.includes("service_disabled") || all.includes("has not been used") || all.includes("is disabled") || all.includes("api_key_service_blocked"))
      return { code: "api-disabled", status: err.status, title: `${apiName} não ativada`, detail: `Ative a ${apiName} no projeto do Google Cloud (e libere-a nas restrições da chave).` };
    if (all.includes("billing"))
      return { code: "billing", status: err.status, title: "Faturamento não ativado", detail: "O Google exige uma conta de faturamento no projeto, mesmo dentro da cota gratuita." };
    if (err.status === 429 || all.includes("resource_exhausted") || all.includes("quota"))
      return { code: "quota", status: err.status, title: "Cota esgotada", detail: "O limite de uso da chave foi atingido. Tente mais tarde ou aumente a cota no Google Cloud." };
    if (err.status === 403)
      return { code: "forbidden", status: err.status, title: "Acesso negado pelo Google", detail: err.body?.message || "Verifique as restrições da chave." };
    return { code: "unknown", status: err.status, title: `Erro ${err.status} do Google`, detail: err.body?.message || "" };
  }
  if (err instanceof TypeError)
    return { code: "network", status: 0, title: "Sem conexão com o Google", detail: "Verifique a internet e tente de novo." };
  return { code: "unknown", status: 0, title: "Erro ao carregar o mapa 3D", detail: String((err as Error)?.message || err) };
}

function findSession(root: unknown): string | null {
  const stack: unknown[] = [root];
  while (stack.length) {
    const t = stack.pop() as { content?: { uri?: string }; children?: unknown[] } | undefined;
    if (!t) continue;
    const uri = t.content?.uri;
    if (uri && uri.includes("?")) {
      const s = new URLSearchParams(uri.split("?")[1]).get("session");
      if (s) return s;
    }
    if (Array.isArray(t.children)) stack.push(...t.children);
  }
  return null;
}

interface AuthInternals {
  apiToken: string;
  sessionToken: string | null;
  isMapTilesSession: boolean;
}

/**
 * Igual ao plugin oficial, mas trata a primeira resposta (raiz) com erro de forma legível
 * (o plugin original tenta ler a sessão de uma resposta de erro e falha sem explicar).
 */
class SafeGoogleAuthPlugin extends GoogleCloudAuthPlugin {
  declare auth: AuthInternals;
  async fetchData(url: string, options: RequestInit) {
    const auth = this.auth;
    if (auth.sessionToken === null && !auth.isMapTilesSession) {
      const u = new URL(url);
      u.searchParams.set("key", auth.apiToken);
      const res = await fetch(u, options);
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || json.error) throw new GoogleApiError(res.status, json?.error ?? null);
      auth.sessionToken = findSession(json.root);
      return json;
    }
    const base = GoogleCloudAuthPlugin.prototype as unknown as { fetchData: (u: string, o: RequestInit) => Promise<unknown> };
    const res = (await base.fetchData.call(this, url, options)) as Response;
    if (res instanceof Response && !res.ok && res.status !== 404) {
      const body = await res
        .clone()
        .json()
        .catch(() => null);
      throw new GoogleApiError(res.status, body?.error ?? null);
    }
    return res;
  }
}

// o three r187 já embute o decodificador Draco (WASM, com fallback JS) no build
const dracoLoader = new DRACOLoader();

export interface TilesLayerEvents {
  onError?: (info: TilesErrorInfo, fatal: boolean) => void;
  onRootLoaded?: () => void;
}

export class TilesLayer {
  tiles: TilesRenderer | null = null;
  source: TilesSource | null = null;
  rootLoaded = false;
  private region: SphereRegion | null = null;
  private regionPlugin: LoadRegionPlugin | null = null;
  private ray = new Raycaster();
  private hits: Intersection<Object3D>[] = [];
  private tmp = new Vector3();
  private tileErrors = 0;

  constructor(
    private scene: Scene,
    private camera: Camera,
    private renderer: WebGLRenderer,
    private frame: GeoFrame,
    private events: TilesLayerEvents,
  ) {
    (this.ray as Raycaster & { firstHitOnly?: boolean }).firstHitOnly = true;
  }

  load(source: TilesSource, q: QualityPreset) {
    this.dispose();
    this.source = source;
    this.rootLoaded = false;
    this.tileErrors = 0;
    const tiles = source.kind === "google" ? new TilesRenderer() : new TilesRenderer(source.url);
    if (source.kind === "google") {
      tiles.registerPlugin(new SafeGoogleAuthPlugin({ apiToken: source.key, autoRefreshToken: true, useRecommendedSettings: true }));
    }
    tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader }));
    tiles.registerPlugin(new TileCompressionPlugin());
    tiles.registerPlugin(new UnloadTilesPlugin());
    if (q.fade) tiles.registerPlugin(new TilesFadePlugin());
    this.region = new SphereRegion({ errorTarget: q.regionError, sphere: new Sphere(new Vector3(), 60) });
    this.regionPlugin = new LoadRegionPlugin();
    tiles.registerPlugin(this.regionPlugin);

    tiles.autoDisableRendererCulling = false;
    tiles.setCamera(this.camera);
    tiles.setResolutionFromRenderer(this.camera, this.renderer);
    tiles.addEventListener("load-root-tileset", () => {
      this.rootLoaded = true;
      this.events.onRootLoaded?.();
    });
    tiles.addEventListener("load-error", (e: { tile: unknown; error: Error; url: string | URL }) => {
      const info = explainGoogleError(e.error, "tiles");
      const isRoot = !this.rootLoaded;
      if (!isRoot) {
        this.tileErrors++;
        // erros esporádicos de um bloco não interrompem o voo; muitos seguidos viram aviso
        if (this.tileErrors % 25 !== 1 && info.code !== "quota") return;
      }
      this.events.onError?.(info, isRoot);
    });
    this.tiles = tiles;
    this.applyQuality(q);
    this.applyFrame();
    this.scene.add(tiles.group);
  }

  applyQuality(q: QualityPreset) {
    const t = this.tiles;
    if (!t) return;
    // o plugin do Google define 20 como padrão; o preset ajusta em torno disso
    t.errorTarget = q.errorTarget;
    t.lruCache.maxBytesSize = q.maxBytes;
    t.lruCache.minBytesSize = q.maxBytes * 0.6;
    t.downloadQueue.maxJobsPerOrigin = q.maxJobs;
    if (this.region) this.region.errorTarget = q.regionError;
  }

  /** Aplica o referencial local (âncora) ao grupo dos blocos 3D. */
  applyFrame() {
    const g = this.tiles?.group;
    if (!g) return;
    this.frame.ecefToLocal.decompose(g.position, g.quaternion, g.scale);
    g.updateMatrixWorld(true);
  }

  /** Garante blocos detalhados ao redor do drone (para o chão e as colisões ficarem precisos). */
  setFocus(p: { x: number; y: number; z: number } | null, radius: number) {
    if (!this.region || !this.regionPlugin) return;
    if (!p) {
      this.regionPlugin.removeRegion(this.region);
      return;
    }
    this.tmp.set(p.x, p.y, p.z).applyMatrix4(this.frame.localToEcef);
    this.region.sphere.center.copy(this.tmp);
    this.region.sphere.radius = radius;
    if (!(this.regionPlugin.hasRegion(this.region) as unknown as boolean)) this.regionPlugin.addRegion(this.region);
  }

  update() {
    const t = this.tiles;
    if (!t) return;
    t.setResolutionFromRenderer(this.camera, this.renderer);
    t.update();
  }

  /** Primeiro ponto atingido por um raio (coordenadas locais). */
  raycast(origin: Vector3, dir: Vector3, far: number): Intersection<Object3D> | null {
    const t = this.tiles;
    if (!t || !t.root) return null;
    this.ray.set(origin, dir);
    this.ray.near = 0;
    this.ray.far = far;
    this.hits.length = 0;
    (t as unknown as { raycast: (r: Raycaster, h: Intersection<Object3D>[]) => void }).raycast(this.ray, this.hits);
    if (!this.hits.length) return null;
    let best = this.hits[0];
    for (const h of this.hits) if (h.distance < best.distance) best = h;
    return best;
  }

  raycaster(): Raycaster {
    return this.ray;
  }

  /** Texto de atribuição dos dados (exigido pelo Google). */
  attributions(): string {
    const t = this.tiles;
    if (!t) return "";
    const list = t.getAttributions();
    return list
      .filter((a) => a.type === "string")
      .map((a) => String(a.value))
      .filter(Boolean)
      .join("; ");
  }

  get loading(): number {
    const t = this.tiles as unknown as { stats?: { queued?: number; downloading?: number; parsing?: number } } | null;
    return (t?.stats?.queued ?? 0) + (t?.stats?.downloading ?? 0) + (t?.stats?.parsing ?? 0);
  }

  get progress(): number {
    return this.tiles?.loadProgress ?? 0;
  }

  get bytes(): number {
    return this.tiles?.lruCache.cachedBytes ?? 0;
  }

  dispose() {
    if (this.tiles) {
      this.scene.remove(this.tiles.group);
      this.tiles.dispose();
    }
    this.tiles = null;
    this.region = null;
    this.regionPlugin = null;
    this.rootLoaded = false;
  }
}
