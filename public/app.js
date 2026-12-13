const DURUM_ETIKET = { acik: "Açık", inceleniyor: "İnceleniyor", cozuldu: "Çözüldü" };
const ONCELIK_ETIKET = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" };

const form = document.getElementById("talep-formu");
const mesajEl = document.getElementById("form-mesaj");
const listeEl = document.getElementById("talep-listesi");
const toplamEl = document.getElementById("toplam-rozet");
const filtreQ = document.getElementById("filtre-q");
const filtreDurum = document.getElementById("filtre-durum");
const filtreOncelik = document.getElementById("filtre-oncelik");
const filtreBina = document.getElementById("filtre-bina");
const filtreSirala = document.getElementById("filtre-sirala");
const filtreTemizle = document.getElementById("filtre-temizle");
const temaDugme = document.getElementById("tema-dugme");
const ozetKartlar = document.querySelectorAll(".ozet-kart");
const csvIndir = document.getElementById("csv-indir");
const detayModal = document.getElementById("detay-modal");
const detayBaslik = document.getElementById("detay-baslik");
const detayIcerik = document.getElementById("detay-icerik");
const detayKapat = document.getElementById("detay-kapat");
const ozetToplam = document.getElementById("ozet-toplam");
const ozetAcik = document.getElementById("ozet-acik");
const ozetInceleniyor = document.getElementById("ozet-inceleniyor");
const ozetCozuldu = document.getElementById("ozet-cozuldu");

async function ozetiYukle() {
  const yanit = await fetch("/api/ozet");
  if (!yanit.ok) return;
  const veri = await yanit.json();
  ozetToplam.textContent = String(veri.toplam ?? 0);
  ozetAcik.textContent = String(veri.durumlar?.acik ?? 0);
  ozetInceleniyor.textContent = String(veri.durumlar?.inceleniyor ?? 0);
  ozetCozuldu.textContent = String(veri.durumlar?.cozuldu ?? 0);
}

function guvenli(metin) {
  return String(metin ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function tarihBicimle(iso) {
  return new Date(iso).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
}

async function talepleriYukle() {
  const params = new URLSearchParams();
  if (filtreQ.value.trim()) params.set("q", filtreQ.value.trim());
  if (filtreDurum.value) params.set("durum", filtreDurum.value);
  if (filtreOncelik.value) params.set("oncelik", filtreOncelik.value);
  if (filtreBina.value.trim()) params.set("bina", filtreBina.value.trim());
  if (filtreSirala.value && filtreSirala.value !== "yeni") params.set("sirala", filtreSirala.value);

  for (const k of ozetKartlar) {
    k.classList.toggle("aktif", (k.dataset.durum ?? "") === filtreDurum.value);
  }

  const sorgu = params.toString();
  csvIndir.href = sorgu ? `/api/talepler/disa-aktar.csv?${sorgu}` : "/api/talepler/disa-aktar.csv";
  const yanit = await fetch(sorgu ? `/api/talepler?${sorgu}` : "/api/talepler");
  const veri = await yanit.json();
  const talepler = veri.talepler ?? [];
  toplamEl.textContent = `${talepler.length} talep`;

  if (talepler.length === 0) {
    listeEl.innerHTML = '<p class="bos">Seçilen kriterlere uyan arıza talebi bulunamadı.</p>';
    return;
  }

  listeEl.innerHTML = talepler
    .map(
      (t) => `
      <article class="talep-oge" data-id="${t.id}">
        <div class="talep-baslik-satiri">
          <h3>#${t.id} · ${guvenli(t.baslik)}</h3>
          <div class="rozetler">
            ${t.slaGecikmeli ? '<span class="rozet rozet-sla" title="Yüksek öncelikli talep 24 saati aştı">SLA Uyarısı</span>' : ""}
            ${t.atananTeknisyen ? `<span class="rozet rozet-teknisyen">${guvenli(t.atananTeknisyen)}</span>` : ""}
            <span class="rozet rozet-${guvenli(t.oncelik)}">${ONCELIK_ETIKET[t.oncelik] ?? guvenli(t.oncelik)}</span>
            <span class="rozet rozet-${guvenli(t.durum)}">${DURUM_ETIKET[t.durum] ?? guvenli(t.durum)}</span>
          </div>
        </div>
        <p class="talep-meta">${guvenli(t.bina)} · ${guvenli(t.oda)} · ${tarihBicimle(t.olusturmaTarihi)}</p>
        ${t.aciklama ? `<p class="talep-aciklama">${guvenli(t.aciklama)}</p>` : ""}
        ${t.cozumNotu ? `<p class="cozum-notu"><strong>Çözüm notu:</strong> ${guvenli(t.cozumNotu)}</p>` : ""}
        <div class="talep-islem">
          <select class="durum-sec" aria-label="Talep #${t.id} durumu">
            <option value="acik" ${t.durum === "acik" ? "selected" : ""}>Açık</option>
            <option value="inceleniyor" ${t.durum === "inceleniyor" ? "selected" : ""}>İnceleniyor</option>
            <option value="cozuldu" ${t.durum === "cozuldu" ? "selected" : ""}>Çözüldü</option>
          </select>
          <input class="teknisyen-girdi" type="text" value="${guvenli(t.atananTeknisyen)}" placeholder="Teknisyen ata..." aria-label="Talep #${t.id} teknisyeni" />
          <input class="not-girdi" type="text" value="${guvenli(t.cozumNotu)}" placeholder="Çözüm / inceleme notu ekle..." />
          <button type="button" class="ikincil-btn guncelle-btn">Güncelle</button>
        </div>
        <div class="talep-alt-dugmeler">
          <button type="button" class="ikincil-btn detay-btn">Ayrıntı & Geçmiş</button>
          <button type="button" class="tehlike-btn sil-btn">Sil</button>
        </div>
      </article>`,
    )
    .join("");
}

listeEl.addEventListener("click", async (e) => {
  const kart = e.target.closest(".talep-oge");
  if (!kart) return;
  const id = kart.dataset.id;

  if (e.target.closest(".guncelle-btn")) {
    const durum = kart.querySelector(".durum-sec").value;
    const atananTeknisyen = kart.querySelector(".teknisyen-girdi").value;
    const cozumNotu = kart.querySelector(".not-girdi").value;
    const yanit = await fetch(`/api/talepler/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durum, atananTeknisyen, cozumNotu }),
    });
    if (yanit.ok) {
      await Promise.all([talepleriYukle(), ozetiYukle()]);
    }
    return;
  }

  if (e.target.closest(".detay-btn")) {
    await detayAc(id);
    return;
  }

  if (e.target.closest(".sil-btn")) {
    if (!window.confirm(`#${id} numaralı arıza talebini kalıcı olarak silmek istiyor musunuz?`)) return;
    const yanit = await fetch(`/api/talepler/${id}`, { method: "DELETE" });
    if (yanit.ok) {
      await Promise.all([talepleriYukle(), ozetiYukle()]);
    }
  }
});

async function detayAc(id) {
  const yanit = await fetch(`/api/talepler/${id}`);
  if (!yanit.ok) return;
  const t = await yanit.json();
  detayBaslik.textContent = `#${t.id} · ${t.baslik}`;
  const gecmisHtml = (t.gecmis ?? [])
    .map(
      (g) => `<li class="gecmis-oge"><span class="gecmis-tarih">${tarihBicimle(g.tarih)}</span>${guvenli(g.aciklama)}</li>`,
    )
    .join("");
  const eklerHtml = (t.ekler ?? [])
    .map(
      (ek) => `<a class="ek-kart" href="${guvenli(ek.url)}" target="_blank" rel="noopener">
        <img src="${guvenli(ek.url)}" alt="${guvenli(ek.dosyaAdi)}" />
        <span>${guvenli(ek.dosyaAdi)}</span>
      </a>`,
    )
    .join("");
  detayIcerik.innerHTML = `
    <p class="talep-meta">${guvenli(t.bina)} · ${guvenli(t.oda)} · ${ONCELIK_ETIKET[t.oncelik] ?? guvenli(t.oncelik)} · ${DURUM_ETIKET[t.durum] ?? guvenli(t.durum)}${t.atananTeknisyen ? ` · Teknisyen: ${guvenli(t.atananTeknisyen)}` : ""}</p>
    ${t.aciklama ? `<p>${guvenli(t.aciklama)}</p>` : ""}
    ${t.cozumNotu ? `<p class="cozum-notu"><strong>Çözüm notu:</strong> ${guvenli(t.cozumNotu)}</p>` : ""}
    <h3>Fotoğraf Ekleri</h3>
    <div class="ek-izgara">${eklerHtml || '<span class="talep-meta">Henüz fotoğraf eklenmedi.</span>'}</div>
    <div class="ek-yukle-form">
      <input id="ek-dosya" type="file" accept="image/png,image/jpeg" />
      <button id="ek-yukle-btn" type="button" class="ikincil-btn">Fotoğraf Yükle</button>
      <span id="ek-mesaj" class="mesaj"></span>
    </div>
    <h3>İşlem Geçmişi</h3>
    <ul class="gecmis-listesi">${gecmisHtml || '<li class="gecmis-oge">Henüz işlem kaydı yok.</li>'}</ul>
  `;
  const ekBtn = document.getElementById("ek-yukle-btn");
  const ekInput = document.getElementById("ek-dosya");
  const ekMesaj = document.getElementById("ek-mesaj");
  ekBtn.addEventListener("click", () => {
    const dosya = ekInput.files?.[0];
    if (!dosya) {
      ekMesaj.textContent = "Lütfen bir PNG veya JPG seçin.";
      ekMesaj.className = "mesaj hata";
      return;
    }
    const okuyucu = new FileReader();
    okuyucu.onload = async () => {
      const r = await fetch(`/api/talepler/${id}/ek`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dosyaAdi: dosya.name, icerikTipi: dosya.type, veriBase64: okuyucu.result }),
      });
      if (!r.ok) {
        const hata = await r.json().catch(() => ({}));
        ekMesaj.textContent = hata.hata ?? "Fotoğraf yüklenemedi.";
        ekMesaj.className = "mesaj hata";
        return;
      }
      await detayAc(id);
    };
    okuyucu.readAsDataURL(dosya);
  });
  if (!detayModal.open) detayModal.showModal();
}

detayKapat.addEventListener("click", () => detayModal.close());

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  mesajEl.textContent = "";
  mesajEl.className = "mesaj";
  const fd = new FormData(form);
  const govde = {
    baslik: fd.get("baslik"),
    bina: fd.get("bina"),
    oda: fd.get("oda"),
    oncelik: fd.get("oncelik"),
    aciklama: fd.get("aciklama"),
  };

  const yanit = await fetch("/api/talepler", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(govde),
  });
  const veri = await yanit.json();
  if (!yanit.ok) {
    mesajEl.textContent = veri.hata ?? "Talep gönderilemedi.";
    mesajEl.classList.add("hata");
    return;
  }
  form.reset();
  mesajEl.textContent = `#${veri.id} numaralı arıza talebi kaydedildi.`;
  mesajEl.classList.add("basari");
  await Promise.all([talepleriYukle(), ozetiYukle()]);
});

filtreQ.addEventListener("input", () => void talepleriYukle());
filtreDurum.addEventListener("change", () => void talepleriYukle());
filtreOncelik.addEventListener("change", () => void talepleriYukle());
filtreBina.addEventListener("input", () => void talepleriYukle());
filtreSirala.addEventListener("change", () => void talepleriYukle());
filtreTemizle.addEventListener("click", () => {
  filtreQ.value = "";
  filtreDurum.value = "";
  filtreOncelik.value = "";
  filtreBina.value = "";
  filtreSirala.value = "yeni";
  void Promise.all([talepleriYukle(), ozetiYukle()]);
});

for (const kart of ozetKartlar) {
  kart.addEventListener("click", () => {
    filtreDurum.value = kart.dataset.durum ?? "";
    void talepleriYukle();
  });
}

function temaUygula(koyu) {
  document.documentElement.dataset.tema = koyu ? "koyu" : "acik";
  temaDugme.textContent = koyu ? "Açık Tema" : "Koyu Tema";
  localStorage.setItem("kampus-tema", koyu ? "koyu" : "acik");
}
temaUygula(localStorage.getItem("kampus-tema") === "koyu");
temaDugme.addEventListener("click", () => temaUygula(document.documentElement.dataset.tema !== "koyu"));

void Promise.all([talepleriYukle(), ozetiYukle()]);
