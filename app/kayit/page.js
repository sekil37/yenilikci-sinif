import KayitFormu from "@/components/KayitFormu";

export const metadata = { title: "Kayıt ol · Yenilikçi Sınıf" };

export default function KayitSayfasi() {
  return (
    <div className="kimlik-sayfa">
      <div className="kart kimlik-kart">
        <h1>Hesap oluşturun</h1>
        <p className="soluk">Rezervasyon yapmak ve arıza bildirmek için ücretsiz hesap açın.</p>
        <KayitFormu />
      </div>
    </div>
  );
}
