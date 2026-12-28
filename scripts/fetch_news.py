#!/usr/bin/env python3
"""Ambil berita Solo/Surakarta dari Google News RSS, saring, kelompokkan, simpan ke data/news.json.
Hanya pustaka standar Python. Jalankan: python3 scripts/fetch_news.py"""
import hashlib, json, re, sys, html, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "news.json"
CFG = json.loads((ROOT / "sources.json").read_text(encoding="utf8"))
UA = {"User-Agent": "Mozilla/5.0 (compatible; BeritaTerkiniSurakarta/1.0)"}
KEEP_DAYS = 5
MAX_ITEMS = 450

SOLO_RE = re.compile(r"\b(solo|surakarta|soloraya|solo raya|banjarsari|laweyan|serengan|pasar kliwon|jebres|keraton solo|kasunanan|mangkunegaran|manahan|pasar gede|pasar klewer|slamet riyadi|gibran|respati ardi|polresta surakarta|pemkot surakarta|pemkot solo)\b", re.I)
RAYA_RE = re.compile(r"\b(sukoharjo|karanganyar|sragen|klaten|boyolali|wonogiri)\b", re.I)
JUNK_RE = re.compile(r"(kumpulan berita|berita dan informasi|terkini dan terbaru hari ini|koran solopos|^indeks|berita terkini hari ini|halaman \d+|^smartfm|lirik lagu)", re.I)
KEC = {"Banjarsari": r"banjarsari|manahan|mojosongo|nusukan|kestalan|keprabon|timuran|punggawan|setabelan|ketelan|kadipiro|gilingan|sumber", "Laweyan": r"laweyan|kerten|jajar|karangasem|sondakan|pajang|bumi|panularan|purwosari|laweyan", "Serengan": r"serengan|danukusuman|kratonan|joyotakan|jayengan|tipes|kemlayan|serengan", "Pasar Kliwon": r"pasar kliwon|kauman|baluwarti|kampung baru|gajahan|joyosuran|semanggi|sangkrah|kedung lumbu|pasar klewer|keraton", "Jebres": r"jebres|jebres|pucangsawit|sudiroprajan|tegalharjo|kepatihan|jagalan|gandekan|purwodiningratan|mojosongo|ngoresan|sewu|balekambang"}
CATS = [
 ("Kriminal", r"polisi|polresta|tersangka|ditangkap|pencurian|curanmor|begal|narkoba|sabu|pembunuhan|penganiayaan|korban|tewas|meninggal|penipuan|judi|jambret|ditahan|pelaku|kejari|vonis|sidang|ops lilin|tribrata"),
 ("Lalu Lintas", r"kecelakaan|lalu lintas|macet|laka|tabrak|jalan raya|jalan ditutup|rekayasa lalu|tol|stasiun|kereta|bus|bst|batik solo trans|bandara adi soemarmo|parkir|arus mudik|nataru"),
 ("Bencana & Cuaca", r"banjir|longsor|kebakaran|hujan|cuaca|bmkg|angin|puting beliung|gempa|bencana|bpbd|damkar|pemadam|api melahap|evakuasi"),
 ("Pemkot & Politik", r"pemkot|wali kota|walikota|respati|gibran|dprd|pemerintah kota|perda|apbd|kebijakan|asn|pilkada|partai|bupati|gubernur|luthfi|sekda"),
 ("Ekonomi", r"harga|umkm|pasar|pedagang|inflasi|ekonomi|investasi|bank|pajak|ump|upah|wisatawan|okupansi|hotel|bisnis|rupiah|sembako|bansos|pkl|pgs|bst "),
 ("Budaya & Wisata", r"budaya|keraton|mangkunegaran|batik|wayang|festival|solo menari|sriwedari|seni|kuliner|wisata|libur|konser|pameran|tradisi|kirab|sekaten|imlek|natal|gereja|masjid|ramadan|sedekah"),
 ("Olahraga", r"persis|liga|stadion|manahan|pertandingan|gol|atlet|porprov|turnamen|bulutangkis|sepak|futsal|marathon|lari|skor"),
 ("Pendidikan", r"sekolah|siswa|mahasiswa|uns|ums|isi surakarta|kampus|guru|sd |smp |sma |ppdb|spmb|beasiswa|wisuda|ukm|pelajar|kuliah|universitas"),
 ("Kesehatan", r"rumah sakit|rsud|puskesmas|dinkes|kesehatan|stunting|demam|dbd|vaksin|obat|dokter|gizi|mbg|keracunan|penyakit|imunisasi"),
]
CAT_RE = [(n, re.compile(r"(?<![a-z])(" + p.replace("|", "|") + r")(?![a-z])", re.I)) for n, p in CATS]
KEC_RE = [(n, re.compile(r"\b(" + p + r")\b", re.I)) for n, p in KEC.items()]
STRICT = set(CFG["strict_local_domains"])
PL = json.loads((ROOT / "places.json").read_text(encoding="utf8"))
PLACE_RE = []
for _p in PL["places"]:
    _a = sorted(set(_p["aliases"]) | {_p["name"]}, key=len, reverse=True)
    PLACE_RE.append((_p, re.compile(r"(?<![A-Za-z])(" + "|".join(re.escape(x) for x in _a) + r")(?![A-Za-z])", re.I)))
TOPIC_RE = [(t["name"], re.compile(r"(?<![a-z])(" + t["re"] + r")(?![a-z])", re.I)) for t in PL["topics"]]
STOP = set("yang dan di ke dari untuk pada dengan ini itu akan telah sudah juga atau saat usai kota solo surakarta jadi bisa tak tidak ada oleh dalam sebagai hingga setelah warga".split())


def fetch(q):
    url = "https://news.google.com/rss/search?q=" + urllib.parse.quote(q) + "&hl=id&gl=ID&ceid=ID:id"
    for attempt in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode("utf8", "replace")
        except Exception as e:
            print("  retry", q, e, file=sys.stderr); time.sleep(2 + attempt * 2)
    return ""


def tokens(t):
    return {w for w in re.findall(r"[a-z0-9]{3,}", t.lower()) if w not in STOP}


def parse(xml):
    items = []
    for m in re.finditer(r"<item>(.*?)</item>", xml, re.S):
        b = m.group(1)
        g = lambda tag: (re.search(r"<%s[^>]*>(.*?)</%s>" % (tag, tag), b, re.S) or [None, ""])[1]
        title = html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", g("title"))).strip()
        src_m = re.search(r'<source url="([^"]+)">(.*?)</source>', b, re.S)
        if not src_m: continue
        domain = re.sub(r"^https?://(www\.)?", "", src_m.group(1)).strip("/")
        source = html.unescape(src_m.group(2)).strip()
        link = html.unescape(g("link")).strip()
        try: pub = parsedate_to_datetime(g("pubDate")).astimezone(timezone.utc)
        except Exception: continue
        suffix = " - " + source
        if title.endswith(suffix): title = title[: -len(suffix)].rstrip()
        items.append({"title": title, "source": source, "domain": domain, "url": link, "published": pub.strftime("%Y-%m-%dT%H:%M:%SZ")})
    return items


def classify(it):
    t = it["title"]
    it["cat"] = next((n for n, r in CAT_RE if r.search(t)), "Umum")
    it["kec"] = next((n for n, r in KEC_RE if r.search(t)), "")
    places = [p for p, r in PLACE_RE if r.search(t)]
    it["places"] = [p["name"] for p in places][:3]
    if not it["kec"]:
        it["kec"] = next((p["kec"] for p in places if p["kec"]), "")
    it["topics"] = [n for n, r in TOPIC_RE if r.search(t)][:3]
    if SOLO_RE.search(t) or places: it["scope"] = "kota"
    elif RAYA_RE.search(t): it["scope"] = "raya"
    else: it["scope"] = None
    return it


UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
OG_RE = re.compile(r'<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["\'][^>]*>', re.I)

def real_url(u):
    """Tautan Google News -> alamat berita asli (lewat batchexecute)."""
    if "news.google.com/rss/articles/" not in u: return u
    gid = u.split("/articles/")[1].split("?")[0]
    h = urllib.request.urlopen(urllib.request.Request("https://news.google.com/articles/" + gid, headers=UA), timeout=20).read().decode("utf8", "ignore")
    sg = re.search(r'data-n-a-sg="([^"]+)"', h); ts = re.search(r'data-n-a-ts="([^"]+)"', h)
    if not (sg and ts): return ""
    inner = json.dumps(["garturlreq", [["X", "X", ["X", "X"], None, None, 1, 1, "US:en", None, 1, None, None, None, None, None, 0, 1], "X", "X", 1, [1, 1, 1], 1, 1, None, 0, 0, None, 0], gid, int(ts.group(1)), sg.group(1)])
    body = "f.req=" + urllib.parse.quote(json.dumps([[["Fbv4je", inner, None, "generic"]]]))
    r = urllib.request.urlopen(urllib.request.Request("https://news.google.com/_/DotsSplashUi/data/batchexecute", data=body.encode(), headers={**UA, "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"}), timeout=20).read().decode("utf8", "ignore")
    m = re.search(r'\\"(https?://[^"\\]+)\\"', r)
    return m.group(1) if m else ""

def page_meta(u):
    h = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20).read(500000).decode("utf8", "ignore")
    img = ""
    for tag in OG_RE.findall(h):
        m = re.search(r'content=["\']([^"\']+)["\']', tag)
        if m:
            c = urllib.parse.urljoin(u, html.unescape(m.group(1)))
            if c.startswith("http") and not re.search(r"logo|favicon|default|placeholder|no-?image", c, re.I): img = c; break
    d = re.search(r'<meta[^>]+(?:property|name)=["\'](?:og:description|description)["\'][^>]*content=["\']([^"\']+)["\']', h, re.I)
    return img, clean_desc(d.group(1) if d else "")

def clean_desc(t, n=380):
    t = re.sub(r"<[^>]+>", " ", html.unescape(t or ""))
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"\s*\[?(?:&hellip;|…|\.\.\.)\]?$", "", t)
    if len(t) > n: t = t[:n].rsplit(" ", 1)[0] + "..."
    return t

def parse_direct(xml):
    """RSS WordPress milik media lokal: foto diambil dari isi artikel, tanpa Google."""
    ch = (re.search(r"<title>(.*?)</title>", xml, re.S) or [None, ""])[1]
    source = html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", ch)).strip()
    items = []
    for m in re.finditer(r"<item>(.*?)</item>", xml, re.S):
        b = m.group(1)
        g = lambda tag: (re.search(r"<%s[^>]*>(.*?)</%s>" % (tag, tag), b, re.S) or [None, ""])[1]
        title = html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", g("title"))).strip()
        link = html.unescape(g("link")).strip()
        try: pub = parsedate_to_datetime(g("pubDate")).astimezone(timezone.utc)
        except Exception: continue
        body = html.unescape(g("content:encoded"))
        im = re.search(r'<img[^>]+src=["\'](https?://[^"\']+)["\']', body) or re.search(r'<(?:enclosure|media:content)[^>]+url=["\']([^"\']+)["\']', b)
        paras = re.findall(r"<p>(.*?)</p>", body, re.S)
        desc = clean_desc(" ".join(paras[:2]) or g("description"))
        domain = re.sub(r"^https?://(www\.)?", "", link).split("/")[0]
        items.append({"title": title, "source": source, "domain": domain, "url": link, "published": pub.strftime("%Y-%m-%dT%H:%M:%SZ"), "img": im.group(1) if im else "", "desc": desc, "src": link})
    return items

def enrich(items, limit=120):
    """Ambil foto utama dan kutipan awal tiap berita dari halaman aslinya. Hasil disimpan di item, jadi tidak diulang."""
    todo = [i for i in items if (not i.get("img") or not i.get("desc")) and i.get("tries", 0) < 3]
    todo.sort(key=lambda i: 0 if i.get("src") else 1)
    blocked = False; done = 0
    for it in todo:
        if done >= limit: break
        if not it.get("src") and blocked: continue
        try:
            real = it.get("src") or real_url(it["url"])
            if not real: raise ValueError("tautan asli tidak ditemukan")
            it["src"] = real
            img, desc = page_meta(real)
            it["img"] = img or it.get("img", ""); it["desc"] = it.get("desc") or desc
            if not it["img"]: it["tries"] = it.get("tries", 0) + 1
        except Exception as e:
            if "429" in str(e) and "google" in str(e).lower() or "429" in str(e) and not it.get("src"):
                blocked = True; print("  Google membatasi, lewati berita Google"); continue
            it["tries"] = it.get("tries", 0) + 1
            print("  foto gagal:", str(e)[:60])
        done += 1; time.sleep(0.8)

def save_weather():
    import json, datetime
    url = ("https://api.open-meteo.com/v1/forecast?latitude=-7.5666&longitude=110.8167&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=5")
    try:
        d = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=20).read().decode("utf8"))
    except Exception as e:
        print("cuaca gagal:", e); return
    d["saved"] = datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
    open("data/weather.json", "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False))
    open("data/weather.js", "w", encoding="utf8").write("window.WEATHER_DATA=" + json.dumps(d, ensure_ascii=False) + ";")


def main():
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(days=KEEP_DAYS)
    raw = []
    qs = list(CFG["queries"])
    names = []
    for _p in PL["places"]:
        names += [a for a in _p["aliases"] if len(a) > 4][:2]
    for i in range(0, len(names), 6):
        qs.append(" OR ".join('"%s"' % n for n in names[i:i + 6]) + " when:2d")
    empty = 0
    for q in qs:
        got = parse(fetch(q)); raw += got; time.sleep(0.6)
        empty = 0 if got else empty + 1
        if empty >= 3: print("  Google News membatasi, lewati sisa kueri", file=sys.stderr); break
    for base in CFG.get("direct_feeds", []):
        for pg in (1, 2, 3):
            try:
                x = urllib.request.urlopen(urllib.request.Request(base + ("?paged=%d" % pg if pg > 1 else ""), headers=UA), timeout=30).read().decode("utf8", "replace")
                raw += parse_direct(x)
            except Exception as e: print("  feed gagal", base, pg, str(e)[:50], file=sys.stderr); break
            time.sleep(0.8)
    old = []
    if OUT.exists():
        try: old = json.loads(OUT.read_text(encoding="utf8")).get("items", [])
        except Exception: pass
    by_url = {}
    for it in old + raw:
        it.pop("also", None); it.pop("hot", None); it.pop("id", None)
        by_url[it["title"].lower()[:90] + it["domain"]] = it
    items = []
    for it in by_url.values():
        if JUNK_RE.search(it["title"]) or len(it["title"]) < 25: continue
        if it["domain"] in CFG["block_domains"]: continue
        if datetime.strptime(it["published"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc) < cutoff: continue
        classify(it)
        if not it["scope"] and it.get("src") and it["url"] == it["src"]: it["scope"] = "raya"
        if not it["scope"]: continue
        it["strict"] = it["domain"] in STRICT
        items.append(it)
    items.sort(key=lambda x: x["published"], reverse=True)
    # kelompokkan berita yang sama dari banyak media -> 'hot'
    toks = [tokens(i["title"]) for i in items]
    used = [False] * len(items); out = []
    for i, it in enumerate(items):
        if used[i]: continue
        used[i] = True; group = [it]
        for j in range(i + 1, len(items)):
            if used[j]: continue
            a, b = toks[i], toks[j]
            if a and b and len(a & b) / len(a | b) >= 0.5:
                used[j] = True; group.append(items[j])
        it["also"] = [{"source": g["source"], "url": g["url"]} for g in group[1:] if g["domain"] != it["domain"]][:6]
        it["hot"] = 1 + len({g["domain"] for g in group[1:]})
        it["id"] = hashlib.sha1((it["domain"] + it["title"]).encode("utf8")).hexdigest()[:10]
        out.append(it)
    out = out[:MAX_ITEMS]
    enrich(out)
    OUT.write_text(json.dumps({"updated": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "count": len(out), "items": out}, ensure_ascii=False, indent=1), encoding="utf8")
    (ROOT / "data" / "news.js").write_text("window.NEWS_DATA=" + OUT.read_text(encoding="utf8") + ";", encoding="utf8")
    print("OK", len(out), "item,", sum(1 for i in out if i.get("img")), "berfoto,", sum(1 for i in out if i['scope']=='kota'), "kota")

if __name__ == "__main__":
    main()
    save_weather()
