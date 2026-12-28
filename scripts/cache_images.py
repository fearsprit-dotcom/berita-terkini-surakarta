"""Unduh foto berita, kecilkan, simpan di data/img/ agar halaman cepat dan tidak bergantung pada situs asal."""
import json, os, sys, io, urllib.request
from PIL import Image

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}
W = 720


def main():
    os.makedirs("data/img", exist_ok=True)
    d = json.load(open("data/news.json", encoding="utf8"))
    ok = fail = 0
    keep = set()
    for it in d["items"]:
        src = it.get("img0") or it.get("img")
        if not src:
            continue
        if src.startswith("data/img/"):
            if os.path.exists(src):
                keep.add(src); ok += 1
                continue
            src = it.get("img0")
            if not src:
                it.pop("img", None); continue
        it["img0"] = src
        out = "data/img/%s.jpg" % it["id"]
        try:
            raw = urllib.request.urlopen(urllib.request.Request(src, headers=dict(UA, Referer=it.get("url", ""))), timeout=25).read()
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            if im.width < 120 or im.height < 80:
                raise ValueError("terlalu kecil")
            if im.width > W:
                im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
            im.save(out, "JPEG", quality=74, progressive=True)
            it["img"] = out; keep.add(out); ok += 1
        except Exception as e:
            fail += 1; it.pop("img", None)
            print("gagal", src[:70], str(e)[:40])
    for f in os.listdir("data/img"):
        if "data/img/" + f not in keep:
            os.remove("data/img/" + f)
    json.dump(d, open("data/news.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    open("data/news.js", "w", encoding="utf8").write("window.NEWS_DATA=" + json.dumps(d, ensure_ascii=False) + ";")
    print("foto tersimpan:", ok, "gagal:", fail)


if __name__ == "__main__":
    main()
