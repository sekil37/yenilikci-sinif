"use server";

import { revalidatePath } from "next/cache";
import { islem, sorgu } from "@/lib/db";
import { mevcutKullanici } from "@/lib/oturum";
import { gunlukArizaKullanim } from "@/lib/kota";
import { ARIZA_DURUMLARI, ARIZA_KATEGORILERI, ONCELIKLER } from "@/lib/sabitler";

export async function arizaBildir(_onceki, form) {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { hata: "Oturumunuzun süresi dolmuş. Lütfen yeniden giriş yapın." };

  const konum = String(form.get("konum") ?? "").trim().slice(0, 80);
  const kategori = String(form.get("kategori") ?? "");
  const oncelik = String(form.get("oncelik") ?? "normal");
  const aciklama = String(form.get("aciklama") ?? "").trim().slice(0, 600);
  const degerler = { konum, kategori, oncelik, aciklama };

  if (konum.length < 2) return { hata: "Arızanın nerede olduğunu yazın (ör. Yenilikçi Sınıf, 10-A).", degerler };
  if (!ARIZA_KATEGORILERI.includes(kategori)) return { hata: "Bir arıza türü seçin.", degerler };
  if (!ONCELIKLER[oncelik]) return { hata: "Geçersiz öncelik.", degerler };
  if (aciklama.length < 10) return { hata: "Sorunu biraz daha ayrıntılı anlatın (en az 10 karakter).", degerler };

  try {
    return await islem(async (db) => {
      await db.query("SELECT pg_advisory_xact_lock(2002, $1)", [kullanici.id]);
      const kota = await gunlukArizaKullanim(kullanici.id, db);
      if (kota.kalan <= 0) {
        return {
          hata: `Bugünkü arıza bildirimi hakkınız doldu (${kota.kullanilan}/${kota.hak}). ` +
            "Yeni hak yarın açılır. Acil durumlarda BT sorumlusuna doğrudan ulaşın.",
          kotaDoldu: true,
          degerler,
        };
      }
      await db.query(
        `INSERT INTO arizalar (kullanici_id, konum, kategori, aciklama, oncelik)
         VALUES ($1, $2, $3, $4, $5)`,
        [kullanici.id, konum, kategori, aciklama, oncelik]
      );
      revalidatePath("/ariza");
      revalidatePath("/panel");
      revalidatePath("/yonetim");
      return { basari: `Bildiriminiz alındı. Bugün kalan bildirim hakkınız: ${kota.kalan - 1}.` };
    });
  } catch (hata) {
    console.error("Arıza bildirimi hatası", hata);
    return { hata: "Bildirim kaydedilemedi. Lütfen tekrar deneyin.", degerler };
  }
}

// Yalnızca yönetici: arıza durumunu ve notunu günceller.
export async function arizaGuncelle(form) {
  const kullanici = await mevcutKullanici();
  if (kullanici?.rol !== "yonetici") return;
  const id = Number(form.get("id"));
  const durum = String(form.get("durum") ?? "");
  const not = String(form.get("not") ?? "").trim().slice(0, 300);
  if (!Number.isInteger(id) || !ARIZA_DURUMLARI[durum]) return;
  await sorgu(
    "UPDATE arizalar SET durum = $2, yonetici_notu = $3, guncelleme = now() WHERE id = $1",
    [id, durum, not]
  );
  revalidatePath("/yonetim");
  revalidatePath("/ariza");
  revalidatePath("/panel");
}
