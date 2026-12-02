import { girisGerekli } from "@/lib/oturum";

export const metadata = { title: "Panelim · GölSınıf" };

export default async function Panel({ searchParams }) {
  const kullanici = await girisGerekli();
  const p = await searchParams;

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
      </div>
      <div className="kart">
        <h2>Hesabınız hazır</h2>
        <p className="soluk">Rezervasyon ve arıza bildirimi modülleri bir sonraki sürümde bu panele eklenecek.</p>
      </div>
    </div>
  );
}
