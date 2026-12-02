"use client";

import { useActionState } from "react";
import Link from "next/link";
import { kayitOl } from "@/app/actions/hesap";
import { BRANSLAR } from "@/lib/sabitler";

export default function KayitFormu() {
  const [durum, eylem, bekliyor] = useActionState(kayitOl, null);
  const d = durum?.degerler ?? {};

  return (
    <form action={eylem} className="form">
      {durum?.hata && <div className="uyari hata" role="alert">{durum.hata}</div>}
      <div className="alan">
        <label htmlFor="adSoyad">Ad Soyad</label>
        <input id="adSoyad" name="adSoyad" autoComplete="name" required defaultValue={d.adSoyad ?? ""} />
      </div>
      <div className="alan">
        <label htmlFor="eposta">E-posta</label>
        <input id="eposta" name="eposta" type="email" autoComplete="email" required defaultValue={d.eposta ?? ""} />
      </div>
      <div className="alan">
        <label htmlFor="brans">Branş</label>
        <select id="brans" name="brans" required defaultValue={d.brans ?? ""}>
          <option value="" disabled>Branşınızı seçin</option>
          {BRANSLAR.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div className="alan">
        <label htmlFor="sifre">Şifre</label>
        <input id="sifre" name="sifre" type="password" autoComplete="new-password" minLength={8} required />
        <span className="ipucu">En az 8 karakter; en az bir harf ve bir rakam.</span>
      </div>
      <div className="alan">
        <label htmlFor="sifreTekrar">Şifre (tekrar)</label>
        <input id="sifreTekrar" name="sifreTekrar" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <button className="dugme tam" type="submit" disabled={bekliyor}>
        {bekliyor ? "Hesap oluşturuluyor…" : "Kayıt ol"}
      </button>
      <p className="kucuk soluk">
        Zaten hesabınız var mı? <Link href="/giris">Giriş yapın</Link>
      </p>
    </form>
  );
}
