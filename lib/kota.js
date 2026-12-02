import "server-only";
import { sorgu } from "@/lib/db";
import { bugun, gunEkle, haftaBasi } from "@/lib/tarih";

// Haftalık rezervasyon kotası: kullanıcının bir takvim haftasında (Pzt–Cum)
// sahip olabileceği ders saati sayısı. İptal edilen rezervasyon hakkı geri verir.
export async function haftalikKullanim(kullaniciId, haftaninBiriGunu, db = { query: sorgu }) {
  const bas = haftaBasi(haftaninBiriGunu);
  const { rows } = await db.query(
    `SELECT
       (SELECT haftalik_rezervasyon_hakki FROM kullanicilar WHERE id = $1) AS hak,
       (SELECT count(*)::int FROM rezervasyonlar
         WHERE kullanici_id = $1 AND tarih >= $2::date AND tarih < $2::date + 7) AS kullanilan`,
    [kullaniciId, bas]
  );
  const hak = rows[0]?.hak ?? 0;
  const kullanilan = rows[0]?.kullanilan ?? 0;
  return { haftaBasi: bas, hak, kullanilan, kalan: Math.max(hak - kullanilan, 0) };
}

export async function rezervasyonKotaOzeti(kullaniciId) {
  const bu = haftaBasi(bugun());
  const [buHafta, gelecekHafta] = await Promise.all([
    haftalikKullanim(kullaniciId, bu),
    haftalikKullanim(kullaniciId, gunEkle(bu, 7)),
  ]);
  return { buHafta, gelecekHafta };
}

// Günlük arıza bildirimi kotası: Türkiye saatine göre bugün açılan bildirim sayısı.
export async function gunlukArizaKullanim(kullaniciId, db = { query: sorgu }) {
  const { rows } = await db.query(
    `SELECT
       (SELECT gunluk_ariza_hakki FROM kullanicilar WHERE id = $1) AS hak,
       (SELECT count(*)::int FROM arizalar
         WHERE kullanici_id = $1
           AND (olusturma AT TIME ZONE 'Europe/Istanbul')::date = $2::date) AS kullanilan`,
    [kullaniciId, bugun()]
  );
  const hak = rows[0]?.hak ?? 0;
  const kullanilan = rows[0]?.kullanilan ?? 0;
  return { hak, kullanilan, kalan: Math.max(hak - kullanilan, 0) };
}
