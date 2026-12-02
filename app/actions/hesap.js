"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sorgu } from "@/lib/db";
import { oturumAc, oturumKapat } from "@/lib/oturum";

// Olmayan hesaplar için karşılaştırmada kullanılan sahte özet (zamanlama saldırısına karşı).
const SAHTE_OZET = bcrypt.hashSync("golsinif-sahte-sifre", 12);
const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function temizle(deger, enFazla = 120) {
  return String(deger ?? "").trim().slice(0, enFazla);
}

export async function kayitOl(_onceki, form) {
  const adSoyad = temizle(form.get("adSoyad"), 80);
  const eposta = temizle(form.get("eposta")).toLowerCase();
  const brans = temizle(form.get("brans"), 60);
  const sifre = String(form.get("sifre") ?? "");
  const sifreTekrar = String(form.get("sifreTekrar") ?? "");
  const degerler = { adSoyad, eposta, brans };

  if (adSoyad.length < 3) return { hata: "Lütfen adınızı ve soyadınızı yazın.", degerler };
  if (!EPOSTA_DESENI.test(eposta)) return { hata: "Geçerli bir e-posta adresi yazın.", degerler };
  if (!brans) return { hata: "Lütfen branşınızı seçin.", degerler };
  if (sifre.length < 8) return { hata: "Şifre en az 8 karakter olmalı.", degerler };
  if (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(sifre) || !/\d/.test(sifre)) {
    return { hata: "Şifre en az bir harf ve bir rakam içermeli.", degerler };
  }
  if (sifre !== sifreTekrar) return { hata: "Şifreler birbiriyle eşleşmiyor.", degerler };

  const { rows: mevcut } = await sorgu("SELECT 1 FROM kullanicilar WHERE eposta = $1", [eposta]);
  if (mevcut.length) return { hata: "Bu e-posta adresiyle zaten bir hesap var.", degerler };

  // Şifre düz metin olarak değil, bcrypt özeti olarak saklanır.
  const sifreOzeti = await bcrypt.hash(sifre, 12);

  // Sisteme kayıt olan ilk kişi yönetici olur; sonrakiler öğretmen rolüyle başlar.
  const { rows } = await sorgu(
    `INSERT INTO kullanicilar (ad_soyad, eposta, sifre_ozeti, brans, rol)
     VALUES ($1, $2, $3, $4,
       CASE WHEN EXISTS (SELECT 1 FROM kullanicilar) THEN 'ogretmen' ELSE 'yonetici' END)
     ON CONFLICT (eposta) DO NOTHING
     RETURNING id, rol`,
    [adSoyad, eposta, sifreOzeti, brans]
  );
  if (!rows[0]) return { hata: "Bu e-posta adresiyle zaten bir hesap var.", degerler };

  await oturumAc(rows[0]);
  redirect("/panel?hosgeldin=1");
}

export async function girisYap(_onceki, form) {
  const eposta = temizle(form.get("eposta")).toLowerCase();
  const sifre = String(form.get("sifre") ?? "");
  const degerler = { eposta };

  if (!eposta || !sifre) return { hata: "E-posta ve şifrenizi yazın.", degerler };

  const { rows } = await sorgu(
    "SELECT id, rol, sifre_ozeti FROM kullanicilar WHERE eposta = $1",
    [eposta]
  );
  const kullanici = rows[0];
  // Kullanıcı yoksa da karşılaştırma yapılır; böylece yanıt süresi hesabın varlığını ele vermez.
  const dogru = await bcrypt.compare(
    sifre,
    kullanici?.sifre_ozeti ?? SAHTE_OZET
  );
  if (!kullanici || !dogru) return { hata: "E-posta veya şifre hatalı.", degerler };

  await oturumAc(kullanici);
  redirect("/panel");
}

export async function cikisYap() {
  await oturumKapat();
  redirect("/giris?cikis=1");
}
