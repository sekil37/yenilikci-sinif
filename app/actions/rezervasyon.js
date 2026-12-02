"use server";

import { revalidatePath } from "next/cache";
import { islem, sorgu } from "@/lib/db";
import { mevcutKullanici } from "@/lib/oturum";
import { haftalikKullanim } from "@/lib/kota";
import { bugun, gecerliTarihMi, gunFarki, haftaIciMi, ILERI_GUN_SINIRI } from "@/lib/tarih";

export async function rezervasyonYap(_onceki, form) {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { hata: "Oturumunuzun süresi dolmuş. Lütfen yeniden giriş yapın." };

  const mekanId = Number(form.get("mekanId"));
  const tarih = String(form.get("tarih") ?? "");
  const dersSaati = Number(form.get("dersSaati"));
  const sinif = String(form.get("sinif") ?? "").trim().slice(0, 20);
  const amac = String(form.get("amac") ?? "").trim().slice(0, 300);

  if (!Number.isInteger(mekanId) || mekanId < 1) return { hata: "Geçersiz mekân." };
  if (!gecerliTarihMi(tarih) || !haftaIciMi(tarih)) return { hata: "Yalnızca hafta içi günler için rezervasyon yapılabilir." };
  if (!Number.isInteger(dersSaati) || dersSaati < 1 || dersSaati > 8) return { hata: "Geçersiz ders saati." };
  const fark = gunFarki(bugun(), tarih);
  if (fark < 0) return { hata: "Geçmiş bir gün için rezervasyon yapılamaz." };
  if (fark > ILERI_GUN_SINIRI) return { hata: `En fazla ${ILERI_GUN_SINIRI} gün sonrası için rezervasyon yapılabilir.` };
  if (sinif.length < 2) return { hata: "Hangi sınıfla geleceğinizi yazın (ör. 10-A)." };
  if (amac.length < 10) return { hata: "Dersin amacını / hedeflenen kazanımı kısaca yazın (en az 10 karakter)." };

  try {
    return await islem(async (db) => {
      // Aynı kullanıcının eşzamanlı istekleri sırayla işlenir; kota aşılamaz.
      await db.query("SELECT pg_advisory_xact_lock(1001, $1)", [kullanici.id]);

      const { rows: mekan } = await db.query("SELECT ad FROM mekanlar WHERE id = $1 AND aktif", [mekanId]);
      if (!mekan[0]) return { hata: "Bu mekân şu anda rezervasyona kapalı." };

      const kota = await haftalikKullanim(kullanici.id, tarih, db);
      if (kota.kalan <= 0) {
        return {
          hata: `Haftalık rezervasyon hakkınız doldu (${kota.kullanilan}/${kota.hak} ders saati). ` +
            "Yeni hak pazartesi açılır; isterseniz bu haftaki bir rezervasyonunuzu iptal edebilirsiniz.",
          kotaDoldu: true,
        };
      }

      const { rows } = await db.query(
        `INSERT INTO rezervasyonlar (kullanici_id, mekan_id, tarih, ders_saati, sinif, amac)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (mekan_id, tarih, ders_saati) DO NOTHING
         RETURNING id`,
        [kullanici.id, mekanId, tarih, dersSaati, sinif, amac]
      );
      if (!rows[0]) return { hata: "Bu ders saati az önce başka bir öğretmen tarafından ayrıldı." };

      revalidatePath("/takvim");
      revalidatePath("/panel");
      return {
        basari: `${mekan[0].ad}, ${dersSaati}. ders için ayrıldı. Bu hafta kalan hakkınız: ${kota.kalan - 1}.`,
      };
    });
  } catch (hata) {
    console.error("Rezervasyon hatası", hata);
    return { hata: "Rezervasyon kaydedilemedi. Lütfen tekrar deneyin." };
  }
}

export async function rezervasyonIptal(form) {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return;
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;

  // Öğretmen yalnızca kendi rezervasyonunu, yönetici herkesinkini iptal edebilir.
  await sorgu(
    `DELETE FROM rezervasyonlar
     WHERE id = $1 AND tarih >= $2::date AND (kullanici_id = $3 OR $4)`,
    [id, bugun(), kullanici.id, kullanici.rol === "yonetici"]
  );
  revalidatePath("/takvim");
  revalidatePath("/panel");
  revalidatePath("/yonetim");
}
