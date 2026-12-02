import GirisFormu from "@/components/GirisFormu";

export const metadata = { title: "Giriş yap · Yenilikçi Sınıf" };

const MESAJLAR = {
  "giris-gerekli": { tur: "dikkat", metin: "Bu sayfayı görmek için önce giriş yapmalısınız." },
  cikis: { tur: "basari", metin: "Güvenli şekilde çıkış yaptınız." },
};

export default async function GirisSayfasi({ searchParams }) {
  const p = await searchParams;
  const mesaj = p?.cikis ? MESAJLAR.cikis : MESAJLAR[p?.uyari] ?? null;

  return (
    <div className="kimlik-sayfa">
      <div className="kart kimlik-kart">
        <h1>Tekrar hoş geldiniz</h1>
        <p className="soluk">Okul hesabınızla giriş yapın.</p>
        <GirisFormu mesaj={mesaj} />
      </div>
    </div>
  );
}
