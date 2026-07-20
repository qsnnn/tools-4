import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "交易详情编辑器 - 演示模板",
  description: "可编辑、可打印的交易详情演示模板。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
