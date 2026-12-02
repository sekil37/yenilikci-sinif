import Link from "next/link";
import { mevcutKullanici } from "@/lib/oturum";
import { cikisYap } from "@/app/actions/hesap";
import { UYGULAMA_ADI } from "@/lib/sabitler";

export default async function UstCubuk() {
  let kullanici = null;
  try {
    kullanici = await mevcutKullanici();
  } catch {
    kullanici = null;
  }

  return (
    <header className="ust">
      <div className="kapsayici ust-ic">
        <Link href={kullanici ? "/panel" : "/"} className="logo" aria-label={`${UYGULAMA_ADI} ana sayfa`}>
          <span className="logo-plaka">
            <img src="/logo.png" alt="Yenilikçi Sınıf" width={116} height={48} />
          </span>
        </Link>
        <nav className="menu" aria-label="Ana menü">
          {kullanici ? (
            <>
              <Link href="/panel">Panelim</Link>
              <Link href="/takvim">Rezervasyon</Link>
              <Link href="/ariza">Arıza Bildir</Link>
              {kullanici.rol === "yonetici" && <Link href="/yonetim">Yönetim</Link>}
              <form action={cikisYap}>
                <button className="baglanti" type="submit">Çıkış</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/giris">Giriş yap</Link>
              <Link href="/kayit">Kayıt ol</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
