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
  
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const month = searchParams.get('month');

  let sql = 'SELECT * FROM TSalary WHERE 1=1';
  const params: any[] = [];

  if (employeeId) {
    sql += ' AND employeeId = ?';
    params.push(employeeId);
  }
  if (month) {
    const [year, mon] = month.split('-');
    sql += ' AND year = ? AND month = ?';
    params.push(parseInt(year), parseInt(mon));
  }

  sql += ' ORDER BY year DESC, month DESC, createdAt DESC';

  const records = db.prepare(sql).all(...params);
  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  const body = await request.json();
  
  const id = crypto.randomUUID();
  
  const stmt = db.prepare(`
    INSERT INTO TSalary (id, employeeId, year, month, baseSalary, positionSalary, performanceBonus, overtimePay, deductions, tax, netSalary, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = stmt.run(
    id, 
    body.employeeId, 
    body.year || new Date().getFullYear(), 
    body.month || new Date().getMonth() + 1, 
    body.baseSalary || 0,
    body.positionSalary || 0,
    body.performanceBonus || 0,
    body.overtimePay || 0,
    body.deductions || 0,
    body.tax || 0,
    body.netSalary || 0,
    body.status || '已发放'
  );
  
  return NextResponse.json({ id, ...body });
}

export async function DELETE(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TSalary WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
