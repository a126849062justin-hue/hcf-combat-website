import type { Metadata, Viewport } from "next";
import "./globals.css";
const title = "新竹泰拳選手訓練與比賽紀錄 HCF 新竹格鬥";
const description = "從館內團課到選手備戰，看看 HCF 新竹格鬥教練如何陪伴學員走上擂台。認識選手小豐、瀏覽比賽影像，還能旋轉 3D 小鯊看六種泰拳動作。";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.hsinchucombat.com"),
  title,
  description,
  alternates: { canonical: "/fighters" },
  openGraph: {
    title,
    description,
    url: "/fighters",
    siteName: "HCF 新竹格鬥",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "/assets/stories-20261108/p03.webp",
        width: 1600,
        height: 1143,
        alt: "HCF 選手的擂台攻防時刻",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/assets/favicon.png" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0D0D",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body className="hcf-arena-page">{children}</body>
    </html>
  );
}
