import { ARIZA_DURUMLARI, ONCELIKLER } from "@/lib/sabitler";

const zaman = (t) =>
  new Intl.DateTimeFormat("tr-TR", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul",
  }).format(new Date(t));

export default function ArizaKarti({ a, bildiren, children }) {
  const durum = ARIZA_DURUMLARI[a.durum];
  const oncelik = ONCELIKLER[a.oncelik];
  return (
    <li className="liste-oge" style={{ alignItems: "flex-start" }}>
      <div className="bilgi" style={{ flex: 1 }}>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
          <strong>{a.kategori}</strong>
          <span className={`rozet ${durum.renk}`}>{durum.ad}</span>
          {a.oncelik !== "normal" && <span className={`rozet ${oncelik.renk}`}>{oncelik.ad}</span>}
        </div>
        <span className="kucuk soluk">
          {a.konum} · {zaman(a.olusturma)}{bildiren ? ` · ${bildiren}` : ""}
        </span>
        <span className="kucuk">{a.aciklama}</span>
        {a.yonetici_notu && <span className="kucuk not-kutusu">BT notu: {a.yonetici_notu}</span>}
      </div>
      {children}
    </li>
  );
}
