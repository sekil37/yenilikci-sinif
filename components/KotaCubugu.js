export default function KotaCubugu({ baslik, kullanilan, hak, birim, aciklama }) {
  const kalan = Math.max(hak - kullanilan, 0);
  const oran = hak > 0 ? Math.min(kullanilan / hak, 1) : 1;
  const durum = kalan === 0 ? "dolu" : oran >= 0.66 ? "az" : "rahat";

  return (
    <div className={`kota kota-${durum}`}>
      <div className="kota-ust">
        <span className="kucuk soluk">{baslik}</span>
        <span className="kota-sayi">
          <strong>{kalan}</strong> / {hak} {birim} kaldı
        </span>
      </div>
      <div className="kota-cubuk" role="progressbar" aria-valuemin={0} aria-valuemax={hak} aria-valuenow={kullanilan}
        aria-label={`${hak} hakkın ${kullanilan} tanesi kullanıldı`}>
        <span style={{ width: `${oran * 100}%` }} />
      </div>
      {kalan === 0 && <p className="kucuk kota-not">Hakkınız doldu. {aciklama}</p>}
      {kalan > 0 && aciklama && <p className="kucuk soluk kota-not">{aciklama}</p>}
    </div>
  );
}
