// Veritabanı şeması. "npm run db:kur" ile ya da uygulamanın ilk sorgusunda otomatik kurulur.
// Tüm ifadeler tekrar çalıştırılabilir (IF NOT EXISTS / ON CONFLICT).
export const SEMA_SQL = `
CREATE TABLE IF NOT EXISTS kullanicilar (
  id            SERIAL PRIMARY KEY,
  ad_soyad      TEXT NOT NULL,
  eposta        TEXT NOT NULL UNIQUE,
  sifre_ozeti   TEXT NOT NULL,
  brans         TEXT NOT NULL,
  rol           TEXT NOT NULL DEFAULT 'ogretmen' CHECK (rol IN ('ogretmen', 'yonetici')),
  olusturma     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Kişiye özel kota (yönetici değiştirebilir)
ALTER TABLE kullanicilar ADD COLUMN IF NOT EXISTS haftalik_rezervasyon_hakki INT NOT NULL DEFAULT 6;
ALTER TABLE kullanicilar ADD COLUMN IF NOT EXISTS gunluk_ariza_hakki INT NOT NULL DEFAULT 3;

CREATE TABLE IF NOT EXISTS mekanlar (
  id         SERIAL PRIMARY KEY,
  ad         TEXT NOT NULL UNIQUE,
  aciklama   TEXT NOT NULL DEFAULT '',
  aktif      BOOLEAN NOT NULL DEFAULT true,
  sira       INT NOT NULL DEFAULT 0
);

INSERT INTO mekanlar (ad, aciklama, sira) VALUES
  ('Yenilikçi Sınıf', 'Etkileşimli tahta, öğrenci tabletleri, robotik ve kodlama setleri', 1),
  ('BT Sınıfı', 'Öğrenci bilgisayarları ve projeksiyon', 2),
  ('Fen Laboratuvarı', 'Deney düzenekleri ve laboratuvar malzemeleri', 3)
ON CONFLICT (ad) DO NOTHING;

CREATE TABLE IF NOT EXISTS rezervasyonlar (
  id           SERIAL PRIMARY KEY,
  kullanici_id INT NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  mekan_id     INT NOT NULL REFERENCES mekanlar(id) ON DELETE CASCADE,
  tarih        DATE NOT NULL,
  ders_saati   INT NOT NULL CHECK (ders_saati BETWEEN 1 AND 8),
  sinif        TEXT NOT NULL,
  amac         TEXT NOT NULL,
  olusturma    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (mekan_id, tarih, ders_saati)
);
CREATE INDEX IF NOT EXISTS rezervasyon_kullanici_tarih ON rezervasyonlar (kullanici_id, tarih);

CREATE TABLE IF NOT EXISTS arizalar (
  id             SERIAL PRIMARY KEY,
  kullanici_id   INT NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  konum          TEXT NOT NULL,
  kategori       TEXT NOT NULL,
  aciklama       TEXT NOT NULL,
  oncelik        TEXT NOT NULL DEFAULT 'normal' CHECK (oncelik IN ('dusuk', 'normal', 'acil')),
  durum          TEXT NOT NULL DEFAULT 'beklemede' CHECK (durum IN ('beklemede', 'inceleniyor', 'cozuldu')),
  yonetici_notu  TEXT NOT NULL DEFAULT '',
  olusturma      TIMESTAMPTZ NOT NULL DEFAULT now(),
  guncelleme     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ariza_kullanici_zaman ON arizalar (kullanici_id, olusturma);
`;
