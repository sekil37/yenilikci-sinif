// Veritabanı şeması. "npm run db:kur" ile ya da uygulamanın ilk sorgusunda otomatik kurulur.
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
`;
