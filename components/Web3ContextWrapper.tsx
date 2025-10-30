"use client";
import { ReactNode } from "react";
import Web3Context from "@/contexts/Web3Context";
import { useWeb3 } from "@/hooks/useWeb3";

interface Web3ContextWrapperProps {
  children: ReactNode;
}

export default function Web3ContextWrapper({ children }: Web3ContextWrapperProps) {
  return (
    <Web3Context.Provider value={useWeb3()}>
      {children}
    </Web3Context.Provider>
  );
}