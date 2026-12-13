import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";

import { sunucuOlustur } from "../src/server.js";

function geciciVeriYolu() {
  const dizin = fs.mkdtempSync(path.join(os.tmpdir(), "kampus-destek-"));
  return { dizin, dosya: path.join(dizin, "talepler.json") };
}

describe("Görev #1: Yeni arıza talebi oluşturma ve listeleme", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("POST /api/talepler yeni kaydı 201 ile oluşturur ve GET /api/talepler en yeniden eskiye listeler", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: false });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      const r1 = await fetch(`${taban}/api/talepler`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baslik: "Projeksiyon lambası arızalı",
          bina: "Mühendislik A Blok",
          oda: "D-105",
          oncelik: "yuksek",
          aciklama: "Görüntü çok soluk.",
        }),
      });
      assert.equal(r1.status, 201);
      const t1 = await r1.json();
      assert.equal(t1.id, 1);
      assert.equal(t1.durum, "acik");

      const r2 = await fetch(`${taban}/api/talepler`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baslik: "Klavye tuşu eksik",
          bina: "Bilgisayar Laboratuvarı",
          oda: "LAB-201",
          oncelik: "dusuk",
        }),
      });
      assert.equal(r2.status, 201);

      const liste = await (await fetch(`${taban}/api/talepler`)).json();
      assert.equal(liste.talepler.length, 2);
      assert.equal(liste.talepler[0].id, 2);
      assert.equal(liste.talepler[1].id, 1);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });

  it("zorunlu alanlar eksikse 400 döner", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: false });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();

    try {
      const r = await fetch(`http://127.0.0.1:${port}/api/talepler`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baslik: "Ab", bina: "", oda: "" }),
      });
      assert.equal(r.status, 400);
      const veri = await r.json();
      assert.match(veri.hata, /Başlık/);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #2: Talep durumu güncelleme, çözüm notu ve filtreleme", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("PATCH /api/talepler/:id durumu ve çözüm notunu günceller; geçersiz durum 400, olmayan kayıt 404 döner", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      const rOk = await fetch(`${taban}/api/talepler/1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durum: "cozuldu", cozumNotu: "HDMI kablosu yenilendi." }),
      });
      assert.equal(rOk.status, 200);
      const guncel = await rOk.json();
      assert.equal(guncel.durum, "cozuldu");
      assert.equal(guncel.cozumNotu, "HDMI kablosu yenilendi.");

      const rBad = await fetch(`${taban}/api/talepler/1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durum: "gecersiz" }),
      });
      assert.equal(rBad.status, 400);

      const rNotFound = await fetch(`${taban}/api/talepler/999`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durum: "cozuldu" }),
      });
      assert.equal(rNotFound.status, 404);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });

  it("GET /api/talepler durum, öncelik ve bina sorgularıyla listeyi filtreler", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      const r1 = await (await fetch(`${taban}/api/talepler?durum=inceleniyor`)).json();
      assert.equal(r1.talepler.length, 1);
      assert.equal(r1.talepler[0].id, 2);

      const r2 = await (await fetch(`${taban}/api/talepler?oncelik=yuksek&bina=mühendislik`)).json();
      assert.equal(r2.talepler.length, 1);
      assert.equal(r2.talepler[0].id, 1);

      const r3 = await (await fetch(`${taban}/api/talepler?durum=cozuldu`)).json();
      assert.equal(r3.talepler.length, 0);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #3: Özet istatistik kartları (Açık / İnceleniyor / Çözüldü)", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("GET /api/ozet durum ve öncelik sayılarını döner; ekleme ve güncelleme sonrası anında güncellenir", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      const ilk = await (await fetch(`${taban}/api/ozet`)).json();
      assert.equal(ilk.toplam, 2);
      assert.deepEqual(ilk.durumlar, { acik: 1, inceleniyor: 1, cozuldu: 0 });
      assert.deepEqual(ilk.oncelikler, { yuksek: 1, orta: 1, dusuk: 0 });

      await fetch(`${taban}/api/talepler`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baslik: "Klima soğutmuyor", bina: "C Blok", oda: "C-102", oncelik: "dusuk" }),
      });
      await fetch(`${taban}/api/talepler/1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durum: "cozuldu", cozumNotu: "Tamamlandı" }),
      });

      const sonra = await (await fetch(`${taban}/api/ozet`)).json();
      assert.equal(sonra.toplam, 3);
      assert.deepEqual(sonra.durumlar, { acik: 1, inceleniyor: 1, cozuldu: 1 });
      assert.deepEqual(sonra.oncelikler, { yuksek: 1, orta: 1, dusuk: 1 });
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #4: Arıza taleplerinde metin arama", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("GET /api/talepler?q=... başlık, oda ve açıklamada büyük/küçük harf duyarsız arama yapar", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      const basliktan = await (await fetch(`${taban}/api/talepler?q=PROJEKSİYON`)).json();
      assert.equal(basliktan.talepler.length, 1);
      assert.equal(basliktan.talepler[0].id, 1);

      const odadan = await (await fetch(`${taban}/api/talepler?q=lab-102`)).json();
      assert.equal(odadan.talepler.length, 1);
      assert.equal(odadan.talepler[0].id, 2);

      const aciklamadan = await (await fetch(`${taban}/api/talepler?q=ethernet`)).json();
      assert.equal(aciklamadan.talepler.length, 1);
      assert.equal(aciklamadan.talepler[0].id, 2);

      const eslesmeyen = await (await fetch(`${taban}/api/talepler?q=bulunmayan-metin`)).json();
      assert.equal(eslesmeyen.talepler.length, 0);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #5: Filtrelenmiş arıza listesini CSV olarak dışa aktarma", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("GET /api/talepler/disa-aktar.csv aktif filtrelerle uyumlu UTF-8 BOM'lu CSV döner", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      const r = await fetch(`${taban}/api/talepler/disa-aktar.csv?durum=acik`);
      assert.equal(r.status, 200);
      assert.match(r.headers.get("content-type") ?? "", /text\/csv/i);
      assert.match(r.headers.get("content-disposition") ?? "", /ariza-talepleri\.csv/);
      const ham = Buffer.from(await r.arrayBuffer());
      assert.deepEqual([...ham.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
      const metin = ham.subarray(3).toString("utf8");
      const satirlar = metin.trim().split("\r\n");
      assert.equal(satirlar.length, 2);
      assert.match(satirlar[0], /^ID,Başlık,Bina,Oda,Öncelik,Durum/);
      assert.match(satirlar[1], /Projeksiyon cihazı görüntü vermiyor/);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #11: Talep ayrıntısı, işlem geçmişi (audit trail) ve silme", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("GET /api/talepler/:id geçmişi döner; PATCH geçmişe ekler; DELETE 204 ile siler", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      await fetch(`${taban}/api/talepler/1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durum: "inceleniyor", cozumNotu: "Kablo test ediliyor" }),
      });

      const rDetay = await fetch(`${taban}/api/talepler/1`);
      assert.equal(rDetay.status, 200);
      const detay = await rDetay.json();
      assert.equal(detay.gecmis.length, 2);
      assert.match(detay.gecmis[1].aciklama, /İnceleniyor/);

      const rSil = await fetch(`${taban}/api/talepler/1`, { method: "DELETE" });
      assert.equal(rSil.status, 204);

      const rYok = await fetch(`${taban}/api/talepler/1`);
      assert.equal(rYok.status, 404);

      const rSilYok = await fetch(`${taban}/api/talepler/999`, { method: "DELETE" });
      assert.equal(rSilYok.status, 404);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #12: Sıralama (eski, yeni, öncelik)", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("GET /api/talepler?sirala=eski ve sirala=oncelik doğru sırayla döner", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      await fetch(`${taban}/api/talepler`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baslik: "Priz gevşek", bina: "D Blok", oda: "D-101", oncelik: "dusuk" }),
      });

      const eski = await (await fetch(`${taban}/api/talepler?sirala=eski`)).json();
      assert.deepEqual(eski.talepler.map((t) => t.id), [1, 2, 3]);

      const oncelik = await (await fetch(`${taban}/api/talepler?sirala=oncelik`)).json();
      assert.deepEqual(oncelik.talepler.map((t) => t.oncelik), ["yuksek", "orta", "dusuk"]);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #14: Teknisyen atama ve öncelik bazlı SLA gecikme uyarısı", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("PATCH atananTeknisyen kaydeder; 24 saati aşan yüksek öncelikli açık talepte slaGecikmeli true olur", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;

    try {
      // Örnek #1 2026-12-09 tarihli yüksek öncelikli açık talep → >24 saat geçmiş
      const r1 = await fetch(`${taban}/api/talepler/1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ atananTeknisyen: "Ahmet Yılmaz" }),
      });
      assert.equal(r1.status, 200);
      const t1 = await r1.json();
      assert.equal(t1.atananTeknisyen, "Ahmet Yılmaz");
      assert.equal(t1.slaGecikmeli, true);
      assert.match(t1.gecmis.at(-1).aciklama, /Teknisyen: Ahmet Yılmaz/);

      const ozet = await (await fetch(`${taban}/api/ozet`)).json();
      assert.equal(ozet.slaGecikmeli, 1);

      // Çözüldü olunca SLA uyarısı kalkar
      const r2 = await fetch(`${taban}/api/talepler/1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durum: "cozuldu" }),
      });
      const t1Cozuldu = await r2.json();
      assert.equal(t1Cozuldu.slaGecikmeli, false);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});

describe("Görev #15: Arıza taleplerine fotoğraf eki yükleme", () => {
  const temizlenecek = [];

  afterEach(() => {
    while (temizlenecek.length) {
      fs.rmSync(temizlenecek.pop(), { recursive: true, force: true });
    }
  });

  it("POST /api/talepler/:id/ek PNG kaydeder, GET /api/ekler/... sunar ve geçersiz türü 400 ile reddeder", async () => {
    const { dizin, dosya } = geciciVeriYolu();
    temizlenecek.push(dizin);
    const sunucu = sunucuOlustur({ veriDosyasi: dosya, ornekleriYukle: true });
    await new Promise((r) => sunucu.listen(0, r));
    const { port } = sunucu.address();
    const taban = `http://127.0.0.1:${port}`;
    const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

    try {
      const rOk = await fetch(`${taban}/api/talepler/1/ek`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dosyaAdi: "ariza.png", icerikTipi: "image/png", veriBase64: pngBase64 }),
      });
      assert.equal(rOk.status, 201);
      const ek = await rOk.json();
      assert.equal(ek.dosyaAdi, "ariza.png");
      assert.match(ek.url, /^\/api\/ekler\/talep-1-/);

      const rGet = await fetch(`${taban}${ek.url}`);
      assert.equal(rGet.status, 200);
      assert.equal(rGet.headers.get("content-type"), "image/png");

      const rBad = await fetch(`${taban}/api/talepler/1/ek`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dosyaAdi: "script.exe", icerikTipi: "application/octet-stream", veriBase64: pngBase64 }),
      });
      assert.equal(rBad.status, 400);
    } finally {
      await new Promise((r) => sunucu.close(r));
    }
  });
});
