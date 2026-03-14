import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// 登录
export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: '用户名和密码不能为空' }, { status: 400 });
    }

    // 查找用户
    const user = await prisma.tUser.findUnique({
      where: { username },
      include: { employee: true }
    });

    if (!user) {
      return NextResponse.json({ error: '用户不存在' }, { status: 401 });
    }

    if (user.status === 0) {
      return NextResponse.json({ error: '账号已被禁用' }, { status: 401 });
    }

    // 验证密码
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return NextResponse.json({ error: '密码错误' }, { status: 401 });
    }

    // 返回用户信息（不含密码）
    const { password: _, ...userInfo } = user;
    
    const response = NextResponse.json({
      success: true,
      user: userInfo,
      employee: user.employee
    });

    // 设置认证 cookie
    response.cookies.set('auth_token', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7天
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: '登录失败' }, { status: 500 });
  }
}
