import { yoneticiGerekli } from "@/lib/oturum";
import { sorgu } from "@/lib/db";
import { arizaGuncelle } from "@/app/actions/ariza";
import { kullaniciGuncelle, mekanDurum, mekanEkle } from "@/app/actions/yonetim";
import { ARIZA_DURUMLARI } from "@/lib/sabitler";
import { bugun } from "@/lib/tarih";
import ArizaKarti from "@/components/ArizaKarti";

export const metadata = { title: "Yönetim · Yenilikçi Sınıf" };

export default async function Yonetim() {
  const yonetici = await yoneticiGerekli();
  const ayBasi = bugun().slice(0, 8) + "01";

  const [ozet, brans, mekanKullanim, arizalar, kullanicilar, mekanlar] = await Promise.all([
    sorgu(
      `SELECT
         (SELECT count(*)::int FROM kullanicilar) AS kullanici,
         (SELECT count(*)::int FROM rezervasyonlar WHERE tarih >= $1::date) AS ay_rezervasyon,
         (SELECT count(*)::int FROM arizalar WHERE durum <> 'cozuldu') AS acik_ariza,
         (SELECT count(*)::int FROM arizalar WHERE durum = 'cozuldu' AND guncelleme >= $1::date) AS cozulen`,
      [ayBasi]
    ),
    sorgu(
      `SELECT k.brans, count(*)::int AS sayi
         FROM rezervasyonlar r JOIN kullanicilar k ON k.id = r.kullanici_id
        WHERE r.tarih >= $1::date
        GROUP BY k.brans ORDER BY sayi DESC LIMIT 8`,
      [ayBasi]
    ),
    sorgu(
      `SELECT m.ad, count(r.id)::int AS sayi
         FROM mekanlar m LEFT JOIN rezervasyonlar r ON r.mekan_id = m.id AND r.tarih >= $1::date
        WHERE m.aktif GROUP BY m.id, m.ad ORDER BY m.sira`,
      [ayBasi]
    ),
    sorgu(
      `SELECT a.*, k.ad_soyad FROM arizalar a JOIN kullanicilar k ON k.id = a.kullanici_id
        ORDER BY (a.durum = 'cozuldu'), (a.oncelik = 'acil') DESC, a.olusturma DESC LIMIT 40`
    ),
    sorgu(
      `SELECT id, ad_soyad, eposta, brans, rol, haftalik_rezervasyon_hakki, gunluk_ariza_hakki
         FROM kullanicilar ORDER BY rol DESC, ad_soyad`
    ),
    sorgu("SELECT id, ad, aciklama, aktif FROM mekanlar ORDER BY sira, ad"),
  ]);

  const o = ozet.rows[0];
  const enCok = Math.max(1, ...brans.rows.map((b) => b.sayi));
  // Bir ayda yaklaşık 20 iş günü × 8 ders saati
  const kapasite = 20 * 8;

  return (
    <div className="izgara" style={{ gap: "1.25rem" }}>
      <div>
        <h1>Yönetim paneli</h1>
        <p className="soluk">Bu ayın kullanım özeti, arıza takibi ve öğretmen kotaları.</p>
      </div>

      <section className="izgara izgara-3">
        <div className="kart istatistik"><span className="soluk kucuk">Kayıtlı öğretmen</span><strong>{o.kullanici}</strong></div>
        <div className="kart istatistik"><span className="soluk kucuk">Bu ay rezervasyon</span><strong>{o.ay_rezervasyon}</strong></div>
        <div className="kart istatistik"><span className="soluk kucuk">Açık arıza</span><strong>{o.acik_ariza}</strong></div>
        <div className="kart istatistik"><span className="soluk kucuk">Bu ay çözülen arıza</span><strong>{o.cozulen}</strong></div>
      </section>

      <div className="izgara izgara-2" style={{ alignItems: "start" }}>
        <section className="kart">
          <h2>Branşlara göre kullanım (bu ay)</h2>
          <p className="kucuk soluk">Yenilikçi sınıfı hangi derslerin daha az kullandığını görmek, teknoloji entegrasyonunu yaygınlaştırmak için ipucu verir.</p>
          {brans.rows.length === 0 ? <p className="bos-durum">Bu ay henüz rezervasyon yok.</p> : (
            <ul className="cubuk-grafik">
              {brans.rows.map((b) => (
                <li key={b.brans}>
                  <span className="kucuk">{b.brans}</span>
                  <span className="cubuk"><span style={{ width: `${(b.sayi / enCok) * 100}%` }} /></span>
                  <strong className="kucuk">{b.sayi}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="kart">
          <h2>Mekân doluluğu (bu ay)</h2>
          <ul className="cubuk-grafik">
            {mekanKullanim.rows.map((m) => (
              <li key={m.ad}>
                <span className="kucuk">{m.ad}</span>
                <span className="cubuk"><span style={{ width: `${Math.min(m.sayi / kapasite, 1) * 100}%` }} /></span>
                <strong className="kucuk">%{Math.round((m.sayi / kapasite) * 100)}</strong>
              </li>
            ))}
          </ul>
          <p className="kucuk soluk" style={{ marginTop: "0.6rem" }}>Doluluk, ayda yaklaşık 160 ders saatine göre hesaplanır.</p>
        </section>
      </div>

      <section className="kart">
        <h2>Arıza bildirimleri</h2>
        {arizalar.rows.length === 0 ? <p className="bos-durum">Henüz arıza bildirimi yok.</p> : (
          <ul className="liste">
            {arizalar.rows.map((a) => (
              <ArizaKarti key={a.id} a={a} bildiren={a.ad_soyad}>
                <form key={`${a.durum}-${a.yonetici_notu}`} action={arizaGuncelle} className="satir-form">
                  <input type="hidden" name="id" value={a.id} />
                  <select name="durum" defaultValue={a.durum} aria-label="Durum">
                    {Object.entries(ARIZA_DURUMLARI).map(([k, v]) => <option key={k} value={k}>{v.ad}</option>)}
                  </select>
                  <input name="not" defaultValue={a.yonetici_notu} placeholder="Not (isteğe bağlı)" maxLength={300} aria-label="Not" />
                  <button className="dugme kucuk" type="submit">Kaydet</button>
                </form>
              </ArizaKarti>
            ))}
          </ul>
        )}
      </section>

      <section className="kart">
        <h2>Öğretmenler ve kotalar</h2>
        <p className="kucuk soluk">Varsayılan: haftada 6 ders saati rezervasyon, günde 3 arıza bildirimi. Proje haftası gibi durumlarda kişiye özel artırabilirsiniz.</p>
        <div className="tablo-kap">
          <table className="tablo">
            <thead>
              <tr><th>Öğretmen</th><th>Branş</th><th colSpan={4}>Haftalık rezervasyon · Günlük arıza · Rol</th></tr>
            </thead>
            <tbody>
              {kullanicilar.rows.map((k) => (
                <tr key={k.id}>
                  <td><strong>{k.ad_soyad}</strong><br /><span className="kucuk soluk">{k.eposta}</span></td>
                  <td className="kucuk">{k.brans}</td>
                  <td colSpan={4}>
                    <form key={`${k.haftalik_rezervasyon_hakki}-${k.gunluk_ariza_hakki}-${k.rol}`} action={kullaniciGuncelle} className="satir-form">
                      <input type="hidden" name="id" value={k.id} />
                      <input name="haftalik" type="number" min={0} max={40} defaultValue={k.haftalik_rezervasyon_hakki} aria-label="Haftalık rezervasyon hakkı" />
                      <input name="gunluk" type="number" min={0} max={20} defaultValue={k.gunluk_ariza_hakki} aria-label="Günlük arıza hakkı" />
                      <select name="rol" defaultValue={k.rol} aria-label="Rol" disabled={k.id === yonetici.id}>
                        <option value="ogretmen">Öğretmen</option>
                        <option value="yonetici">Yönetici</option>
                      </select>
                      <button className="dugme ikincil kucuk" type="submit">Kaydet</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="kart">
        <h2>Mekânlar</h2>
        <ul className="liste">
          {mekanlar.rows.map((m) => (
            <li key={m.id} className="liste-oge">
              <div className="bilgi">
                <strong>{m.ad} {!m.aktif && <span className="rozet kirmizi">Kapalı</span>}</strong>
                <span className="kucuk soluk">{m.aciklama}</span>
              </div>
              <form action={mekanDurum}>
                <input type="hidden" name="id" value={m.id} />
                <button className={`dugme kucuk ${m.aktif ? "tehlike" : "ikincil"}`} type="submit">
                  {m.aktif ? "Rezervasyona kapat" : "Yeniden aç"}
                </button>
              </form>
            </li>
          ))}
        </ul>
        <form action={mekanEkle} className="satir-form" style={{ marginTop: "1rem" }}>
          <input name="ad" placeholder="Yeni mekân adı (ör. Kütüphane)" required minLength={2} maxLength={60} aria-label="Mekân adı" />
          <input name="aciklama" placeholder="Kısa açıklama" maxLength={160} aria-label="Açıklama" />
          <button className="dugme kucuk" type="submit">Mekân ekle</button>
        </form>
      </section>
    </div>
  );
}
