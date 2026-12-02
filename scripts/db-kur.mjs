// Tabloları elle kurmak için: DATABASE_URL=... npm run db:kur
// (Uygulama ilk sorguda da tabloları otomatik oluşturur.)
import pg from "pg";
import { SEMA_SQL } from "../db/sema.js";

const adres = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!adres) {
  console.error("DATABASE_URL tanımlı değil.");
  process.exit(1);
}
const yerel = /localhost|127\.0\.0\.1|host=\/tmp/.test(adres);
const istemci = new pg.Client({ connectionString: adres, ssl: yerel ? false : { rejectUnauthorized: false } });
await istemci.connect();
await istemci.query(SEMA_SQL);
const { rows } = await istemci.query(
  "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1"
);
console.log("Tablolar hazır:", rows.map((r) => r.table_name).join(", "));
await istemci.end();
