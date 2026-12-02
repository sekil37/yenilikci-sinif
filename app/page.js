import Link from "next/link";
import { redirect } from "next/navigation";
import { mevcutKullanici } from "@/lib/oturum";
import { OKUL_ADI } from "@/lib/sabitler";

export default async function Karsilama() {
  let kullanici = null;
  try { kullanici = await mevcutKullanici(); } catch { kullanici = null; }
  if (kullanici) redirect("/panel");

  return (
    <div className="izgara" style={{ gap: "1.5rem" }}>
      <section className="kahraman">
        <span className="rozet sari">{OKUL_ADI}</span>
        <h1 style={{ marginTop: "0.8rem" }}>Yenilikçi sınıf artık herkesin, planlı ve adil.</h1>
        <p>
          Yenilikçi sınıfı, BT sınıfını ve fen laboratuvarını ders saati bazında ayırtın;
          bozulan akıllı tahtayı, projeksiyonu ya da interneti tek dokunuşla bildirin.
        </p>
        <div className="dugmeler">
          <Link href="/kayit" className="dugme vurgu">Hemen kayıt ol</Link>
          <Link href="/giris" className="dugme ikincil">Giriş yap</Link>
        </div>
      </section>

      <section className="izgara izgara-3">
        <div className="kart ozellik">
          <div className="simge">📅</div>
          <h3>Çakışmasız rezervasyon</h3>
          <p className="soluk">Haftalık takvimde boş ders saatini seçin. Aynı saate ikinci rezervasyon yapılamaz.</p>
        </div>
        <div className="kart ozellik">
          <div className="simge">🛠️</div>
          <h3>Arıza bildirimi</h3>
          <p className="soluk">Sorunu bildirin, BT sorumlusu durumunu güncellesin; süreci panelinizden izleyin.</p>
        </div>
        <div className="kart ozellik">
          <div className="simge">⚖️</div>
          <h3>Adil kullanım kotası</h3>
          <p className="soluk">Her öğretmenin haftalık rezervasyon ve günlük bildirim hakkı vardır; kalan hakkınızı panelde görürsünüz.</p>
        </div>
      </section>
    </div>
  );
}
