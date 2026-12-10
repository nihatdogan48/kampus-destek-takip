import fs from "node:fs";
import path from "node:path";

export const GECERLI_ONCELIKLER = ["dusuk", "orta", "yuksek"];
export const GECERLI_DURUMLAR = ["acik", "inceleniyor", "cozuldu"];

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

  listele() {
    return this.#oku().sort((a, b) => b.id - a.id);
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
      cozumNotu: "",
      olusturmaTarihi: simdi,
      guncellemeTarihi: simdi,
    };
    kayitlar.push(yeni);
    this.#yaz(kayitlar);
    return yeni;
  }
}
