import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import UstCubuk from "@/components/UstCubuk";

export const metadata = {
  title: "Yenilikçi Sınıf Yönetim Sistemi",
  description: `Yenilikçi sınıf ve laboratuvar rezervasyonu ile arıza bildirimi uygulaması.`,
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
      </body>
    </html>
  );
}
