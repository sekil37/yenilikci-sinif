import Link from "next/link";
import { girisGerekli } from "@/lib/oturum";
import { sorgu } from "@/lib/db";
import { haftalikKullanim } from "@/lib/kota";
import {
  bugun, gecerliTarihMi, gunEkle, gunFarki, haftaBasi, kisaTarih, GUN_ADLARI, ILERI_GUN_SINIRI,
} from "@/lib/tarih";
import RezervasyonIzgarasi from "@/components/RezervasyonIzgarasi";
import KotaCubugu from "@/components/KotaCubugu";

export const metadata = { title: "Rezervasyon · Yenilikçi Sınıf" };

export default async function Takvim({ searchParams }) {
  const kullanici = await girisGerekli();
  const p = await searchParams;

  const { rows: mekanlar } = await sorgu(
    "SELECT id, ad, aciklama FROM mekanlar WHERE aktif ORDER BY sira, ad"
  );
  if (!mekanlar.length) {
    return <div className="kart"><h1>Rezervasyon</h1><p className="soluk">Henüz rezervasyona açık bir mekân yok.</p></div>;
  }

  const mekan = mekanlar.find((m) => m.id === Number(p?.mekan)) ?? mekanlar[0];
  const buHafta = haftaBasi(bugun());
  let hafta = gecerliTarihMi(p?.hafta) ? haftaBasi(p.hafta) : buHafta;
  if (gunFarki(buHafta, hafta) < 0) hafta = buHafta;
  if (gunFarki(bugun(), hafta) > ILERI_GUN_SINIRI) hafta = haftaBasi(gunEkle(bugun(), ILERI_GUN_SINIRI));

  const gunler = GUN_ADLARI.map((ad, i) => ({ ad, tarih: gunEkle(hafta, i) }));

  const [{ rows: dolu }, kota] = await Promise.all([
    sorgu(
      `SELECT r.id, to_char(r.tarih, 'YYYY-MM-DD') AS tarih, r.ders_saati, r.sinif, r.amac,
              r.kullanici_id, k.ad_soyad, k.brans
         FROM rezervasyonlar r JOIN kullanicilar k ON k.id = r.kullanici_id
        WHERE r.mekan_id = $1 AND r.tarih >= $2::date AND r.tarih < $2::date + 5`,
      [mekan.id, hafta]
    ),
    haftalikKullanim(kullanici.id, hafta),
  ]);

  const oncekiHafta = gunEkle(hafta, -7);
  const sonrakiHafta = gunEkle(hafta, 7);
  const oncekiVar = gunFarki(buHafta, oncekiHafta) >= 0;
  const sonrakiVar = gunFarki(bugun(), sonrakiHafta) <= ILERI_GUN_SINIRI;
  const adres = (m, h) => `/takvim?mekan=${m}&hafta=${h}`;

  return (
    <div className="izgara" style={{ gap: "1.25rem" }}>
      <div className="baslik-satiri">
        <div>
          <h1>Rezervasyon takvimi</h1>
          <p className="soluk" style={{ margin: 0 }}>Boş bir ders saatine dokunun, sınıfınızı ve dersin amacını yazın.</p>
        </div>
      </div>

      <div className="sekmeler" role="tablist" aria-label="Mekânlar">
        {mekanlar.map((m) => (
          <Link key={m.id} href={adres(m.id, hafta)} className={m.id === mekan.id ? "sekme aktif" : "sekme"}>
            {m.ad}
          </Link>
        ))}
      </div>

      <div className="izgara izgara-2" style={{ alignItems: "start" }}>
        <div className="kart">
          <h3 style={{ marginBottom: 4 }}>{mekan.ad}</h3>
          <p className="soluk kucuk" style={{ margin: 0 }}>{mekan.aciklama}</p>
        </div>
        <div className="kart">
          <KotaCubugu
            baslik={`Bu takvim haftasındaki hakkınız`}
            kullanilan={kota.kullanilan}
            hak={kota.hak}
            birim="ders saati"
          />
        </div>
      </div>

      <div className="hafta-gezgini">
        {oncekiVar ? <Link className="dugme ikincil kucuk" href={adres(mekan.id, oncekiHafta)}>← Önceki hafta</Link> : <span />}
        <strong>{kisaTarih(hafta)} – {kisaTarih(gunEkle(hafta, 4))}</strong>
        {sonrakiVar ? <Link className="dugme ikincil kucuk" href={adres(mekan.id, sonrakiHafta)}>Sonraki hafta →</Link> : <span />}
      </div>

      <RezervasyonIzgarasi
        mekanId={mekan.id}
        mekanAdi={mekan.ad}
        gunler={gunler}
        dolu={dolu}
        bugun={bugun()}
        kullaniciId={kullanici.id}
        yonetici={kullanici.rol === "yonetici"}
        kotaDolu={kota.kalan <= 0}
      />
    </div>
  );
}
