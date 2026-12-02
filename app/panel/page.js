import Link from "next/link";
import { girisGerekli } from "@/lib/oturum";
import { sorgu } from "@/lib/db";
import { rezervasyonKotaOzeti } from "@/lib/kota";
import { rezervasyonIptal } from "@/app/actions/rezervasyon";
import { bugun, okunurTarih } from "@/lib/tarih";
import KotaCubugu from "@/components/KotaCubugu";

export const metadata = { title: "Panelim · GölSınıf" };

export default async function Panel({ searchParams }) {
  const kullanici = await girisGerekli();
  const p = await searchParams;

  const [kota, { rows: yaklasan }] = await Promise.all([
    rezervasyonKotaOzeti(kullanici.id),
    sorgu(
      `SELECT r.id, to_char(r.tarih, 'YYYY-MM-DD') AS tarih, r.ders_saati, r.sinif, r.amac, m.ad AS mekan
         FROM rezervasyonlar r JOIN mekanlar m ON m.id = r.mekan_id
        WHERE r.kullanici_id = $1 AND r.tarih >= $2::date
        ORDER BY r.tarih, r.ders_saati
        LIMIT 20`,
      [kullanici.id, bugun()]
    ),
  ]);

  return (
    <div className="izgara" style={{ gap: "1.25rem" }}>
      {p?.hosgeldin && (
        <div className="uyari basari">
          Hesabınız oluşturuldu. {kullanici.rol === "yonetici" && "Sisteme ilk kayıt olan kişi olduğunuz için yönetici yetkisi aldınız."}
        </div>
      )}

      <div className="baslik-satiri">
        <div>
          <h1>Merhaba, {kullanici.ad_soyad.split(" ")[0]}</h1>
          <p className="soluk" style={{ margin: 0 }}>
            {kullanici.brans} · <span className="rozet">{kullanici.rol === "yonetici" ? "Yönetici" : "Öğretmen"}</span>
          </p>
        </div>
        <Link href="/takvim" className="dugme vurgu">+ Yeni rezervasyon</Link>
      </div>

      <section>
        <h2>Kullanım haklarım</h2>
        <div className="izgara izgara-2">
          <div className="kart">
            <KotaCubugu baslik="Bu hafta · rezervasyon" kullanilan={kota.buHafta.kullanilan} hak={kota.buHafta.hak}
              birim="ders saati" aciklama="Yeni haftalık hak pazartesi açılır. İptal ettiğiniz rezervasyon hakkınızı geri verir." />
          </div>
          <div className="kart">
            <KotaCubugu baslik="Gelecek hafta · rezervasyon" kullanilan={kota.gelecekHafta.kullanilan} hak={kota.gelecekHafta.hak}
              birim="ders saati" aciklama="Gelecek haftanın rezervasyonları o haftanın hakkından düşer." />
          </div>
        </div>
      </section>

      <section className="kart">
        <h2>Yaklaşan rezervasyonlarım</h2>
        {yaklasan.length === 0 ? (
          <div className="bos-durum">
            <p>Yaklaşan rezervasyonunuz yok.</p>
            <Link href="/takvim" className="dugme ikincil kucuk">Takvime git</Link>
          </div>
        ) : (
          <ul className="liste">
            {yaklasan.map((r) => (
              <li key={r.id} className="liste-oge">
                <div className="bilgi">
                  <strong>{r.mekan} · {r.ders_saati}. ders</strong>
                  <span className="kucuk soluk">{okunurTarih(r.tarih)} · {r.sinif}</span>
                  <span className="kucuk">{r.amac}</span>
                </div>
                <form action={rezervasyonIptal}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="dugme tehlike kucuk" type="submit">İptal et</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
