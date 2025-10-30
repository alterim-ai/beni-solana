"use client";

import { PrivyProvider } from "@privy-io/react-auth";

const BSC_MAINNET = {
  id: 56,
  name: "BNB Smart Chain",
  nativeCurrency: {
    decimals: 18,
    name: "BNB",
    symbol: "BNB",
  },
  rpcUrls: {
    default: {
      http: ["https://bsc-dataseed1.binance.org"],
    },
  },
  blockExplorers: {
    default: {
      name: "BscScan",
      url: "https://bscscan.com",
    },
  },
};

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId="cmg4e15pe001vl40c66ioizd7"
      clientId="client-WY6RQYH7wFQTmRrGdjJoDCaGMiHdo4y3eDqgR2VXHiLmW"
      config={{
        supportedChains: [BSC_MAINNET],
        defaultChain: BSC_MAINNET,
        // Create embedded wallets for users who don't have a wallet
        embeddedWallets: {
          ethereum: {
            createOnLogin: "users-without-wallets",
          },
        },
        appearance: {
          // Defaults ['detected_wallets', 'metamask', 'coinbase_wallet', 'rainbow', 'wallet_connect']
          walletList: [
            "detected_wallets",
            "metamask",
            "coinbase_wallet",
            "rainbow",
            "wallet_connect",
          ],
        },
      }}
    >
      {children}
    </PrivyProvider>
  );
}
