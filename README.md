# Kampüs Destek Takip

**Kampüs Destek Takip**, üniversite derslik ve laboratuvarlarındaki teknik arızaların (projeksiyon, bilgisayar, ağ, klima vb.) dağınık e-posta veya sözlü bildirimler yerine tek bir merkezden kayıt altına alınması, durumlarının izlenmesi ve hızlıca çözüme kavuşturulması için geliştirilmiş hafif bir web uygulamasıdır.

**Kimin için geliştirildi?**
- **Öğrenciler ve öğretim elemanları:** Dersliklerde karşılaştıkları teknik sorunları bina, oda ve öncelik bilgisiyle saniyeler içinde bildirebilir ve taleplerinin güncel durumunu görebilir.
- **Teknik destek personeli:** Gelen arıza taleplerini durum, öncelik ve binaya göre filtreleyebilir; talebi *Açık → İnceleniyor → Çözüldü* adımlarından geçirip çözüm notu ekleyebilir.

## İş Takip Panosu (Board)

Görev planlaması ve ilerleme takibi GitHub Projects panosunda yürütülmektedir:
- **Pano bağlantısı:** [Kampüs Destek Takip Panosu (GitHub Projects)](https://github.com/users/nihatdogan48/projects/1)
- **Sütunlar:** `Yapılacak` · `Devam Ediyor` · `Tamamlandı`
- **Tamamlanan Görevler (`Tamamlandı`):**
  - [#1 — Yeni arıza talebi oluşturma ve listeleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/1) (PR [#6](https://github.com/nihatdogan48/kampus-destek-takip/pull/6))
  - [#2 — Talep durumu güncelleme, çözüm notu ve filtreleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/2) (PR [#7](https://github.com/nihatdogan48/kampus-destek-takip/pull/7))
  - [#3 — Özet istatistik kartları (Açık / İnceleniyor / Çözüldü)](https://github.com/nihatdogan48/kampus-destek-takip/issues/3) (PR [#8](https://github.com/nihatdogan48/kampus-destek-takip/pull/8))
  - [#4 — Arıza taleplerinde metin arama](https://github.com/nihatdogan48/kampus-destek-takip/issues/4) (PR [#9](https://github.com/nihatdogan48/kampus-destek-takip/pull/9))
  - [#5 — Filtrelenmiş arıza listesini CSV olarak dışa aktarma](https://github.com/nihatdogan48/kampus-destek-takip/issues/5) (PR [#10](https://github.com/nihatdogan48/kampus-destek-takip/pull/10))

## Projeyi Çalıştırma

Uygulama harici paket bağımlılığı olmadan **Node.js 20+** ile doğrudan çalışır.

```bash
git clone https://github.com/nihatdogan48/kampus-destek-takip.git
cd kampus-destek-takip
npm start
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde açılır (`PORT` ortam değişkeniyle farklı bir port verilebilir). İlk çalıştırmada örnek arıza kayıtları `data/talepler.json` dosyasına otomatik oluşturulur.

Otomatik testleri çalıştırmak için:

```bash
npm test
```

## Geliştirilen Özellikleri Nasıl Deneyebilirsiniz?

### 1. Özellik — Yeni Arıza Talebi Oluşturma ve Listeleme ([#1](https://github.com/nihatdogan48/kampus-destek-takip/issues/1) · PR [#6](https://github.com/nihatdogan48/kampus-destek-takip/pull/6))
1. Tarayıcıda `http://localhost:3000` adresini açın.
2. Sol taraftaki **Yeni Arıza Talebi** formunda *Başlık* (en az 3 karakter), *Bina*, *Oda / Derslik*, *Öncelik* ve isteğe bağlı *Açıklama* alanlarını doldurup **Talebi Gönder** düğmesine tıklayın.
3. Yeni talebin sayfa yenilenmeden sağdaki **Arıza Talepleri** listesinin en üstünde `Açık` durumuyla göründüğünü ve yeşil onay iletisinin çıktığını doğrulayın.
4. Sunucuyu durdurup `npm start` ile yeniden başlattığınızda eklediğiniz kaydın `data/talepler.json` sayesinde korunduğunu görebilirsiniz.
5. *(API üzerinden denemek için)*:
   ```bash
   curl -X POST http://localhost:3000/api/talepler \
     -H "Content-Type: application/json" \
     -d '{"baslik":"Ses sistemi çalışmıyor","bina":"Mühendislik B Blok","oda":"D-101","oncelik":"yuksek"}'
   ```

### 2. Özellik — Talep Durumu Güncelleme, Çözüm Notu ve Filtreleme ([#2](https://github.com/nihatdogan48/kampus-destek-takip/issues/2) · PR [#7](https://github.com/nihatdogan48/kampus-destek-takip/pull/7))
1. Sağdaki listede herhangi bir talebin altındaki durum açılır menüsünden **İnceleniyor** veya **Çözüldü** seçeneğini seçin, yanındaki kutuya bir çözüm notu yazın (ör. `"HDMI kablosu yenilendi."`) ve **Güncelle** düğmesine tıklayın.
2. Kartın üstündeki durum rozetinin güncellendiğini ve çözüm notunun yeşil bilgi kutusu olarak eklendiğini doğrulayın.
3. Listenin üstündeki filtre çubuğundan **Durum** (örn. `Çözüldü`), **Öncelik** (örn. `Yüksek`) veya **Binaya göre süz...** alanını kullanarak listenin anında daraldığını, **Temizle** düğmesiyle tüm kayıtların geri geldiğini deneyin.
4. *(API üzerinden denemek için)*:
   ```bash
   curl -X PATCH http://localhost:3000/api/talepler/1 \
     -H "Content-Type: application/json" \
     -d '{"durum":"cozuldu","cozumNotu":"HDMI kablosu değiştirildi."}'

   curl "http://localhost:3000/api/talepler?durum=cozuldu&oncelik=yuksek"
   ```

### 3. Özellik — Özet İstatistik Kartları ([#3](https://github.com/nihatdogan48/kampus-destek-takip/issues/3) · PR [#8](https://github.com/nihatdogan48/kampus-destek-takip/pull/8))
1. Sayfanın üst bölümündeki **Toplam Talep**, **Açık**, **İnceleniyor** ve **Çözüldü** kartlarını inceleyin.
2. Yeni bir arıza talebi eklediğinizde veya mevcut bir talebin durumunu güncellediğinizde kartlardaki sayaçların sayfa yenilenmeden anında güncellendiğini doğrulayın.
3. *(API üzerinden)*: `curl http://localhost:3000/api/ozet`

### 4. Özellik — Arıza Taleplerinde Metin Arama ([#4](https://github.com/nihatdogan48/kampus-destek-takip/issues/4) · PR [#9](https://github.com/nihatdogan48/kampus-destek-takip/pull/9))
1. Filtre çubuğunun en solundaki **Başlık, oda veya açıklamada ara...** kutusuna bir anahtar kelime yazın (ör. `projeksiyon`, `LAB-102` veya `ethernet`).
2. Listenin Türkçe büyük/küçük harf duyarsız olarak anında daraldığını, **Temizle** düğmesiyle sıfırlandığını doğrulayın.
3. *(API üzerinden)*: `curl "http://localhost:3000/api/talepler?q=projeksiyon"`

### 5. Özellik — Filtrelenmiş Arıza Listesini CSV Olarak Dışa Aktarma ([#5](https://github.com/nihatdogan48/kampus-destek-takip/issues/5) · PR [#10](https://github.com/nihatdogan48/kampus-destek-takip/pull/10))
1. İsterseniz durum/öncelik/arama filtresi seçin ve liste başlığının sağındaki **CSV İndir** düğmesine tıklayın.
2. İndirilen `ariza-talepleri.csv` dosyasının UTF-8 BOM ile Excel'de Türkçe karakter sorunu olmadan açıldığını ve aktif filtrelerle eşleşen kayıtları içerdiğini doğrulayın.
3. *(API üzerinden)*: `curl "http://localhost:3000/api/talepler/disa-aktar.csv?durum=acik"`
