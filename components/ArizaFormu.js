"use client";

import { useActionState, useEffect, useRef } from "react";
import { arizaBildir } from "@/app/actions/ariza";
import { ARIZA_KATEGORILERI, ONCELIKLER } from "@/lib/sabitler";

export default function ArizaFormu({ mekanlar, kotaDolu }) {
  const [durum, eylem, bekliyor] = useActionState(arizaBildir, null);
  const formRef = useRef(null);
  const d = durum?.degerler ?? {};

  useEffect(() => {
    if (durum?.basari) formRef.current?.reset();
  }, [durum]);

  return (
    <form ref={formRef} action={eylem} className="form">
      {durum?.basari && <div className="uyari basari" role="status">{durum.basari}</div>}
      {durum?.hata && <div className={`uyari ${durum.kotaDoldu ? "dikkat" : "hata"}`} role="alert">{durum.hata}</div>}
      {kotaDolu && !durum && (
        <div className="uyari dikkat">Bugünkü bildirim hakkınızı kullandınız. Yeni hak yarın açılır.</div>
      )}
      <div className="alan">
        <label htmlFor="konum">Konum</label>
        <input id="konum" name="konum" list="mekan-listesi" required maxLength={80}
          placeholder="ör. Yenilikçi Sınıf veya 11-B sınıfı" defaultValue={d.konum ?? ""} />
        <datalist id="mekan-listesi">
          {mekanlar.map((m) => <option key={m.id} value={m.ad} />)}
        </datalist>
      </div>
      <div className="izgara izgara-2" style={{ gap: "0.9rem" }}>
        <div className="alan">
          <label htmlFor="kategori">Arıza türü</label>
          <select id="kategori" name="kategori" required defaultValue={d.kategori ?? ""}>
            <option value="" disabled>Seçin</option>
            {ARIZA_KATEGORILERI.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <div className="alan">
          <label htmlFor="oncelik">Öncelik</label>
          <select id="oncelik" name="oncelik" defaultValue={d.oncelik ?? "normal"}>
            {Object.entries(ONCELIKLER).map(([k, v]) => <option key={k} value={k}>{v.ad}</option>)}
          </select>
        </div>
      </div>
      <div className="alan">
        <label htmlFor="aciklama">Sorunun açıklaması</label>
        <textarea id="aciklama" name="aciklama" required minLength={10} maxLength={600}
          placeholder="ör. Akıllı tahta açılıyor ama dokunmatik çalışmıyor; kalem de tepki vermiyor."
          defaultValue={d.aciklama ?? ""} />
      </div>
      <button className="dugme" type="submit" disabled={bekliyor || (kotaDolu && !durum)}>
        {bekliyor ? "Gönderiliyor…" : "Arızayı bildir"}
      </button>
    </form>
  );
}
