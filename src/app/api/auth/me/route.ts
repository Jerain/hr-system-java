import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 验证 Token 并获取当前用户
export async function getCurrentUser(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return null;
  }

  try {
    // 从 token 中解析用户 ID (简化版：直接存用户ID)
    // 生产环境应使用 JWT
    const user = await prisma.tUser.findUnique({
      where: { id: token },
      include: { employee: true }
    });

    if (!user || user.status === 0) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

// 获取当前用户信息 API
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    
    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { password, ...userInfo } = user;
    return NextResponse.json({ user: userInfo, employee: user.employee });
  } catch (error) {
    console.error('Get current user error:', error);
    return NextResponse.json({ error: '获取用户信息失败' }, { status: 500 });
  }
}
