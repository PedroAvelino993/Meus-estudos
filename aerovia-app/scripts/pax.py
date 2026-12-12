import sys,csv,json,re,os,urllib.parse
sys.path.insert(0,'.')
from wp import api
rows=list(csv.DictReader(open("airports.csv")))
sel=[r for r in rows if r["iata_code"] and r["scheduled_service"]=="yes" and r["type"] in("large_airport","medium_airport") and r["wikipedia_link"]]
def title(link):
    m=re.match(r"https?://(\w+)\.wikipedia\.org/wiki/(.+)",link)
    return (m.group(1),urllib.parse.unquote(m.group(2)).replace("_"," ")) if m else (None,None)
out=json.load(open("pax.json")) if os.path.exists("pax.json") else {}
todo=[]
for r in sel:
    lang,t=title(r["wikipedia_link"])
    if lang=="en" and r["iata_code"] not in out: todo.append((r["iata_code"],t))
print("todo",len(todo),file=sys.stderr)
def parse(c):
    year=re.search(r"\|\s*stat[_-]year\s*=\s*(\d{4})",c)
    pax=None
    for m in re.finditer(r"\|\s*stat(\d)[_-]header\s*=\s*([^\n|]*)",c):
        if re.search(r"passeng",m.group(2),re.I):
            d=re.search(r"\|\s*stat"+m.group(1)+r"[_-]data\s*=\s*([^\n]*)",c)
            if d:
                num=re.search(r"(\d{1,3}(?:[,.\s]\d{3})+|\d{4,})",d.group(1))
                if num: pax=int(re.sub(r"[,.\s]","",num.group(1)))
            break
    return pax,(int(year.group(1)) if year else None)
for i in range(0,len(todo),50):
    chunk=todo[i:i+50]
    r=api({"action":"query","prop":"revisions","rvprop":"content","rvslots":"main","rvsection":"0","titles":"|".join(t for _,t in chunk),"redirects":1},post=True)
    q=r["query"]; norm={x["from"]:x["to"] for x in q.get("normalized",[])}; red={x["from"]:x["to"] for x in q.get("redirects",[])}
    pages={p["title"]:p for p in q["pages"]}
    for iata,t in chunk:
        tt=norm.get(t,t); tt=red.get(tt,tt)
        p=pages.get(tt)
        if not p or "revisions" not in p: out[iata]={"pax":None,"year":None,"wp":t}; continue
        c=p["revisions"][0]["slots"]["main"]["content"]
        pax,yr=parse(c); out[iata]={"pax":pax,"year":yr,"wp":tt}
    json.dump(out,open("pax.json","w"))
    print(i+50,"done",sum(1 for v in out.values() if v["pax"]),file=sys.stderr)
