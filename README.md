# GölSınıf – Yenilikçi Sınıf Yönetim Sistemi

**Kastamonu Göl Anadolu Lisesi** için geliştirilmiş, öğretmenlerin **yenilikçi sınıf / BT sınıfı / fen laboratuvarı** gibi ortak mekânları ders saati bazında ayırttığı ve sınıflardaki **teknik arızaları** bildirip takip ettiği bir web uygulaması.

🔗 **Canlı adres:** https://golsinif.vercel.app

---

## Hangi problemi çözüyor?

Okulumuzdaki yenilikçi sınıf; etkileşimli tahta, tabletler, robotik ve kodlama setleriyle donatılmış ama kullanımı **sözlü anlaşma ve kâğıt çizelgeyle** yürüyordu. Bunun sonuçları:

- Aynı ders saatine iki öğretmenin gelmesi (çakışma),
- Mekânı hep aynı birkaç öğretmenin kullanması, diğer branşların erişememesi,
- Akıllı tahta, projeksiyon ya da internet arızalarının koridorda söylenip unutulması.

GölSınıf bu üç sorunu tek uygulamada çözer: **çakışmasız rezervasyon**, **adil kullanım kotası** ve **izlenebilir arıza bildirimi**.

## Eğitsel değer: hangi öğrenme çıktısını hedefliyor?

- **Teknoloji destekli öğretimin yaygınlaşması:** Her rezervasyonda öğretmen "dersin amacı / hedeflenen kazanımı" yazar. Böylece yenilikçi sınıf ders amacına bağlı, planlı bir öğrenme ortamı olarak kullanılır.
- **Adil erişim:** Haftalık kota sayesinde mekân tek bir branşın tekelinde kalmaz. Yönetim panelindeki "branşlara göre kullanım" grafiği, sınıfı az kullanan zümreleri gösterir ve onlara yönelik hizmet içi destek planlanabilir.
- **Kesintisiz ders:** Arızalar kayıt altına alınıp hızlı çözüldüğü için dijital etkinlikler teknik sorun yüzünden yarıda kalmaz.

## Kimler için?

| Rol | Neler yapabilir? |
|---|---|
| **Öğretmen** | Kayıt olur, giriş yapar; haftalık takvimden boş ders saatini ayırtır, rezervasyonunu iptal eder; arıza bildirir ve durumunu izler; panelinde kalan haklarını görür. |
| **Yönetici** (BT öğretmeni / müdür yardımcısı) | Tüm bunlara ek olarak arızaların durumunu günceller (Beklemede → İnceleniyor → Çözüldü) ve not ekler, öğretmenlerin kotalarını ve rollerini değiştirir, mekân ekler ya da rezervasyona kapatır, aylık kullanım istatistiklerini görür. |

> Sisteme **ilk kayıt olan kişi otomatik olarak yönetici** olur. Sonraki kayıtlar öğretmen rolüyle başlar; yönetici, yönetim panelinden başka birini de yönetici yapabilir.

## Nasıl kullanılır?

1. **Kayıt ol:** Ad soyad, e-posta, branş ve şifre (en az 8 karakter, harf + rakam) girin.
2. **Rezervasyon:** Üst menüden *Rezervasyon*'a girin, mekânı seçin, boş bir ders saatine dokunun. Sınıfınızı (ör. 10-A) ve dersin amacını yazıp onaylayın.
3. **Arıza bildir:** *Arıza Bildir* sayfasında konumu, arıza türünü, önceliği ve açıklamayı yazın. Önce "Okuldaki açık arızalar" listesine bakarak aynı sorunu tekrar bildirmekten kaçının.
4. **Panelim:** Kalan kullanım haklarınızı, yaklaşan rezervasyonlarınızı ve arıza bildirimlerinizin durumunu görün.
5. **Çıkış:** Menüdeki *Çıkış* ile oturumu güvenle kapatın.

## Kullanım limitleri (kota)

| Kota | Varsayılan | Yenilenme | Limit dolunca |
|---|---|---|---|
| Rezervasyon | Haftada **6 ders saati** (her takvim haftası ayrı sayılır) | Her **pazartesi** | Takvimdeki boş saatler "Hak doldu" olarak kilitlenir, uyarı gösterilir. İptal edilen rezervasyon hakkı geri verir. |
| Arıza bildirimi | Günde **3 bildirim** | Her gün **gece yarısı** (Türkiye saati) | Form uyarı verir, yeni bildirim kabul edilmez. |

Kotalar kişi bazında veritabanında tutulur. Yönetici, proje haftası gibi durumlarda bir öğretmenin hakkını artırabilir. Kota kontrolü sunucuda, veritabanı işlemi (transaction) ve kullanıcı bazlı kilit ile yapılır. Bu sayede aynı anda gönderilen isteklerle limit aşılamaz.

## Teknik altyapı

- **Next.js 15 (App Router, Node.js)**: Sunucu bileşenleri ve Server Actions. Veritabanı sorguları yalnızca sunucuda çalışır.
- **Neon Postgres** (Vercel Marketplace üzerinden): Tablolar `kullanicilar`, `mekanlar`, `rezervasyonlar`, `arizalar`.
- **Kimlik doğrulama:** Şifreler **bcrypt** (12 tur) ile özetlenerek saklanır. Oturum, **HS256 imzalı JWT** taşıyan `httpOnly`, `secure`, `sameSite=lax` bir çerezle yönetilir (7 gün).
- **Yetkilendirme:** `middleware.js` giriş yapmamış kullanıcıyı korumalı sayfalardan (`/panel`, `/takvim`, `/ariza`, `/yonetim`) giriş sayfasına yönlendirir. Her sayfa ve işlem ayrıca sunucuda kullanıcıyı ve rolünü yeniden doğrular.
- **Anahtar güvenliği:** Kodda ve depoda hiçbir gizli anahtar yoktur. `DATABASE_URL` ve `AUTH_SECRET` yalnızca Vercel ortam değişkenlerinde tutulur. `.env*` dosyaları `.gitignore` ile depodan hariç tutulur.
- **Tasarım:** "Göl" temalı renk paleti (göl mavisi, kıyı yeşili, güneş sarısı), Plus Jakarta Sans yazı tipi, mobil öncelikli duyarlı arayüz. Telefonda takvim tek sütuna iner ve geçmiş günler gizlenir.

### Klasör yapısı

```
app/
  actions/        # Sunucu işlemleri (hesap, rezervasyon, arıza, yönetim)
  panel/ takvim/ ariza/ yonetim/ giris/ kayit/
components/       # Arayüz bileşenleri (takvim ızgarası, kota çubuğu, formlar)
db/sema.js        # Veritabanı şeması
lib/              # db bağlantısı, oturum, kota, tarih yardımcıları
middleware.js     # Giriş yapmamış kullanıcıyı yönlendirme
```

## Yerelde çalıştırma

```bash
npm install
cp .env.example .env.local      # DATABASE_URL ve AUTH_SECRET değerlerini girin
npm run db:kur                  # (isteğe bağlı) tabloları oluşturur; uygulama ilk açılışta da kurar
npm run dev
```

`AUTH_SECRET` üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Vercel'e yayınlama

1. Depoyu Vercel'e bağlayın (Import Project).
2. **Storage → Create Database → Neon** ile veritabanını oluşturup projeye bağlayın. `DATABASE_URL` otomatik eklenir.
3. **Settings → Environment Variables** bölümüne `AUTH_SECRET` ekleyin.
4. Yeniden dağıtın (redeploy). Tablolar ilk istekte otomatik oluşturulur.

## Geliştirme süreci (iterasyonlar)

1. **İterasyon 1:** Proje iskeleti, Postgres şeması, kayıt / giriş / çıkış, JWT oturumu, korumalı sayfalar.
2. **İterasyon 2:** Mekânlar, haftalık rezervasyon takvimi, çakışma kontrolü, haftalık kullanım kotası ve panelde kalan hak göstergesi.
3. **İterasyon 3:** Arıza bildirimi modülü ve günlük bildirim kotası, yönetim paneli (istatistikler, arıza durumu, kişiye özel kota, mekân yönetimi), mobil iyileştirmeler ve bu README.

---

Geliştiren: Bilişim Teknolojileri Öğretmeni, Kastamonu Göl Anadolu Lisesi
