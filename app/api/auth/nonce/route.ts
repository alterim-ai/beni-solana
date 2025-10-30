import { NextRequest, NextResponse } from "next/server";
import { User } from "@/lib/user";
import { generateAuthMessage } from "@/lib/auth";
import { createConnection } from "@/lib/database";

export async function GET(request: NextRequest) {
  try {
    await createConnection();

    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("walletAddress");

    if (!walletAddress) {
      return NextResponse.json(
        {
          success: false,
          message: "Wallet address is required",
        },
        { status: 400 }
      );
    }

    let user = await User.findByWalletAddress(walletAddress);
    console.log("User found:", user);

    if (!user) {
      user = await User.create(walletAddress);
    } else {
      await user.updateNonce();
    }

    return NextResponse.json({
      success: true,
      nonce: user.nonce,
      message: generateAuthMessage(walletAddress, user.nonce),
    });
  } catch (error) {
    console.error("Nonce generation error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to generate nonce",
      },
      { status: 500 }
    );
  }
}
