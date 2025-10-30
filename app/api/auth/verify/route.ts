import { NextRequest, NextResponse } from "next/server";
import { User } from "@/lib/user";
import { verifySignature, generateAuthMessage, generateJWT } from "@/lib/auth";
import { createConnection } from "@/lib/database";

export async function POST(request: NextRequest) {
  try {
    await createConnection();

    const { walletAddress, signature } = await request.json();
    console.log(
      "Received verification request for wallet:",
      walletAddress,
      signature
    );

    if (!walletAddress || !signature) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address and signature are required",
        },
        { status: 400 }
      );
    }

    const user = await User.findByWalletAddress(walletAddress);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found. Please request a nonce first.",
        },
        { status: 404 }
      );
    }

    const message = generateAuthMessage(walletAddress, user.nonce);

    const isValidSignature = await verifySignature(
      message,
      signature,
      walletAddress
    );

    if (!isValidSignature) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid signature",
        },
        { status: 401 }
      );
    }

    const token = generateJWT(user.id!);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await user.createSession(token, expiresAt);

    await user.deleteExpiredSessions();

    await user.updateNonce();

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        walletAddress: user.wallet_address,
        createdAt: user.created_at,
      },
      message: "Authentication successful",
    });
  } catch (error) {
    console.error("Authentication error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Authentication failed",
      },
      { status: 500 }
    );
  }
}
