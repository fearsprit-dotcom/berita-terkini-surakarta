"""Ambil data pasar dunia (indeks, saham besar, kripto, kurs, emas) ke data/market.json dan data/market.js.
Hanya informasi, bukan saran investasi. Sumber: Yahoo Finance dan CoinGecko."""
import json, sys, time, datetime, urllib.request, urllib.parse, http.cookiejar

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}

INDEKS = [("^GSPC", "S&P 500"), ("^IXIC", "Nasdaq"), ("^DJI", "Dow Jones"), ("^N225", "Nikkei 225"), ("^HSI", "Hang Seng"),
          ("^FTSE", "FTSE 100"), ("^GDAXI", "DAX"), ("^JKSE", "IHSG")]
SAHAM = [("NVDA", "Nvidia"), ("MSFT", "Microsoft"), ("AAPL", "Apple"), ("GOOGL", "Alphabet"), ("AMZN", "Amazon"), ("META", "Meta"),
         ("TSM", "TSMC"), ("TSLA", "Tesla"), ("BBCA.JK", "BCA"), ("BBRI.JK", "BRI")]
KOMODITAS = [("GC=F", "Emas (USD/oz)"), ("CL=F", "Minyak WTI"), ("USDIDR=X", "USD/IDR"), ("EURUSD=X", "EUR/USD")]


def get(url, opener=None, timeout=25):
    req = urllib.request.Request(url, headers=UA)
    return (opener.open(req, timeout=timeout) if opener else urllib.request.urlopen(req, timeout=timeout)).read().decode("utf8")


def yahoo(symbols):
    for k in range(4):
        r = yahoo1(symbols)
        if r: return r
        time.sleep(8 * (k + 1))
    return {}


def yahoo1(symbols):
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    try:
        try: get("https://fc.yahoo.com", op)
        except Exception: pass
        crumb = get("https://query1.finance.yahoo.com/v1/test/getcrumb", op).strip()
        url = "https://query1.finance.yahoo.com/v7/finance/quote?symbols=%s&crumb=%s" % (urllib.parse.quote(",".join(symbols)), urllib.parse.quote(crumb))
        res = json.loads(get(url, op))["quoteResponse"]["result"]
        return {r["symbol"]: r for r in res}
    except Exception as e:
        print("quote gagal:", e); return {}


def chart(sym):
    try:
        r = json.loads(get("https://query1.finance.yahoo.com/v8/finance/chart/%s?range=5d&interval=1d" % urllib.parse.quote(sym)))["chart"]["result"][0]
        m = r["meta"]; cl = [x for x in r["indicators"]["quote"][0]["close"] if x is not None]
        p = m.get("regularMarketPrice"); prev = cl[-2] if len(cl) >= 2 and abs(cl[-1] - p) < 1e-6 * max(1, abs(p)) + 1e-9 else (cl[-1] if cl else None)
        return {"regularMarketPrice": p, "regularMarketChangePercent": (p - prev) / prev * 100 if p and prev else None, "currency": m.get("currency")}
    except Exception as e:
        print("chart gagal", sym, e); return {}


def rows(lst, q):
    out = []
    for sym, name in lst:
        r = q.get(sym) or chart(sym)
        if not r or r.get("regularMarketPrice") is None:
            continue
        out.append({"s": sym, "n": name, "p": r.get("regularMarketPrice"), "c": r.get("regularMarketChangePercent"),
                    "m": r.get("marketCap"), "cur": r.get("currency")})
    return out


def main():
    allsym = [s for s, _ in INDEKS + SAHAM + KOMODITAS]
    q = yahoo(allsym)
    d = {"saved": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
         "indeks": rows(INDEKS, q), "saham": rows(SAHAM, q), "lain": rows(KOMODITAS, q), "kripto": []}
    try:
        for c in json.loads(get("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=8&page=1&price_change_percentage=24h")):
            d["kripto"].append({"s": c["symbol"].upper(), "n": c["name"], "p": c["current_price"], "c": c.get("price_change_percentage_24h"), "m": c["market_cap"], "cur": "USD"})
    except Exception as e:
        print("kripto gagal:", e)
    if sum(len(d[k]) for k in ("indeks", "saham", "kripto", "lain")) < 5:
        print("data terlalu sedikit; data lama dipertahankan"); return 1
    json.dump(d, open("data/market.json", "w", encoding="utf8"), ensure_ascii=False)
    open("data/market.js", "w", encoding="utf8").write("window.MARKET_DATA=" + json.dumps(d, ensure_ascii=False) + ";")
    print({k: len(v) for k, v in d.items() if isinstance(v, list)})
    return 0


if __name__ == "__main__":
    sys.exit(main())
