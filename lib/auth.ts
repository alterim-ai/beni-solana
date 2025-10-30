import jwt from "jsonwebtoken";
import { ethers } from "ethers";
import { PublicKey } from "@solana/web3.js";
import * as ed25519 from "@noble/ed25519";
import { User } from "./user";
import { NextRequest } from "next/server";
import nacl from "tweetnacl";
import bs58 from "bs58";

export interface AuthenticatedUser {
  id: number;
  wallet_address: string;
  created_at: Date;
  updated_at: Date;
}

export const authMiddleware = async (
  request: NextRequest
): Promise<AuthenticatedUser | null> => {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
        userId: number;
      };
      const user = await User.findById(decoded.userId);

      if (!user) {
        return null;
      }

      return {
        id: user.id!,
        wallet_address: user.wallet_address,
        created_at: user.created_at!,
        updated_at: user.updated_at!,
      };
    } catch (jwtError) {
      return null;
    }
  } catch (error) {
    console.error("Auth middleware error:", error);
    return null;
  }
};

async function verifySmartWalletSignature(
  webAuthnData: string,
  message: string,
  address: string
): Promise<boolean> {
  const provider = new ethers.JsonRpcProvider("https://base-sepolia.therpc.io");

  const ERC1271_ABI = [
    "function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)",
  ];

  const wallet = new ethers.Contract(address, ERC1271_ABI, provider);
  console.log("Verifying smart wallet signature for address:", address);

  try {
    const messageHash = ethers.hashMessage(message);
    const result = await wallet.isValidSignature(messageHash, webAuthnData);

    return result === "0x1626ba7e";
  } catch (error) {
    console.error("Smart wallet verification failed:", error);
    return false;
  }
}

async function verifySolanaSignature(
  message: string,
  signature: string,
  walletAddress: string
): Promise<boolean> {
  try {
    // Decode the signature from hex
    const signatureBuffer = Buffer.from(signature, 'hex');
    
    // Create the message buffer
    const messageBuffer = new TextEncoder().encode(message);
    
    // Verify the wallet address is a valid Solana public key
    const publicKey = new PublicKey(walletAddress);
    
    // Verify the signature using nacl
    const isValid = nacl.sign.detached.verify(
      messageBuffer,
      signatureBuffer,
      publicKey.toBytes()
    );
    
    return isValid;
  } catch (error) {
    console.error("Solana signature verification failed:", error);
    return false;
  }
}

function isSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}

export const verifySignature = async (
  message: string,
  signature: string,
  walletAddress: string
): Promise<boolean> => {
  try {
    // Check if it's a Solana address
    if (isSolanaAddress(walletAddress)) {
      const res = await verifySolanaSignature(message, signature, walletAddress);
      console.log("Solana signature verification result:", res);
      return res;
    }
    
    // Otherwise, treat as Base smart wallet
    // only use first 1282 chars to prevent DOS attack
    const truncatedSignature = signature.slice(0, 1282);
    const res = await verifySmartWalletSignature(
      truncatedSignature,
      message,
      walletAddress
    );
    console.log("Base wallet signature verification result:", res);
    return res;
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
};

export const generateAuthMessage = (
  walletAddress: string,
  nonce: string
): string => {
  return `Welcome to Beni!\n\nPlease sign this message to authenticate your wallet.\n\nWallet: ${walletAddress}\nNonce: ${nonce}\n\nThis request will not trigger a blockchain transaction or cost any gas fees.`;
};

export const generateJWT = (userId: number): string => {
  return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: "7d" });
};
