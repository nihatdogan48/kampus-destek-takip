import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { csvOlustur, TalepDeposu } from "./depo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../public");
const VARSAYILAN_VERI = path.resolve(__dirname, "../data/talepler.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function jsonYanit(res, status, veri) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(veri));
}

const EN_COK_GOVDE_BAYT = 3.5 * 1024 * 1024;

async function govdeOku(req) {
  const parcalar = [];
  let toplam = 0;
  for await (const parca of req) {
    toplam += parca.length;
    if (toplam > EN_COK_GOVDE_BAYT) {
      const hata = new Error("İstek boyutu sınırı aşıldı.");
      hata.status = 413;
      throw hata;
    }
    parcalar.push(parca);
  }
  const metin = Buffer.concat(parcalar).toString("utf8").trim();
  if (!metin) return {};
  try {
    return JSON.parse(metin);
  } catch {
    const hata = new Error("Geçersiz JSON gövdesi.");
    hata.status = 400;
    throw hata;
  }
}

export function sunucuOlustur({ veriDosyasi = VARSAYILAN_VERI, ornekleriYukle = true } = {}) {
  const depo = new TalepDeposu(veriDosyasi, { ornekleriYukle });

  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    const { pathname } = url;

    try {
      if (pathname === "/api/saglik" && req.method === "GET") {
        return jsonYanit(res, 200, { durum: "ok" });
      }

      if (pathname === "/api/ozet" && req.method === "GET") {
        return jsonYanit(res, 200, depo.ozet());
      }

      if (pathname === "/api/talepler/disa-aktar.csv" && req.method === "GET") {
        const talepler = depo.listele({
          durum: url.searchParams.get("durum") || undefined,
          oncelik: url.searchParams.get("oncelik") || undefined,
          bina: url.searchParams.get("bina") || undefined,
          q: url.searchParams.get("q") || undefined,
          sirala: url.searchParams.get("sirala") || undefined,
        });
        const csv = csvOlustur(talepler);
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="ariza-talepleri.csv"',
        });
        return res.end(csv);
      }

      if (pathname === "/api/talepler" && req.method === "GET") {
        const talepler = depo.listele({
          durum: url.searchParams.get("durum") || undefined,
          oncelik: url.searchParams.get("oncelik") || undefined,
          bina: url.searchParams.get("bina") || undefined,
          q: url.searchParams.get("q") || undefined,
          sirala: url.searchParams.get("sirala") || undefined,
        });
        return jsonYanit(res, 200, { talepler });
      }

      if (pathname === "/api/talepler" && req.method === "POST") {
        const govde = await govdeOku(req);
        const olusturulan = depo.ekle(govde);
        return jsonYanit(res, 201, olusturulan);
      }

      const ekYukleEslesme = pathname.match(/^\/api\/talepler\/(\d+)\/ek$/);
      if (ekYukleEslesme && req.method === "POST") {
        const id = Number(ekYukleEslesme[1]);
        const govde = await govdeOku(req);
        const ek = depo.ekEkle(id, govde);
        return jsonYanit(res, 201, ek);
      }

      const ekOkuEslesme = pathname.match(/^\/api\/ekler\/([^/]+)$/);
      if (ekOkuEslesme && req.method === "GET") {
        const bilgi = depo.ekYolu(decodeURIComponent(ekOkuEslesme[1]));
        if (!bilgi) return jsonYanit(res, 404, { hata: "Ek dosya bulunamadı." });
        res.writeHead(200, {
          "Content-Type": bilgi.icerikTipi,
          "X-Content-Type-Options": "nosniff",
        });
        fs.createReadStream(bilgi.tamYol).pipe(res);
        return;
      }

      const tekilEslesme = pathname.match(/^\/api\/talepler\/(\d+)$/);
      if (tekilEslesme && req.method === "GET") {
        const id = Number(tekilEslesme[1]);
        return jsonYanit(res, 200, depo.getir(id));
      }
      if (tekilEslesme && req.method === "PATCH") {
        const id = Number(tekilEslesme[1]);
        const govde = await govdeOku(req);
        const guncel = depo.guncelle(id, govde);
        return jsonYanit(res, 200, guncel);
      }
      if (tekilEslesme && req.method === "DELETE") {
        const id = Number(tekilEslesme[1]);
        depo.sil(id);
        res.writeHead(204);
        return res.end();
      }

      if (req.method === "GET" && !pathname.startsWith("/api/")) {
        const goreli = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
        const hedef = path.resolve(PUBLIC_DIR, goreli);
        if (hedef.startsWith(PUBLIC_DIR) && fs.existsSync(hedef) && fs.statSync(hedef).isFile()) {
          const ext = path.extname(hedef);
          res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
          fs.createReadStream(hedef).pipe(res);
          return;
        }
      }

      return jsonYanit(res, 404, { hata: "İstenen kaynak bulunamadı." });
    } catch (hata) {
      const durum = typeof hata?.status === "number" ? hata.status : 500;
      return jsonYanit(res, durum, { hata: hata?.message ?? "Beklenmeyen sunucu hatası." });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  const sunucu = sunucuOlustur();
  sunucu.listen(port, () => {
    console.log(`Kampüs Destek Takip çalışıyor: http://localhost:${port}`);
  });
}
