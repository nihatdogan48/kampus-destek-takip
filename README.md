# Kampüs Destek Takip

**Kampüs Destek Takip**, üniversite derslik ve laboratuvarlarındaki teknik arızaların (projeksiyon, bilgisayar, ağ, klima vb.) dağınık e-posta veya sözlü bildirimler yerine tek bir merkezden kayıt altına alınması ve takip edilmesi için geliştirilmiş hafif bir web uygulamasıdır.

**Kimin için geliştirildi?**
- **Öğrenciler ve öğretim elemanları:** Dersliklerde karşılaştıkları teknik sorunları bina, oda ve öncelik bilgisiyle saniyeler içinde bildirebilir ve durumunu izleyebilir.
- **Teknik destek personeli:** Açık arıza taleplerini bina, durum ve önceliğe göre süzebilir, talebi *Açık → İnceleniyor → Çözüldü* adımlarından geçirerek çözüm notu ekleyebilir.

## İş Takip Panosu (Board)

Görev planlaması ve ilerleme takibi GitHub Projects panosunda yürütülmektedir:
- **Pano bağlantısı:** *(Pano oluşturulduğunda bağlantı buraya eklenecektir)*
- **Sütunlar:** `Yapılacak` · `Devam Ediyor` · `Tamamlandı`

## Projeyi Çalıştırma

Uygulama harici paket bağımlılığı olmadan **Node.js 20+** ile doğrudan çalışır.

```bash
git clone https://github.com/nihatdogan48/kampus-destek-takip.git
cd kampus-destek-takip
npm start
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde açılır (`PORT` ortam değişkeniyle değiştirilebilir).

Otomatik testleri çalıştırmak için:

```bash
npm test
```

## Geliştirilen İki Özellik ve Nasıl Denenir?

*(İki görev tamamlandıktan sonra adım adım deneme kılavuzu eklenecektir.)*
