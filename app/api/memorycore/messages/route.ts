import { NextRequest, NextResponse } from "next/server";
import { authMiddleware } from "@/lib/auth";
import { createConnection } from "@/lib/database";
import { MemoryCore } from "@/lib/memorycore";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memorycoreid = searchParams.get("memorycoreid");

    await createConnection();

    const user = await authMiddleware(request);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Access token required",
        },
        { status: 401 }
      );
    }

    const messages = await MemoryCore.getRelatedMessages(Number(memorycoreid!));

    return NextResponse.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch profile",
      },
      { status: 500 }
    );
  }
}
