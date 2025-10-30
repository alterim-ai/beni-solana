import { NextRequest, NextResponse } from "next/server";
import { authMiddleware } from "@/lib/auth";
import { createConnection } from "@/lib/database";
import { MemoryCore } from "@/lib/memorycore";

export async function GET(request: NextRequest) {
  try {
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

    const memorycores = await MemoryCore.findByOwnerId(user.id!);
    if (!memorycores) {
      return NextResponse.json(
        {
          success: false,
          message: "No memory cores found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      memoryCores: memorycores,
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
