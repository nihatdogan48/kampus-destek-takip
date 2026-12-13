import fs from "node:fs";
import path from "node:path";

export const GECERLI_ONCELIKLER = ["dusuk", "orta", "yuksek"];
export const GECERLI_DURUMLAR = ["acik", "inceleniyor", "cozuldu"];
export const IZINLI_EK_TIPLERI = { "image/png": ".png", "image/jpeg": ".jpg" };
export const EN_COK_EK_BOYUT = 2 * 1024 * 1024;
const SLA_SAAT_MS = 24 * 60 * 60 * 1000;

export function slaGecikmeliMi(kayit, simdiMs = Date.now()) {
  if (!kayit || kayit.oncelik !== "yuksek" || kayit.durum === "cozuldu") return false;
  const olusturma = Date.parse(kayit.olusturmaTarihi);
  if (Number.isNaN(olusturma)) return false;
  return simdiMs - olusturma > SLA_SAAT_MS;
}

function zenginlestir(kayit) {
  return {
    ...kayit,
    atananTeknisyen: kayit.atananTeknisyen ?? "",
    gecmis: Array.isArray(kayit.gecmis) ? kayit.gecmis : [],
    ekler: Array.isArray(kayit.ekler) ? kayit.ekler : [],
    slaGecikmeli: slaGecikmeliMi(kayit),
  };
}

const ORNEK_TALEPLER = [
  {
    id: 1,
    baslik: "Projeksiyon cihazı görüntü vermiyor",
    bina: "Mühendislik A Blok",
    oda: "D-204",
    oncelik: "yuksek",
    aciklama: "HDMI kablosu takılı olmasına rağmen cihaz sinyal yok uyarısı veriyor.",
    durum: "acik",
    cozumNotu: "",
    olusturmaTarihi: "2026-12-09T09:15:00.000Z",
    guncellemeTarihi: "2026-12-09T09:15:00.000Z",
    gecmis: [
      { tarih: "2026-12-09T09:15:00.000Z", islem: "olusturuldu", aciklama: "Talep oluşturuldu (Açık)." },
    ],
  },
  {
    id: 2,
    baslik: "Laboratuvar 3. sıra bilgisayarda ağ kopması",
    bina: "Bilgisayar Laboratuvarı",
    oda: "LAB-102",
    oncelik: "orta",
    aciklama: "Ethernet kablosu takılı ancak IP adresi alınamıyor.",
    durum: "inceleniyor",
    cozumNotu: "Switch portu kontrol ediliyor.",
    olusturmaTarihi: "2026-12-09T11:30:00.000Z",
    guncellemeTarihi: "2026-12-09T12:00:00.000Z",
    gecmis: [
      { tarih: "2026-12-09T11:30:00.000Z", islem: "olusturuldu", aciklama: "Talep oluşturuldu (Açık)." },
      { tarih: "2026-12-09T12:00:00.000Z", islem: "guncellendi", aciklama: "Durum: Açık → İnceleniyor · Not: Switch portu kontrol ediliyor." },
    ],
  },
];

export class TalepDeposu {
  constructor(dosyaYolu, { ornekleriYukle = true } = {}) {
    this.dosyaYolu = dosyaYolu;
    this.ornekleriYukle = ornekleriYukle;
    this.#hazirla();
  }

  #hazirla() {
    fs.mkdirSync(path.dirname(this.dosyaYolu), { recursive: true });
    if (!fs.existsSync(this.dosyaYolu)) {
      const baslangic = this.ornekleriYukle ? ORNEK_TALEPLER : [];
      fs.writeFileSync(this.dosyaYolu, JSON.stringify(baslangic, null, 2), "utf8");
    }
  }

  #oku() {
    const ham = fs.readFileSync(this.dosyaYolu, "utf8");
    return JSON.parse(ham);
  }

  #yaz(kayitlar) {
    fs.writeFileSync(this.dosyaYolu, JSON.stringify(kayitlar, null, 2), "utf8");
  }

  listele({ durum, oncelik, bina, q, sirala = "yeni" } = {}) {
    let kayitlar = this.#oku();
    if (durum) kayitlar = kayitlar.filter((k) => k.durum === durum);
    if (oncelik) kayitlar = kayitlar.filter((k) => k.oncelik === oncelik);
    if (bina) {
      const aranan = bina.trim().toLocaleLowerCase("tr-TR");
      kayitlar = kayitlar.filter((k) => k.bina.toLocaleLowerCase("tr-TR").includes(aranan));
    }
    if (q) {
      const aranan = q.trim().toLocaleLowerCase("tr-TR");
      if (aranan) {
        kayitlar = kayitlar.filter((k) =>
          [k.baslik, k.oda, k.aciklama, k.bina]
            .some((alan) => String(alan ?? "").toLocaleLowerCase("tr-TR").includes(aranan)),
        );
      }
    }
    if (sirala === "eski") {
      return kayitlar.sort((a, b) => a.id - b.id).map(zenginlestir);
    }
    if (sirala === "oncelik") {
      const ag = { yuksek: 3, orta: 2, dusuk: 1 };
      return kayitlar.sort((a, b) => (ag[b.oncelik] ?? 0) - (ag[a.oncelik] ?? 0) || b.id - a.id).map(zenginlestir);
    }
    return kayitlar.sort((a, b) => b.id - a.id).map(zenginlestir);
  }

  ekle(girdi) {
    const baslik = String(girdi?.baslik ?? "").trim();
    const bina = String(girdi?.bina ?? "").trim();
    const oda = String(girdi?.oda ?? "").trim();
    const aciklama = String(girdi?.aciklama ?? "").trim();
    const oncelik = String(girdi?.oncelik ?? "orta").trim().toLowerCase();

    const hatalar = [];
    if (baslik.length < 3) hatalar.push("Başlık en az 3 karakter olmalıdır.");
    if (!bina) hatalar.push("Bina alanı zorunludur.");
    if (!oda) hatalar.push("Oda / derslik kodu zorunludur.");
    if (!GECERLI_ONCELIKLER.includes(oncelik)) {
      hatalar.push(`Öncelik şunlardan biri olmalıdır: ${GECERLI_ONCELIKLER.join(", ")}.`);
    }
    if (hatalar.length > 0) {
      const hata = new Error(hatalar.join(" "));
      hata.status = 400;
      throw hata;
    }

    const kayitlar = this.#oku();
    const yeniId = kayitlar.reduce((max, k) => Math.max(max, k.id), 0) + 1;
    const simdi = new Date().toISOString();
    const yeni = {
      id: yeniId,
      baslik,
      bina,
      oda,
      oncelik,
      aciklama,
      durum: "acik",
      atananTeknisyen: "",
      cozumNotu: "",
      olusturmaTarihi: simdi,
      guncellemeTarihi: simdi,
      gecmis: [
        { tarih: simdi, islem: "olusturuldu", aciklama: "Talep oluşturuldu (Açık)." },
      ],
      ekler: [],
    };
    kayitlar.push(yeni);
    this.#yaz(kayitlar);
    return zenginlestir(yeni);
  }

  getir(id) {
    const kayitlar = this.#oku();
    const hedef = kayitlar.find((k) => k.id === id);
    if (!hedef) {
      const hata = new Error(`${id} numaralı talep bulunamadı.`);
      hata.status = 404;
      throw hata;
    }
    return zenginlestir(hedef);
  }

  guncelle(id, girdi) {
    const kayitlar = this.#oku();
    const hedef = kayitlar.find((k) => k.id === id);
    if (!hedef) {
      const hata = new Error(`${id} numaralı talep bulunamadı.`);
      hata.status = 404;
      throw hata;
    }

    const eskiDurum = hedef.durum;
    const eskiNot = hedef.cozumNotu ?? "";
    const parcalar = [];

    if (girdi?.durum !== undefined) {
      const yeniDurum = String(girdi.durum).trim().toLowerCase();
      if (!GECERLI_DURUMLAR.includes(yeniDurum)) {
        const hata = new Error(`Geçersiz durum. Kullanılabilir değerler: ${GECERLI_DURUMLAR.join(", ")}.`);
        hata.status = 400;
        throw hata;
      }
      if (yeniDurum !== eskiDurum) {
        parcalar.push(`Durum: ${DURUM_CSV[eskiDurum] ?? eskiDurum} → ${DURUM_CSV[yeniDurum] ?? yeniDurum}`);
      }
      hedef.durum = yeniDurum;
    }

    if (girdi?.cozumNotu !== undefined) {
      const yeniNot = String(girdi.cozumNotu).trim();
      if (yeniNot !== eskiNot && yeniNot) {
        parcalar.push(`Not: ${yeniNot}`);
      }
      hedef.cozumNotu = yeniNot;
    }

    if (girdi?.atananTeknisyen !== undefined) {
      const eskiTeknisyen = hedef.atananTeknisyen ?? "";
      const yeniTeknisyen = String(girdi.atananTeknisyen).trim();
      if (yeniTeknisyen !== eskiTeknisyen) {
        parcalar.push(yeniTeknisyen ? `Teknisyen: ${yeniTeknisyen}` : "Teknisyen ataması kaldırıldı");
      }
      hedef.atananTeknisyen = yeniTeknisyen;
    }

    const simdi = new Date().toISOString();
    hedef.guncellemeTarihi = simdi;
    if (!Array.isArray(hedef.gecmis)) hedef.gecmis = [];
    if (parcalar.length > 0) {
      hedef.gecmis.push({ tarih: simdi, islem: "guncellendi", aciklama: parcalar.join(" · ") });
    }
    this.#yaz(kayitlar);
    return zenginlestir(hedef);
  }

  #ekDizini() {
    const dizin = path.join(path.dirname(this.dosyaYolu), "ekler");
    fs.mkdirSync(dizin, { recursive: true });
    return dizin;
  }

  ekEkle(id, girdi) {
    const kayitlar = this.#oku();
    const hedef = kayitlar.find((k) => k.id === id);
    if (!hedef) {
      const hata = new Error(`${id} numaralı talep bulunamadı.`);
      hata.status = 404;
      throw hata;
    }

    const icerikTipi = String(girdi?.icerikTipi ?? "").trim().toLowerCase();
    const uzanti = IZINLI_EK_TIPLERI[icerikTipi];
    if (!uzanti) {
      const hata = new Error("Yalnızca PNG veya JPG fotoğraf yüklenebilir.");
      hata.status = 400;
      throw hata;
    }

    const ham = String(girdi?.veriBase64 ?? "").replace(/^data:image\/[a-z+]+;base64,/i, "").trim();
    if (!ham) {
      const hata = new Error("Fotoğraf verisi boş olamaz.");
      hata.status = 400;
      throw hata;
    }
    const tampon = Buffer.from(ham, "base64");
    if (tampon.length === 0 || tampon.length > EN_COK_EK_BOYUT) {
      const hata = new Error("Fotoğraf boyutu en fazla 2 MB olmalıdır.");
      hata.status = 400;
      throw hata;
    }

    const temizAd = path.basename(String(girdi?.dosyaAdi ?? `foto${uzanti}`)).replace(/[^\w.\-ğüşöçıİĞÜŞÖÇ ]/g, "_");
    const kayitAdi = `talep-${id}-${Date.now()}-${Math.floor(Math.random() * 10000)}${uzanti}`;
    fs.writeFileSync(path.join(this.#ekDizini(), kayitAdi), tampon);

    const simdi = new Date().toISOString();
    const ek = {
      id: kayitAdi,
      dosyaAdi: temizAd || `foto${uzanti}`,
      icerikTipi,
      boyut: tampon.length,
      url: `/api/ekler/${kayitAdi}`,
      yuklemeTarihi: simdi,
    };
    if (!Array.isArray(hedef.ekler)) hedef.ekler = [];
    hedef.ekler.push(ek);
    if (!Array.isArray(hedef.gecmis)) hedef.gecmis = [];
    hedef.gecmis.push({ tarih: simdi, islem: "ek_yuklendi", aciklama: `Fotoğraf eklendi: ${ek.dosyaAdi}` });
    hedef.guncellemeTarihi = simdi;
    this.#yaz(kayitlar);
    return ek;
  }

  ekYolu(kayitAdi) {
    if (!kayitAdi || path.basename(kayitAdi) !== kayitAdi) return null;
    const tamYol = path.join(this.#ekDizini(), kayitAdi);
    if (!fs.existsSync(tamYol) || !fs.statSync(tamYol).isFile()) return null;
    const ext = path.extname(kayitAdi).toLowerCase();
    const icerikTipi = ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : null;
    if (!icerikTipi) return null;
    return { tamYol, icerikTipi };
  }

  sil(id) {
    const kayitlar = this.#oku();
    const indeks = kayitlar.findIndex((k) => k.id === id);
    if (indeks === -1) {
      const hata = new Error(`${id} numaralı talep bulunamadı.`);
      hata.status = 404;
      throw hata;
    }
    kayitlar.splice(indeks, 1);
    this.#yaz(kayitlar);
  }

  ozet() {
    const kayitlar = this.#oku();
    const durumlar = { acik: 0, inceleniyor: 0, cozuldu: 0 };
    const oncelikler = { yuksek: 0, orta: 0, dusuk: 0 };
    let slaGecikmeli = 0;
    for (const k of kayitlar) {
      if (k.durum in durumlar) durumlar[k.durum] += 1;
      if (k.oncelik in oncelikler) oncelikler[k.oncelik] += 1;
      if (slaGecikmeliMi(k)) slaGecikmeli += 1;
    }
    return {
      toplam: kayitlar.length,
      durumlar,
      oncelikler,
      slaGecikmeli,
    };
  }
}

const DURUM_CSV = { acik: "Açık", inceleniyor: "İnceleniyor", cozuldu: "Çözüldü" };
const ONCELIK_CSV = { yuksek: "Yüksek", orta: "Orta", dusuk: "Düşük" };

function csvHucre(deger) {
  let metin = String(deger ?? "");
  if (/^[=+\-@]/.test(metin)) metin = `'${metin}`;
  if (/[",\r\n]/.test(metin)) return `"${metin.replaceAll('"', '""')}"`;
  return metin;
}

export function csvOlustur(talepler) {
  const basliklar = [
    "ID",
    "Başlık",
    "Bina",
    "Oda",
    "Öncelik",
    "Durum",
    "Açıklama",
    "Çözüm Notu",
    "Oluşturma Tarihi",
    "Güncelleme Tarihi",
  ];
  const satirlar = [basliklar.map(csvHucre).join(",")];
  for (const t of talepler) {
    satirlar.push(
      [
        t.id,
        t.baslik,
        t.bina,
        t.oda,
        ONCELIK_CSV[t.oncelik] ?? t.oncelik,
        DURUM_CSV[t.durum] ?? t.durum,
        t.aciklama,
        t.cozumNotu,
        t.olusturmaTarihi,
        t.guncellemeTarihi,
      ]
        .map(csvHucre)
        .join(","),
    );
  }
  return `\uFEFF${satirlar.join("\r\n")}\r\n`;
}
