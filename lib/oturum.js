import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { sorgu } from "@/lib/db";

export const CEREZ_ADI = "golsinif_oturum";
const SURE_SANIYE = 60 * 60 * 24 * 7; // 7 gün

function anahtar() {
  const gizli = process.env.AUTH_SECRET;
  if (!gizli || gizli.length < 32) {
    throw new Error("AUTH_SECRET en az 32 karakter olmalı ve ortam değişkeni olarak tanımlanmalı.");
  }
  return new TextEncoder().encode(gizli);
}

export async function oturumAc(kullanici) {
  const belirtec = await new SignJWT({ rol: kullanici.rol })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(kullanici.id))
    .setIssuedAt()
    .setExpirationTime(`${SURE_SANIYE}s`)
    .sign(anahtar());

  const cerezler = await cookies();
  cerezler.set(CEREZ_ADI, belirtec, {
    httpOnly: true, // JavaScript ile okunamaz
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SURE_SANIYE,
  });
}

export async function oturumKapat() {
  const cerezler = await cookies();
  cerezler.delete(CEREZ_ADI);
}

async function belirteciCoz() {
  const cerezler = await cookies();
  const belirtec = cerezler.get(CEREZ_ADI)?.value;
  if (!belirtec) return null;
  try {
    const { payload } = await jwtVerify(belirtec, anahtar(), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

// Geçerli kullanıcıyı veritabanından getirir (silinmiş kullanıcının eski çerezi işe yaramaz).
export async function mevcutKullanici() {
  const yuk = await belirteciCoz();
  if (!yuk?.sub) return null;
  const { rows } = await sorgu(
    "SELECT id, ad_soyad, eposta, brans, rol FROM kullanicilar WHERE id = $1",
    [Number(yuk.sub)]
  );
  return rows[0] ?? null;
}

// Korumalı sayfalarda kullanılır: giriş yoksa giriş sayfasına yönlendirir.
export async function girisGerekli() {
  const kullanici = await mevcutKullanici();
  if (!kullanici) redirect("/giris");
  return kullanici;
}

export async function yoneticiGerekli() {
  const kullanici = await girisGerekli();
  if (kullanici.rol !== "yonetici") redirect("/panel");
  return kullanici;
}
