import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// 注册
export async function POST(request: NextRequest) {
  try {
    const { username, password, employeeId, role } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: '用户名和密码不能为空' }, { status: 400 });
    }

    // 检查用户名是否已存在
    const existingUser = await prisma.tUser.findUnique({
      where: { username }
    });

    if (existingUser) {
      return NextResponse.json({ error: '用户名已存在' }, { status: 400 });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await prisma.tUser.create({
      data: {
        username,
        password: hashedPassword,
        employeeId: employeeId || null,
        role: role || 'user',
        status: 1
      }
    });

    return NextResponse.json({
      success: true,
      id: user.id,
      username: user.username
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: '注册失败' }, { status: 500 });
  }
}
