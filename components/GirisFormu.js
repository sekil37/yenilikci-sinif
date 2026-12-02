"use client";

import { useActionState } from "react";
import Link from "next/link";
import { girisYap } from "@/app/actions/hesap";

export default function GirisFormu({ mesaj }) {
  const [durum, eylem, bekliyor] = useActionState(girisYap, null);

  return (
    <form action={eylem} className="form">
      {mesaj && <div className={`uyari ${mesaj.tur}`}>{mesaj.metin}</div>}
      {durum?.hata && <div className="uyari hata" role="alert">{durum.hata}</div>}
      <div className="alan">
        <label htmlFor="eposta">E-posta</label>
        <input id="eposta" name="eposta" type="email" autoComplete="email" required
          defaultValue={durum?.degerler?.eposta ?? ""} />
      </div>
      <div className="alan">
        <label htmlFor="sifre">Şifre</label>
        <input id="sifre" name="sifre" type="password" autoComplete="current-password" required />
      </div>
      <button className="dugme tam" type="submit" disabled={bekliyor}>
        {bekliyor ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
      <p className="kucuk soluk">
        Hesabınız yok mu? <Link href="/kayit">Kayıt olun</Link>
      </p>
    </form>
  );
}
