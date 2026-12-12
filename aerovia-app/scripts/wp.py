import json,urllib.request,urllib.parse,urllib.error,time,sys
UA={"User-Agent":"AirlineGameDataBot/1.0 (one-off data collection; low rate) python-urllib"}
def api(params,host="en.wikipedia.org",post=False):
    params={**params,"format":"json","formatversion":"2","maxlag":"5"}
    data=urllib.parse.urlencode(params).encode()
    url=f"https://{host}/w/api.php"
    for a in range(10):
        try:
            req=urllib.request.Request(url,data=data,headers=UA) if post else urllib.request.Request(url+"?"+data.decode(),headers=UA)
            r=json.load(urllib.request.urlopen(req,timeout=60)); time.sleep(1.5); return r
        except urllib.error.HTTPError as e:
            if e.code not in (429,503): raise
            ra=e.headers.get("Retry-After")
            w=int(ra) if ra and ra.isdigit() else 10*(a+1)
            print(f"  {e.code}, waiting {w}s",file=sys.stderr); time.sleep(w)
    raise SystemExit("rate limited")
