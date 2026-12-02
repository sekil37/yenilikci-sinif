// Tüm tarih hesapları Türkiye saatine göre yapılır (sunucu UTC'de çalışsa bile).
const SAAT_DILIMI = "Europe/Istanbul";

export const GUN_ADLARI = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma"];
export const DERS_SAATLERI = [1, 2, 3, 4, 5, 6, 7, 8];
export const ILERI_GUN_SINIRI = 21; // en fazla 3 hafta sonrasına rezervasyon

// "YYYY-MM-DD" biçiminde bugünün tarihi (İstanbul)
export function bugun() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SAAT_DILIMI }).format(new Date());
}

// Tarih dizgileri UTC gece yarısı olarak işlenir; böylece gün kayması olmaz.
function dizgidenTarih(dizgi) {
  const [y, a, g] = dizgi.split("-").map(Number);
  return new Date(Date.UTC(y, a - 1, g));
}
function tarihtenDizgi(t) {
  return t.toISOString().slice(0, 10);
}

export function gecerliTarihMi(dizgi) {
  return typeof dizgi === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dizgi) && !isNaN(dizgidenTarih(dizgi));
}

export function gunEkle(dizgi, gun) {
  const t = dizgidenTarih(dizgi);
  t.setUTCDate(t.getUTCDate() + gun);
  return tarihtenDizgi(t);
}

// Verilen tarihin haftasının pazartesisi
export function haftaBasi(dizgi) {
  const t = dizgidenTarih(dizgi);
  const gun = (t.getUTCDay() + 6) % 7; // pazartesi = 0
  t.setUTCDate(t.getUTCDate() - gun);
  return tarihtenDizgi(t);
}

export function haftaIciMi(dizgi) {
  const g = dizgidenTarih(dizgi).getUTCDay();
  return g >= 1 && g <= 5;
}

export function gunFarki(a, b) {
  return Math.round((dizgidenTarih(b) - dizgidenTarih(a)) / 86400000);
}

export function okunurTarih(dizgi, secenek = { day: "numeric", month: "long", weekday: "long" }) {
  return new Intl.DateTimeFormat("tr-TR", { ...secenek, timeZone: "UTC" }).format(dizgidenTarih(dizgi));
}

export function kisaTarih(dizgi) {
  return okunurTarih(dizgi, { day: "numeric", month: "short" });
}
