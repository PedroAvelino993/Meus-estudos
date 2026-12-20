import { Matrix4, Vector3 } from "three";
import { WGS84_ELLIPSOID } from "3d-tiles-renderer";

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

/** Leva eixos locais do Three (x=leste, y=cima, z=sul) para ENU (x=leste, y=norte, z=cima). */
const THREE_TO_ENU = new Matrix4().makeBasis(new Vector3(1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, -1, 0));

/**
 * Referencial local plano centrado num ponto da Terra (âncora).
 * As coordenadas da Terra (ECEF) têm milhões de metros; trabalhar perto da origem
 * evita erros de precisão na física e na câmera. Quando o drone se afasta muito,
 * a âncora é trocada (reancoragem).
 */
export class GeoFrame {
  latDeg = 0;
  lonDeg = 0;
  height = 0;
  readonly localToEcef = new Matrix4();
  readonly ecefToLocal = new Matrix4();
  private tmp = new Vector3();
  private cart = { lat: 0, lon: 0, height: 0 };

  set(latDeg: number, lonDeg: number, height = 0) {
    this.latDeg = latDeg;
    this.lonDeg = lonDeg;
    this.height = height;
    WGS84_ELLIPSOID.getEastNorthUpFrame(latDeg * D2R, lonDeg * D2R, height, this.localToEcef);
    this.localToEcef.multiply(THREE_TO_ENU);
    this.ecefToLocal.copy(this.localToEcef).invert();
    return this;
  }

  /** Converte um ponto local em latitude/longitude (graus) e altura elipsoidal (m). */
  toLatLon(p: { x: number; y: number; z: number }) {
    this.tmp.set(p.x, p.y, p.z).applyMatrix4(this.localToEcef);
    WGS84_ELLIPSOID.getPositionToCartographic(this.tmp, this.cart);
    return { lat: this.cart.lat * R2D, lon: this.cart.lon * R2D, height: this.cart.height };
  }

  /** Converte latitude/longitude (graus) e altura elipsoidal em ponto local. */
  fromLatLon(latDeg: number, lonDeg: number, height: number, target = new Vector3()) {
    WGS84_ELLIPSOID.getCartographicToPosition(latDeg * D2R, lonDeg * D2R, height, target);
    return target.applyMatrix4(this.ecefToLocal);
  }

  /** Matriz que leva coordenadas locais deste referencial para as de outro. */
  transferTo(other: GeoFrame, target = new Matrix4()) {
    return target.multiplyMatrices(other.ecefToLocal, this.localToEcef);
  }
}

/** Distância em metros entre dois pontos geográficos (haversine). */
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371008.8;
  const dLat = (lat2 - lat1) * D2R;
  const dLon = (lon2 - lon1) * D2R;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function formatLatLon(lat: number, lon: number) {
  const f = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(5)}° ${v >= 0 ? pos : neg}`;
  return `${f(lat, "N", "S")}  ${f(lon, "L", "O")}`;
}
