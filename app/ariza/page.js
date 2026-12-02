import { girisGerekli } from "@/lib/oturum";
import { sorgu } from "@/lib/db";
import { gunlukArizaKullanim } from "@/lib/kota";
import ArizaFormu from "@/components/ArizaFormu";
import ArizaKarti from "@/components/ArizaKarti";
import KotaCubugu from "@/components/KotaCubugu";

export const metadata = { title: "Arıza Bildir · Yenilikçi Sınıf" };

export default async function ArizaSayfasi() {
  const kullanici = await girisGerekli();

  const [{ rows: mekanlar }, kota, { rows: benim }, { rows: acik }] = await Promise.all([
    sorgu("SELECT id, ad FROM mekanlar WHERE aktif ORDER BY sira, ad"),
    gunlukArizaKullanim(kullanici.id),
    sorgu(
      `SELECT * FROM arizalar WHERE kullanici_id = $1 ORDER BY olusturma DESC LIMIT 15`,
      [kullanici.id]
    ),
    sorgu(
      `SELECT a.*, k.ad_soyad FROM arizalar a JOIN kullanicilar k ON k.id = a.kullanici_id
        WHERE a.durum <> 'cozuldu' AND a.kullanici_id <> $1
        ORDER BY a.olusturma DESC LIMIT 10`,
      [kullanici.id]
    ),
  ]);

  return (
    <div className="izgara" style={{ gap: "1.25rem" }}>
      <div>
        <h1>Arıza bildir</h1>
        <p className="soluk">Bozuk bir cihazı bildirin; BT sorumlusu durumu güncelledikçe buradan takip edin.</p>
      </div>

      <div className="izgara izgara-2" style={{ alignItems: "start" }}>
        <section className="kart">
          <KotaCubugu baslik="Bugünkü bildirim hakkınız" kullanilan={kota.kullanilan} hak={kota.hak}
            birim="bildirim" aciklama="Hak her gün gece yarısı yenilenir." />
          <hr className="ayrac" />
          <ArizaFormu mekanlar={mekanlar} kotaDolu={kota.kalan <= 0} />
        </section>

        <div className="izgara" style={{ gap: "1rem" }}>
          <section className="kart">
            <h2>Bildirimlerim</h2>
            {benim.length === 0 ? (
              <p className="bos-durum">Henüz bir arıza bildirmediniz.</p>
            ) : (
              <ul className="liste">{benim.map((a) => <ArizaKarti key={a.id} a={a} />)}</ul>
            )}
          </section>
          <section className="kart">
            <h2>Okuldaki açık arızalar</h2>
            <p className="kucuk soluk">Aynı sorunu tekrar bildirmeden önce buraya göz atın.</p>
            {acik.length === 0 ? (
              <p className="bos-durum">Şu anda başka açık arıza yok. 🎉</p>
            ) : (
              <ul className="liste">{acik.map((a) => <ArizaKarti key={a.id} a={a} bildiren={a.ad_soyad} />)}</ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
