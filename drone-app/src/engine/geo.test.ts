import { describe, expect, it } from "vitest";
import { GeoFrame, haversine } from "./geo";

describe("GeoFrame", () => {
  const f = new GeoFrame().set(-5.8806, -35.1747, 0); // Ponta Negra, Natal

  it("a origem é a própria âncora", () => {
    const ll = f.toLatLon({ x: 0, y: 0, z: 0 });
    expect(ll.lat).toBeCloseTo(-5.8806, 6);
    expect(ll.lon).toBeCloseTo(-35.1747, 6);
    expect(ll.height).toBeCloseTo(0, 3);
  });

  it("eixos: −z é norte, +x é leste, +y é para cima", () => {
    const n = f.toLatLon({ x: 0, y: 0, z: -1000 });
    expect(n.lat).toBeGreaterThan(-5.8806);
    expect(n.lon).toBeCloseTo(-35.1747, 4);
    const e = f.toLatLon({ x: 1000, y: 0, z: 0 });
    expect(e.lon).toBeGreaterThan(-35.1747);
    expect(haversine(-5.8806, -35.1747, e.lat, e.lon)).toBeCloseTo(1000, -1);
    const u = f.toLatLon({ x: 0, y: 120, z: 0 });
    expect(u.height).toBeCloseTo(120, 3);
  });

  it("ida e volta lat/lon ↔ local", () => {
    const p = f.fromLatLon(-5.87, -35.18, 50);
    const ll = f.toLatLon(p);
    expect(ll.lat).toBeCloseTo(-5.87, 8);
    expect(ll.lon).toBeCloseTo(-35.18, 8);
    expect(ll.height).toBeCloseTo(50, 4);
  });

  it("reancoragem preserva a posição geográfica", () => {
    const g = new GeoFrame().set(-5.85, -35.2, 0);
    const p = f.fromLatLon(-5.86, -35.19, 30);
    const q = p.clone().applyMatrix4(f.transferTo(g));
    const ll = g.toLatLon(q);
    expect(ll.lat).toBeCloseTo(-5.86, 8);
    expect(ll.lon).toBeCloseTo(-35.19, 8);
  });
});
