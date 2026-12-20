import { GoogleApiError } from "../engine/TilesLayer";

export interface PlaceSuggestion {
  id: string;
  main: string;
  secondary: string;
  source: "google" | "osm" | "quick" | "recent" | "coords";
  lat?: number;
  lon?: number;
}

export interface PlaceLocation {
  lat: number;
  lon: number;
  name: string;
  address: string;
}

function uuid(): string {
  const c: Crypto = crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  c.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

async function googleJson(res: Response) {
  const body = await res.json().catch(() => null);
  if (!res.ok || !body || body.error) throw new GoogleApiError(res.status, body?.error ?? null);
  return body;
}

/**
 * Places API (New): Autocomplete + Place Details.
 * As requisições de uma busca compartilham um "session token": o Google cobra a sessão
 * (autocompletar + 1 detalhe) e não cada letra digitada. Pedimos só os campos da faixa
 * "Essentials" (localização, endereço, área) para manter o custo baixo.
 */
export class GooglePlaces {
  private session = uuid();

  constructor(private key: string) {}

  async autocomplete(input: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
    const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": this.key },
      body: JSON.stringify({ input, sessionToken: this.session, languageCode: "pt-BR" }),
    });
    const body = (await googleJson(res)) as {
      suggestions?: {
        placePrediction?: {
          placeId: string;
          text?: { text: string };
          structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
        };
      }[];
    };
    return (body.suggestions ?? [])
      .map((s) => s.placePrediction)
      .filter((p): p is NonNullable<typeof p> => !!p && !!p.placeId)
      .map((p) => ({
        id: p.placeId,
        main: p.structuredFormat?.mainText?.text ?? p.text?.text ?? "",
        secondary: p.structuredFormat?.secondaryText?.text ?? "",
        source: "google" as const,
      }));
  }

  async details(s: PlaceSuggestion): Promise<PlaceLocation> {
    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(s.id)}?sessionToken=${this.session}&languageCode=pt-BR`;
    const res = await fetch(url, {
      headers: { "X-Goog-Api-Key": this.key, "X-Goog-FieldMask": "location,formattedAddress" },
    });
    // a sessão termina com o pedido de detalhes; a próxima busca usa outra
    this.session = uuid();
    const body = (await googleJson(res)) as { location?: { latitude: number; longitude: number }; formattedAddress?: string };
    if (!body.location) throw new Error("Lugar sem coordenadas");
    return { lat: body.location.latitude, lon: body.location.longitude, name: s.main, address: body.formattedAddress ?? s.secondary };
  }
}

/**
 * Alternativa gratuita (OpenStreetMap / Nominatim). Pela política de uso do Nominatim,
 * só busca quando o usuário confirma (Enter/botão), nunca a cada letra, e no máximo 1 por segundo.
 */
let lastNominatim = 0;
export async function nominatimSearch(q: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
  const wait = 1100 - (Date.now() - lastNominatim);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastNominatim = Date.now();
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=pt-BR&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  const list = (await res.json()) as { place_id: number; lat: string; lon: string; display_name: string; name?: string }[];
  return list.map((p) => {
    const parts = p.display_name.split(",").map((x) => x.trim());
    return {
      id: `osm-${p.place_id}`,
      main: p.name || parts[0],
      secondary: parts.slice(1, 4).join(", "),
      source: "osm" as const,
      lat: Number(p.lat),
      lon: Number(p.lon),
    };
  });
}

/** "−5.88, −35.17" vira coordenadas diretas. */
export function parseCoords(q: string): PlaceSuggestion | null {
  const m = q.trim().match(/^(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1].replace(",", "."));
  const lon = Number(m[2].replace(",", "."));
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return null;
  return { id: `c-${lat},${lon}`, main: `${lat.toFixed(5)}, ${lon.toFixed(5)}`, secondary: "Coordenadas", source: "coords", lat, lon };
}

/** Atalhos com boa cobertura 3D fotorrealista. */
export const QUICK_PLACES: PlaceSuggestion[] = [
  { id: "q-pontanegra", main: "Praia de Ponta Negra", secondary: "Natal, RN", source: "quick", lat: -5.8806, lon: -35.1747 },
  { id: "q-cristo", main: "Cristo Redentor", secondary: "Rio de Janeiro, RJ", source: "quick", lat: -22.9519, lon: -43.2105 },
  { id: "q-copacabana", main: "Praia de Copacabana", secondary: "Rio de Janeiro, RJ", source: "quick", lat: -22.9711, lon: -43.1822 },
  { id: "q-paulista", main: "Avenida Paulista", secondary: "São Paulo, SP", source: "quick", lat: -23.5614, lon: -46.6559 },
  { id: "q-esplanada", main: "Esplanada dos Ministérios", secondary: "Brasília, DF", source: "quick", lat: -15.7997, lon: -47.8645 },
  { id: "q-timessq", main: "Times Square", secondary: "Nova York, EUA", source: "quick", lat: 40.758, lon: -73.9855 },
  { id: "q-eiffel", main: "Torre Eiffel", secondary: "Paris, França", source: "quick", lat: 48.8584, lon: 2.2945 },
  { id: "q-shibuya", main: "Cruzamento de Shibuya", secondary: "Tóquio, Japão", source: "quick", lat: 35.6595, lon: 139.7005 },
  { id: "q-goldengate", main: "Golden Gate", secondary: "São Francisco, EUA", source: "quick", lat: 37.8199, lon: -122.4783 },
  { id: "q-burj", main: "Burj Khalifa", secondary: "Dubai, Emirados Árabes", source: "quick", lat: 25.1972, lon: 55.2744 },
  { id: "q-coliseu", main: "Coliseu", secondary: "Roma, Itália", source: "quick", lat: 41.8902, lon: 12.4922 },
  { id: "q-opera", main: "Opera House", secondary: "Sydney, Austrália", source: "quick", lat: -33.8568, lon: 151.2153 },
];
