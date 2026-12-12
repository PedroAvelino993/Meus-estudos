"""Gera src/data/airports.json.

Fontes:
- OurAirports (domínio público): https://github.com/davidmegginson/ourairports-data (airports.csv)
  -> nome, cidade, país, continente, coordenadas, IATA/ICAO, tipo.
- Wikipédia em inglês (infobox de cada aeroporto, campo "Passengers" + "stat_year"),
  coletado por scripts/pax.py -> pax.json.
Aeroportos sem número publicado recebem uma estimativa marcada (paxEst = 1).
Uso: python3 build_airports.py airports.csv pax.json saida.json
"""
import csv, json, sys, re
src, paxf, out = sys.argv[1:4]
rows = list(csv.DictReader(open(src, encoding="utf-8")))
pax = json.load(open(paxf))
res = []
for r in rows:
    if not r["iata_code"] or r["scheduled_service"] != "yes" or r["type"] not in ("large_airport", "medium_airport"):
        continue
    p = pax.get(r["iata_code"], {})
    n, y = p.get("pax"), p.get("year")
    est = 0
    if n and (y is None or y >= 2012) and 300_000 <= n <= 120_000_000:
        if n < 500_000:
            continue
    else:
        if r["type"] != "large_airport":
            continue
        n, y, est = 2_000_000, None, 1
    name = re.sub(r"\s+", " ", r["name"]).strip()
    res.append({
        "i": r["iata_code"], "c": r["icao_code"] or r["gps_code"] or "", "n": name,
        "m": r["municipality"] or "", "k": r["iso_country"], "t": r["continent"],
        "y": round(float(r["latitude_deg"]), 4), "x": round(float(r["longitude_deg"]), 4),
        "p": n, "py": y, "e": est, "w": p.get("wp") if not est else None,
    })
# IATA duplicados: fica o de maior movimento
seen = {}
for a in res:
    if a["i"] not in seen or a["p"] > seen[a["i"]]["p"]:
        seen[a["i"]] = a
res = sorted(seen.values(), key=lambda a: -a["p"])
json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(res), "aeroportos", sum(a["e"] for a in res), "com estimativa")
