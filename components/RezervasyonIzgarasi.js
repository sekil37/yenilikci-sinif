"use client";

import { useActionState, useEffect, useState } from "react";
import { rezervasyonYap, rezervasyonIptal } from "@/app/actions/rezervasyon";
import { DERS_SAATLERI } from "@/lib/tarih";

export default function RezervasyonIzgarasi({
  mekanId, mekanAdi, gunler, dolu, bugun, kullaniciId, yonetici, kotaDolu,
}) {
  const [secili, setSecili] = useState(null);
  const [durum, eylem, bekliyor] = useActionState(rezervasyonYap, null);
  const [sonMesaj, setSonMesaj] = useState(null);
  const gecmisGunSayisi = gunler.filter((g) => g.tarih < bugun).length;

  // Başarılı kayıttan sonra pencereyi kapat ve mesajı üstte göster
  useEffect(() => {
    if (durum?.basari) {
      setSecili(null);
      setSonMesaj(durum.basari);
    }
  }, [durum]);

  const anahtar = (t, s) => `${t}-${s}`;
  const doluHarita = new Map(dolu.map((r) => [anahtar(r.tarih, r.ders_saati), r]));

  return (
    <>
      {sonMesaj && <div className="uyari basari" role="status">{sonMesaj}</div>}
      {kotaDolu && (
        <div className="uyari dikkat">
          Bu hafta için rezervasyon hakkınızın tamamını kullandınız. Takvimi görüntüleyebilirsiniz; yeni hak pazartesi açılır.
        </div>
      )}

      {gecmisGunSayisi > 0 && gecmisGunSayisi < gunler.length && (
        <p className="kucuk soluk sadece-mobil">Geçmiş {gecmisGunSayisi} gün gizlendi.</p>
      )}
      <div className="takvim">
        {gunler.map((gun) => {
          const gecmis = gun.tarih < bugun;
          return (
            <section key={gun.tarih} className={`takvim-gun${gun.tarih === bugun ? " bugun" : ""}${gecmis ? " gecmis-gun" : ""}`}>
              <header>
                <strong>{gun.ad}</strong>
                <span className="kucuk soluk">{new Date(gun.tarih + "T00:00:00Z").toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" })}</span>
              </header>
              <ul>
                {DERS_SAATLERI.map((saat) => {
                  const r = doluHarita.get(anahtar(gun.tarih, saat));
                  if (r) {
                    const benim = r.kullanici_id === kullaniciId;
                    return (
                      <li key={saat} className={`yuva dolu${benim ? " benim" : ""}`}>
                        <span className="yuva-saat">{saat}.</span>
                        <span className="yuva-icerik">
                          <strong>{benim ? "Sizin" : r.ad_soyad}</strong>
                          <span className="kucuk">{r.sinif} · {r.brans}</span>
                        </span>
                        {(benim || yonetici) && !gecmis && (
                          <form action={rezervasyonIptal}>
                            <input type="hidden" name="id" value={r.id} />
                            <button className="yuva-iptal" type="submit" title="Rezervasyonu iptal et" aria-label="İptal et">✕</button>
                          </form>
                        )}
                      </li>
                    );
                  }
                  if (gecmis) {
                    return (
                      <li key={saat} className="yuva gecmis">
                        <span className="yuva-saat">{saat}.</span><span className="kucuk">—</span>
                      </li>
                    );
                  }
                  return (
                    <li key={saat}>
                      <button
                        type="button"
                        className="yuva bos"
                        disabled={kotaDolu}
                        onClick={() => { setSonMesaj(null); setSecili({ tarih: gun.tarih, gunAd: gun.ad, saat }); }}
                      >
                        <span className="yuva-saat">{saat}.</span>
                        <span className="kucuk">{kotaDolu ? "Hak doldu" : "Boş · ayır"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {secili && (
        <div className="perde" onClick={(e) => e.target === e.currentTarget && setSecili(null)}>
          <div className="pencere kart" role="dialog" aria-modal="true" aria-labelledby="pencere-baslik">
            <h2 id="pencere-baslik">{mekanAdi}</h2>
            <p className="soluk">{secili.gunAd}, {secili.saat}. ders</p>
            <form action={eylem} className="form">
              {durum?.hata && <div className={`uyari ${durum.kotaDoldu ? "dikkat" : "hata"}`} role="alert">{durum.hata}</div>}
              <input type="hidden" name="mekanId" value={mekanId} />
              <input type="hidden" name="tarih" value={secili.tarih} />
              <input type="hidden" name="dersSaati" value={secili.saat} />
              <div className="alan">
                <label htmlFor="sinif">Sınıf / şube</label>
                <input id="sinif" name="sinif" placeholder="ör. 10-A" required maxLength={20} autoFocus />
              </div>
              <div className="alan">
                <label htmlFor="amac">Dersin amacı / hedeflenen kazanım</label>
                <textarea id="amac" name="amac" required minLength={10} maxLength={300}
                  placeholder="ör. Öğrenciler mBlock ile basit bir algoritmayı robot üzerinde çalıştırır." />
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button className="dugme" type="submit" disabled={bekliyor}>{bekliyor ? "Kaydediliyor…" : "Rezervasyonu onayla"}</button>
                <button className="dugme ikincil" type="button" onClick={() => setSecili(null)}>Vazgeç</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
