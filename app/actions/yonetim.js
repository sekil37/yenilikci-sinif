"use server";

import { revalidatePath } from "next/cache";
import { sorgu } from "@/lib/db";
import { mevcutKullanici } from "@/lib/oturum";

async function yoneticiMi() {
  const k = await mevcutKullanici();
  return k?.rol === "yonetici" ? k : null;
}

// Öğretmenin kişisel kotalarını ve rolünü günceller.
export async function kullaniciGuncelle(form) {
  const yonetici = await yoneticiMi();
  if (!yonetici) return;
  const id = Number(form.get("id"));
  const haftalik = Math.min(Math.max(Number(form.get("haftalik")) || 0, 0), 40);
  const gunluk = Math.min(Math.max(Number(form.get("gunluk")) || 0, 0), 20);
  let rol = form.get("rol") === "yonetici" ? "yonetici" : "ogretmen";
  if (id === yonetici.id) rol = "yonetici"; // yönetici kendi yetkisini yanlışlıkla kaldıramaz
  if (!Number.isInteger(id)) return;
  await sorgu(
    `UPDATE kullanicilar SET haftalik_rezervasyon_hakki = $2, gunluk_ariza_hakki = $3, rol = $4 WHERE id = $1`,
    [id, haftalik, gunluk, rol]
  );
  revalidatePath("/yonetim");
}

export async function mekanEkle(form) {
  if (!(await yoneticiMi())) return;
  const ad = String(form.get("ad") ?? "").trim().slice(0, 60);
  const aciklama = String(form.get("aciklama") ?? "").trim().slice(0, 160);
  if (ad.length < 2) return;
  await sorgu(
    `INSERT INTO mekanlar (ad, aciklama, sira)
     VALUES ($1, $2, (SELECT COALESCE(max(sira), 0) + 1 FROM mekanlar))
     ON CONFLICT (ad) DO UPDATE SET aktif = true, aciklama = EXCLUDED.aciklama`,
    [ad, aciklama]
  );
  revalidatePath("/yonetim");
  revalidatePath("/takvim");
}

export async function mekanDurum(form) {
  if (!(await yoneticiMi())) return;
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await sorgu("UPDATE mekanlar SET aktif = NOT aktif WHERE id = $1", [id]);
  revalidatePath("/yonetim");
  revalidatePath("/takvim");
}
