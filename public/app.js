const DURUM_ETIKET = { acik: "Açık", inceleniyor: "İnceleniyor", cozuldu: "Çözüldü" };
const ONCELIK_ETIKET = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" };

const form = document.getElementById("talep-formu");
const mesajEl = document.getElementById("form-mesaj");
const listeEl = document.getElementById("talep-listesi");
const toplamEl = document.getElementById("toplam-rozet");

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
  const yanit = await fetch("/api/talepler");
  const veri = await yanit.json();
  const talepler = veri.talepler ?? [];
  toplamEl.textContent = `${talepler.length} talep`;

  if (talepler.length === 0) {
    listeEl.innerHTML = '<p class="bos">Henüz kayıtlı arıza talebi yok.</p>';
    return;
  }

  listeEl.innerHTML = talepler
    .map(
      (t) => `
      <article class="talep-oge">
        <div class="talep-baslik-satiri">
          <h3>#${t.id} · ${guvenli(t.baslik)}</h3>
          <div class="rozetler">
            <span class="rozet rozet-${guvenli(t.oncelik)}">${ONCELIK_ETIKET[t.oncelik] ?? guvenli(t.oncelik)}</span>
            <span class="rozet rozet-${guvenli(t.durum)}">${DURUM_ETIKET[t.durum] ?? guvenli(t.durum)}</span>
          </div>
        </div>
        <p class="talep-meta">${guvenli(t.bina)} · ${guvenli(t.oda)} · ${tarihBicimle(t.olusturmaTarihi)}</p>
        ${t.aciklama ? `<p class="talep-aciklama">${guvenli(t.aciklama)}</p>` : ""}
      </article>`,
    )
    .join("");
}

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
  await talepleriYukle();
});

void talepleriYukle();
