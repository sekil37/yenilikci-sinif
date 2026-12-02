import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import UstCubuk from "@/components/UstCubuk";
import { OKUL_ADI, UYGULAMA_ADI } from "@/lib/sabitler";

export const metadata = {
  title: `${UYGULAMA_ADI} – Yenilikçi Sınıf Yönetim Sistemi`,
  description: `${OKUL_ADI} yenilikçi sınıf ve laboratuvar rezervasyonu ile arıza bildirimi uygulaması.`,
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b3343",
};

export default function KokSablon({ children }) {
  return (
    <html lang="tr">
      <body>
        <UstCubuk />
        <main>
          <div className="kapsayici">{children}</div>
        </main>
        <footer className="alt">
          <div className="kapsayici">
            {UYGULAMA_ADI} · {OKUL_ADI} için geliştirilmiştir.
          </div>
        </footer>
      </body>
    </html>
  );
}
