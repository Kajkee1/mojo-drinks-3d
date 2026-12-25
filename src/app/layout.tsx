import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Barlow_Condensed } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-condensed',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'mojo — Lemonade with Natural Juices',
  description:
    'Fresh Ukrainian sparkling lemonade crafted with natural fruit juices, zero artificial colours, and zero artificial flavours.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${barlowCondensed.variable} antialiased`}
    >
      <body className="bg-[#69A56F] text-[#18181B] font-sans overflow-x-clip selection:bg-[#18181B] selection:text-white">
        {children}
      </body>
    </html>
  );
}
