import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Đăng ký tham gia Demo | Circadia Việt Nam",
  description:
    "Đăng ký tham gia trải nghiệm và Demo sản phẩm dược mỹ phẩm chuyên nghiệp Circadia Việt Nam dành cho Spa, Clinic và Phòng khám.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-full font-sans bg-[#F4F7FA] text-slate-900">
        {children}
      </body>
    </html>
  );
}
