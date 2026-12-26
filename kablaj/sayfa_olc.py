"""Baskı sayfa sayılarını ölçer ve kablaj/sablon/71-sayfa.js dosyasını yeniden yazar (Yazdır menüsündeki "≈ N s." ve set toplamları).

Kullanım (Robot klasöründen):
    python kablaj/uret.py            # önce rehberi üret
    python kablaj/sayfa_olc.py       # ölç, 71-sayfa.js yaz, rehberi yeniden üret
    python kablaj/sayfa_olc.py --tumsuz   # "bütün rehber" PDF'ini atla (en uzun iş; eski sayı korunur)

Ne yapar: tek bir başsız Edge açar, her baskı yolunu (#yazdir/...) varsayılan ayarlarla (kutular boş, kartta çizim yok)
A4 PDF'e basar, PDF'teki sayfa sayısını okur. Bütün iş sırayla yapılır, aynı anda tek tarayıcı; iş bitince tarayıcı kapanır.
Yalnız standart kütüphane. Süre: ≈ 5–10 dakika (180 kadar PDF). Bilgisayar yük altında zorlanıyorsa --tumsuz ile çalıştır.
Kart, föy, parça içeriği ya da yazdir.css değişince yeniden çalıştır; sayılar yazıcıya göre ±1 değişebilir (menü "≈" ile gösterir).
"""
import base64, json, os, re, shutil, socket, struct, subprocess, sys, tempfile, time, urllib.request

KOK = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(KOK, "index.html")
HEDEF = os.path.join(KOK, "sablon", "71-sayfa.js")
PORT = 9417
EDGE_ADAY = [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"]


class WS:
    """En küçük websocket istemcisi (Chrome DevTools Protocol için)."""
    def __init__(self, url):
        hostport, path = url[5:].split("/", 1)
        host, port = hostport.split(":")
        self.s = socket.create_connection((host, int(port)), timeout=120)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(("GET /%s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n" % (path, hostport, key)).encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.s.recv(4096)
        head, self.rest = buf.split(b"\r\n\r\n", 1)
        if b" 101 " not in head.split(b"\r\n")[0]:
            raise RuntimeError("websocket bağlantısı kurulamadı")
        self.id = 0

    def _oku(self, n):
        while len(self.rest) < n:
            d = self.s.recv(1 << 20)
            if not d:
                raise RuntimeError("bağlantı kapandı")
            self.rest += d
        r, self.rest = self.rest[:n], self.rest[n:]
        return r

    def recv(self):
        parca = b""
        while True:
            b1, b2 = self._oku(2)
            n = b2 & 0x7F
            if n == 126:
                n = struct.unpack(">H", self._oku(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._oku(8))[0]
            veri = self._oku(n)
            op = b1 & 0x0F
            if op == 8:
                raise RuntimeError("websocket kapandı")
            if op == 9:
                self._gonder(veri, 10)
                continue
            parca += veri
            if b1 & 0x80:
                return parca.decode("utf-8")

    def _gonder(self, veri, op=1):
        maske = os.urandom(4)
        n = len(veri)
        bas = bytes([0x80 | op])
        bas += bytes([0x80 | n]) if n < 126 else (bytes([0x80 | 126]) + struct.pack(">H", n) if n < 65536 else bytes([0x80 | 127]) + struct.pack(">Q", n))
        self.s.sendall(bas + maske + bytes(b ^ maske[i % 4] for i, b in enumerate(veri)))

    def cmd(self, method, **params):
        self.id += 1
        my = self.id
        self._gonder(json.dumps({"id": my, "method": method, "params": params}).encode())
        while True:
            m = json.loads(self.recv())
            if m.get("id") == my:
                if "error" in m:
                    raise RuntimeError("%s: %s" % (method, m["error"]))
                return m.get("result", {})

    def js(self, ifade):
        r = self.cmd("Runtime.evaluate", expression=ifade, returnByValue=True, awaitPromise=True)
        return r.get("result", {}).get("value")


def sayfa_say(pdf):
    """PDF'teki sayfa sayısı: sayfa ağacının kökündeki /Count (Chromium PDF'i sıkıştırılmamış nesnelerle yazar)."""
    n = len(re.findall(rb"/Type\s*/Page(?![a-zA-Z])", pdf))
    if n:
        return n
    c = re.findall(rb"/Type\s*/Pages\b[^>]*?/Count\s+(\d+)", pdf, re.S) or re.findall(rb"/Count\s+(\d+)", pdf)
    return max(int(x) for x in c) if c else 0


def main():
    tumsuz = "--tumsuz" in sys.argv
    if not os.path.exists(INDEX):
        sys.exit("önce rehberi üret: python kablaj/uret.py")
    edge = next((x for x in EDGE_ADAY if os.path.exists(x)), None)
    if not edge:
        sys.exit("Edge bulunamadı")
    eski = {}
    try:   # --tumsuz ile "tum" eski değeri korunur
        m = re.search(r"window\.L\.BASKI_SAYFA = (\{.*\});", open(HEDEF, encoding="utf-8").read(), re.S)
        eski = json.loads(m.group(1)) if m else {}
    except Exception:
        pass
    prof = tempfile.mkdtemp(prefix="kablaj-olc-")
    p = subprocess.Popen([edge, "--headless=new", "--disable-gpu", "--remote-debugging-port=%d" % PORT, "--user-data-dir=" + prof,
                          "--no-first-run", "--allow-file-access-from-files", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    S = {"asama": {}, "ozet": {}, "kapi": {}, "kart": {}, "parca": {}}
    try:
        h = None
        for _ in range(150):
            try:
                h = [t for t in json.load(urllib.request.urlopen("http://127.0.0.1:%d/json/list" % PORT, timeout=2)) if t.get("type") == "page"]
                if h:
                    break
            except Exception:
                pass
            time.sleep(0.2)
        ws = WS(h[0]["webSocketDebuggerUrl"])
        ws.cmd("Page.enable")
        ws.cmd("Emulation.setDeviceMetricsOverride", width=1100, height=900, deviceScaleFactor=1, mobile=False)
        taban = "file:///" + INDEX.replace("\\", "/") + "?tema=acik#"

        def ac(hs):
            ws.cmd("Page.navigate", url="about:blank")
            time.sleep(0.15)
            ws.cmd("Page.navigate", url=taban + hs)
            for _ in range(200):
                time.sleep(0.15)
                if ws.js("document.documentElement.getAttribute('data-hazir')") == "1":
                    break
            time.sleep(0.5)

        def bas(hs):
            ac(hs)
            pdf = base64.b64decode(ws.cmd("Page.printToPDF", printBackground=False, displayHeaderFooter=False, preferCSSPageSize=True)["data"])
            return sayfa_say(pdf)

        ac("yazdir")
        M = ws.js("JSON.stringify({a:L.M.asamalar.map(function(a){return [a.no,a.kablo_sayisi||0]}),g:L.M.kapilar.map(function(g){return g.no}),"
                  "k:L.M.kablolar.map(function(k){return k.kimlik}),p:L.M.parcalar.map(function(p){return p.ad})})")
        M = json.loads(M)
        isler = []
        for no, ks in M["a"]:
            isler.append(("asama", str(no), "yazdir/asama/%s" % no))
            if ks:
                isler.append(("ozet", str(no), "yazdir/asama/%s/ozet" % no))
        isler += [("kapi", str(g), "yazdir/kapi/%s" % g) for g in M["g"]]
        isler += [("kart", k, "yazdir/kablo/%s" % urllib.request.quote(k)) for k in M["k"]]
        isler += [("parca", x, "yazdir/parca/%s" % urllib.request.quote(x, safe="")) for x in M["p"]]
        isler += [(x, None, "yazdir/" + x) for x in ("kesim", "etiket", "uc", "kurallar")]
        if not tumsuz:
            isler.append(("tum", None, "yazdir/tum"))
        for i, (tur, ad, hs) in enumerate(isler, 1):
            n = bas(hs)
            if ad is None:
                S[tur] = n
            else:
                S[tur][ad] = n
            print("%3d/%d %-8s %-28s %d" % (i, len(isler), tur, ad or "", n), flush=True)
        try:
            ws.cmd("Browser.close")
        except Exception:
            pass
    finally:
        try:
            p.wait(timeout=20)
        except Exception:
            p.kill()
        shutil.rmtree(prof, ignore_errors=True)
    if tumsuz and eski.get("tum"):
        S["tum"] = eski["tum"]
    S["kartToplam"] = sum(S["kart"].values())
    S["tarih"] = time.strftime("%Y-%m-%d")
    bas_ = open(HEDEF, encoding="utf-8").read().split("(function", 1)[0] if os.path.exists(HEDEF) else ""
    open(HEDEF, "w", encoding="utf-8", newline="\n").write(
        bas_ + "(function () {\n  \"use strict\";\n  window.L.BASKI_SAYFA = " + json.dumps(S, ensure_ascii=False, sort_keys=True) + ";\n})();\n")
    print("yazıldı:", HEDEF, "· kart toplamı", S["kartToplam"], "· bütün rehber", S.get("tum"))
    r = subprocess.call([sys.executable, os.path.join(KOK, "uret.py")])
    sys.exit(r)


if __name__ == "__main__":
    main()
