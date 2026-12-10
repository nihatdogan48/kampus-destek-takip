# Kampüs Destek Takip

**Kampüs Destek Takip**, üniversite derslik ve laboratuvarlarındaki teknik arızaların (projeksiyon, bilgisayar, ağ, klima vb.) dağınık e-posta veya sözlü bildirimler yerine tek bir merkezden kayıt altına alınması, durumlarının izlenmesi ve hızlıca çözüme kavuşturulması için geliştirilmiş hafif bir web uygulamasıdır.

**Kimin için geliştirildi?**
- **Öğrenciler ve öğretim elemanları:** Dersliklerde karşılaştıkları teknik sorunları bina, oda ve öncelik bilgisiyle saniyeler içinde bildirebilir ve taleplerinin güncel durumunu görebilir.
- **Teknik destek personeli:** Gelen arıza taleplerini durum, öncelik ve binaya göre filtreleyebilir; talebi *Açık → İnceleniyor → Çözüldü* adımlarından geçirip çözüm notu ekleyebilir.

## İş Takip Panosu (Board)

Görev planlaması ve ilerleme takibi GitHub Projects panosunda yürütülmektedir:
- **Pano bağlantısı:** [Kampüs Destek Takip Panosu (GitHub Projects)](https://github.com/users/nihatdogan48/projects/1)
- **Sütunlar:** `Yapılacak` · `Devam Ediyor` · `Tamamlandı`
- **Tamamlanan Görevler:**
  - [#1 — Yeni arıza talebi oluşturma ve listeleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/1) (PR [#6](https://github.com/nihatdogan48/kampus-destek-takip/pull/6))
  - [#2 — Talep durumu güncelleme, çözüm notu ve filtreleme](https://github.com/nihatdogan48/kampus-destek-takip/issues/2) (PR [#7](https://github.com/nihatdogan48/kampus-destek-takip/pull/7))
- **Planlanan Görevler (`Yapılacak`):** [#3](https://github.com/nihatdogan48/kampus-destek-takip/issues/3), [#4](https://github.com/nihatdogan48/kampus-destek-takip/issues/4), [#5](https://github.com/nihatdogan48/kampus-destek-takip/issues/5)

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

## Geliştirilen İki Özelliği Nasıl Deneyebilirsiniz?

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
