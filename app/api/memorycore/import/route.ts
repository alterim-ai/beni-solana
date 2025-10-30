import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/lib/auth';
import { createConnection } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    await createConnection();
    
    const user = await authMiddleware(request);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        message: "Access token required",
      }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        walletAddress: user.wallet_address,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to fetch profile' 
    }, { status: 500 });
  }
}