import "./globals.css";

export const metadata = {
  title: "나의 가계부",
  description: "내 컴퓨터에 저장되는 개인 가계부",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
