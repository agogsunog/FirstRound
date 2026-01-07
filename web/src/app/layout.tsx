import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ScreenFlow - Technical Assessment Platform',
  description: 'Automated first-round technical screening for developers',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

