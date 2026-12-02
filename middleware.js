import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const CEREZ_ADI = "golsinif_oturum";
const KORUMALI = ["/panel", "/takvim", "/ariza", "/yonetim"];
const MISAFIR = ["/giris", "/kayit"];

async function gecerliMi(belirtec) {
  if (!belirtec || !process.env.AUTH_SECRET) return false;
  try {
    await jwtVerify(belirtec, new TextEncoder().encode(process.env.AUTH_SECRET), {
      algorithms: ["HS256"],
    });
    return true;
  } catch {
    return false;
  }
}

export async function middleware(istek) {
  const { pathname } = istek.nextUrl;
  const girisli = await gecerliMi(istek.cookies.get(CEREZ_ADI)?.value);

  if (KORUMALI.some((y) => pathname.startsWith(y)) && !girisli) {
    const adres = new URL("/giris", istek.url);
    adres.searchParams.set("uyari", "giris-gerekli");
    return NextResponse.redirect(adres);
  }
  if (MISAFIR.some((y) => pathname.startsWith(y)) && girisli) {
    return NextResponse.redirect(new URL("/panel", istek.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*", "/takvim/:path*", "/ariza/:path*", "/yonetim/:path*", "/giris", "/kayit"],
};
