import { NextRequest, NextResponse } from 'next/server';
import { authMiddleware } from '@/lib/auth';
import { User } from '@/lib/user';
import { createConnection } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    await createConnection();
    
    const user = await authMiddleware(request);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        message: "Access token required",
      }, { status: 401 });
    }

    const authHeader = request.headers.get("authorization");
    const token = authHeader!.substring(7);
    
    await User.deleteSessionByToken(token);

    return NextResponse.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Logout failed' 
    }, { status: 500 });
  }
}