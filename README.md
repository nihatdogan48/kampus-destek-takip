# Kampüs Destek Takip

[![CI](https://github.com/nihatdogan48/kampus-destek-takip/actions/workflows/ci.yml/badge.svg)](https://github.com/nihatdogan48/kampus-destek-takip/actions/workflows/ci.yml)

**Kampüs Destek Takip**, üniversite derslik ve laboratuvarlarındaki teknik arızaların (projeksiyon, bilgisayar, ağ, klima vb.) dağınık e-posta veya sözlü bildirimler yerine tek bir merkezden kayıt altına alınması, durumlarının izlenmesi ve hızlıca çözüme kavuşturulması için geliştirilmiş hafif bir web uygulamasıdır.

**Kimin için geliştirildi?**
- **Öğrenciler ve öğretim elemanları:** Dersliklerde karşılaştıkları teknik sorunları bina, oda ve öncelik bilgisiyle saniyeler içinde bildirebilir ve taleplerinin güncel durumunu görebilir.
- **Teknik destek personeli:** Gelen arıza taleplerini durum, öncelik ve binaya göre filtreleyebilir; talebi *Açık → İnceleniyor → Çözüldü* adımlarından geçirip çözüm notu ekleyebilir.

## İş Takip Panosu (Board)

Görev planlaması ve ilerleme takibi GitHub Projects panosunda yürütülmektedir:
- **Pano bağlantısı:** [Kampüs Destek Takip Panosu (GitHub Projects)](https://github.com/users/nihatdogan48/projects/1)
- **Sütunlar:** `Yapılacak` · `Devam Ediyor` · `Tamamlandı`
- **Tamamlanan Görevler (`Tamamlandı` — 10 görev):**
  - [#1 — Yeni arıza talebi oluşturma ve listeleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/1) (PR [#6](https://github.com/nihatdogan48/kampus-destek-takip/pull/6))
  - [#2 — Talep durumu güncelleme, çözüm notu ve filtreleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/2) (PR [#7](https://github.com/nihatdogan48/kampus-destek-takip/pull/7))
  - [#3 — Özet istatistik kartları (Açık / İnceleniyor / Çözüldü)](https://github.com/nihatdogan48/kampus-destek-takip/issues/3) (PR [#8](https://github.com/nihatdogan48/kampus-destek-takip/pull/8))
  - [#4 — Arıza taleplerinde metin arama](https://github.com/nihatdogan48/kampus-destek-takip/issues/4) (PR [#9](https://github.com/nihatdogan48/kampus-destek-takip/pull/9))
  - [#5 — Filtrelenmiş arıza listesini CSV olarak dışa aktarma](https://github.com/nihatdogan48/kampus-destek-takip/issues/5) (PR [#10](https://github.com/nihatdogan48/kampus-destek-takip/pull/10))
  - [#11 — Talep ayrıntısı, işlem geçmişi (audit trail) ve silme](https://github.com/nihatdogan48/kampus-destek-takip/issues/11) (PR [#16](https://github.com/nihatdogan48/kampus-destek-takip/pull/16))
  - [#12 — Sıralama, özet kartlarından hızlı filtreleme ve koyu/açık tema](https://github.com/nihatdogan48/kampus-destek-takip/issues/12) (PR [#17](https://github.com/nihatdogan48/kampus-destek-takip/pull/17))
  - [#13 — Docker konteynerleştirme, sağlık kontrolü ve CI/şablon iyileştirmesi](https://github.com/nihatdogan48/kampus-destek-takip/issues/13) (PR [#18](https://github.com/nihatdogan48/kampus-destek-takip/pull/18))
  - [#14 — Teknisyen atama ve öncelik bazlı SLA gecikme uyarısı](https://github.com/nihatdogan48/kampus-destek-takip/issues/14) (PR [#19](https://github.com/nihatdogan48/kampus-destek-takip/pull/19))
  - [#15 — Arıza taleplerine fotoğraf eki yükleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/15) (PR [#20](https://github.com/nihatdogan48/kampus-destek-takip/pull/20))

## Projeyi Çalıştırma

### Seçenek 1: Node.js 20+ ile (Harici Bağımlılık Yok)

```bash
git clone https://github.com/nihatdogan48/kampus-destek-takip.git
cd kampus-destek-takip
npm start
```

### Seçenek 2: Docker Compose ile Tek Komutta ([#13](https://github.com/nihatdogan48/kampus-destek-takip/issues/13))

```bash
docker compose up --build -d
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde açılır (`PORT` ortam değişkeniyle farklı bir port verilebilir). Sağlık kontrolü `GET /api/saglik` ucu üzerinden izlenir ve kayıtlar kalıcı olarak `data/talepler.json` dosyasında (Docker'da `kampus_veri` hacminde) saklanır.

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

### 6. Özellik — Talep Ayrıntısı, İşlem Geçmişi (Audit Trail) ve Silme ([#11](https://github.com/nihatdogan48/kampus-destek-takip/issues/11) · PR [#16](https://github.com/nihatdogan48/kampus-destek-takip/pull/16))
1. Herhangi bir talep kartında **Ayrıntı & Geçmiş** düğmesine tıklayarak açılış ve tüm durum/not değişikliklerinin tarihli zaman çizelgesini görün.
2. **Sil** düğmesine tıklayıp onay verdiğinizde talebin listeden ve özet kartlarından anında düştüğünü doğrulayın.
3. *(API üzerinden)*: `GET /api/talepler/1` ve `DELETE /api/talepler/1`

### 7. Özellik — Sıralama, Hızlı Filtreleme ve Koyu/Açık Tema ([#12](https://github.com/nihatdogan48/kampus-destek-takip/issues/12) · PR [#17](https://github.com/nihatdogan48/kampus-destek-takip/pull/17))
1. Üstteki **Açık / İnceleniyor / Çözüldü / Toplam Talep** özet kartlarına tıklayarak listeyi tek tıkla süzün.
2. Filtre çubuğundaki sıralama menüsünden **En yeni**, **En eski** veya **Önceliğe göre** seçimini deneyin.
3. Sağ üstteki **Koyu Tema / Açık Tema** düğmesiyle temayı değiştirin ve sayfa yenilendiğinde seçimin korunduğunu görün.

## REST API Özeti

| Yöntem | Uç | Açıklama |
| --- | --- | --- |
| `GET` | `/api/saglik` | Servis sağlık kontrolü |
| `GET` | `/api/ozet` | Toplam, durum ve öncelik sayıları |
| `GET` | `/api/talepler` | Listeleme (`?durum=&oncelik=&bina=&q=&sirala=`) |
| `POST` | `/api/talepler` | Yeni arıza talebi oluşturma |
| `GET` | `/api/talepler/:id` | Tekil talep ayrıntısı ve işlem geçmişi |
| `PATCH` | `/api/talepler/:id` | Durum ve çözüm notu güncelleme |
| `DELETE` | `/api/talepler/:id` | Talep silme (`204`) |
| `POST` | `/api/talepler/:id/ek` | PNG/JPG fotoğraf eki yükleme (en fazla 2 MB) |
| `GET` | `/api/ekler/:dosya` | Yüklenen fotoğraf ekini görüntüleme |
| `GET` | `/api/talepler/disa-aktar.csv` | Filtrelenmiş UTF-8 BOM'lu CSV indirme |
