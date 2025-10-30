"use client";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from "./providers/Provides";
import "./globals.css";
import PopupContext from "@/contexts/PopupContext";
import { usePopup } from "@/hooks/usePopup";
import SettingsContext from "@/contexts/SettingsContext";
import { useSetting } from "@/hooks/useSetting";
import UserContext from "@/contexts/UserContext";
import { useUser } from "@/hooks/useUser";

import "@solana/wallet-adapter-react-ui/styles.css";
import { ConfigurableWalletProvider } from "@/components/counter/provider/SolanaWalletProvider";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import Web3ContextWrapper from "@/components/Web3ContextWrapper";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      staleTime: 1000 * 60,
    },
  },
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com"></link>
        <link rel="preconnect" href="https://fonts.gstatic.com"></link>
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&display=swap"
          rel="stylesheet"
        ></link>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryClientProvider client={queryClient}>
          <ConfigurableWalletProvider network={WalletAdapterNetwork.Devnet}>
            <UserContext.Provider value={useUser()}>
              <PopupContext.Provider value={usePopup()}>
                <SettingsContext.Provider value={useSetting()}>
                  <Web3ContextWrapper>{children}</Web3ContextWrapper>
                </SettingsContext.Provider>
              </PopupContext.Provider>
            </UserContext.Provider>
          </ConfigurableWalletProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
