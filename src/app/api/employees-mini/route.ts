import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import prisma from '@/lib/prisma';

const db = new Database('./prisma/dev.db');

// 认证检查辅助函数
async function checkAuth(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  if (!token) {
    return { authorized: false, error: '未登录' };
  }
  
  const user = await prisma.tUser.findUnique({
    where: { id: token },
    include: { employee: true }
  });
  
  if (!user || user.status === 0) {
    return { authorized: false, error: '无效用户' };
  }
  
  return { authorized: true, user };
}

export async function GET(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  // 兼容 status 为数字(1)或字符串('在职')
  const employees = db.prepare("SELECT id, name FROM TEmployee WHERE status = 1 OR status = '在职' ORDER BY name").all();
  return NextResponse.json(employees);
}
