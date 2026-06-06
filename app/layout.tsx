import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs'
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ilovegtm - Find people already talking about the problem you solve",
  description: "Customer discovery and GTM intelligence platform powered by AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorBackground: '#09090b',
          colorInputBackground: '#18181b',
          colorInputText: '#fafafa',
          colorText: '#fafafa',
          colorTextSecondary: '#a1a1aa',
          colorPrimary: '#fafafa',
          colorNeutral: '#fafafa',
        },
        elements: {
          card: 'bg-zinc-900 border border-white/10 shadow-2xl',
          headerTitle: 'text-white',
          headerSubtitle: 'text-white/60',
          socialButtonsBlockButton: 'bg-white/5 border border-white/10 text-white hover:bg-white/10',
          formButtonPrimary: 'bg-white text-black hover:bg-white/90',
          footerActionLink: 'text-white hover:text-white/80',
        },
      }}
    >
      <html lang="en">
        <body className={`${inter.className} bg-black text-white`}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
