import "server-only";
import { Pool } from "pg";
import { SEMA_SQL } from "@/db/sema";

// Bağlantı adresi yalnızca sunucu tarafında, ortam değişkeninden okunur.
// Vercel + Neon entegrasyonu DATABASE_URL (ve POSTGRES_URL) değişkenini otomatik ekler.
const baglantiAdresi = process.env.DATABASE_URL || process.env.POSTGRES_URL;

const globalIcin = globalThis;

function havuzOlustur() {
  if (!baglantiAdresi) {
    throw new Error("DATABASE_URL tanımlı değil. Vercel'de Neon veritabanını projeye bağlayın.");
  }
  const yerel = /localhost|127\.0\.0\.1|host=\/tmp/.test(baglantiAdresi);
  return new Pool({
    connectionString: baglantiAdresi,
    ssl: yerel ? false : { rejectUnauthorized: false },
    max: 3,
  });
}

export function havuz() {
  if (!globalIcin.__golsinifHavuz) globalIcin.__golsinifHavuz = havuzOlustur();
  return globalIcin.__golsinifHavuz;
}

// Tablolar ilk sorguda (yoksa) oluşturulur. Her sunucu örneğinde bir kez çalışır.
async function semayiHazirla() {
  if (!globalIcin.__golsinifSema) {
    globalIcin.__golsinifSema = havuz()
      .query(SEMA_SQL)
      .catch((hata) => {
        globalIcin.__golsinifSema = null;
        throw hata;
      });
  }
  return globalIcin.__golsinifSema;
}

export async function sorgu(metin, parametreler = []) {
  await semayiHazirla();
  return havuz().query(metin, parametreler);
}

// Birden fazla sorguyu tek işlemde (transaction) çalıştırır; hata olursa geri alır.
export async function islem(fonksiyon) {
  await semayiHazirla();
  const istemci = await havuz().connect();
  try {
    await istemci.query("BEGIN");
    const sonuc = await fonksiyon(istemci);
    await istemci.query("COMMIT");
    return sonuc;
  } catch (hata) {
    await istemci.query("ROLLBACK").catch(() => {});
    throw hata;
  } finally {
    istemci.release();
  }
}
