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
