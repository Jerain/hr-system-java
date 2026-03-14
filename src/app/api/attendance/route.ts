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
  const date = searchParams.get('date');

  let sql = `SELECT a.*, e.name as employeeName 
             FROM TAttendanceRecord a 
             LEFT JOIN TEmployee e ON a.employeeId = e.id 
             WHERE 1=1`;
  const params: any[] = [];

  if (employeeId) {
    sql += ' AND a.employeeId = ?';
    params.push(employeeId);
  }
  if (date) {
    sql += ' AND a.date = ?';
    params.push(date);
  }

  sql += ' ORDER BY a.date DESC, a.createdAt DESC';

  const records = db.prepare(sql).all(...params);
  
  // 转换字段名以匹配前端
  const formatted = records.map((r: any) => ({
    id: r.id,
    employeeId: r.employeeId,
    employeeName: r.employeeName,
    date: r.date,
    checkIn: r.checkInTime,
    checkOut: r.checkOutTime,
    status: r.checkInStatus || '正常',
    remarks: r.notes
  }));
  
  return NextResponse.json(formatted);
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
    INSERT INTO TAttendanceRecord (id, employeeId, date, checkInTime, checkOutTime, checkInStatus, checkOutStatus, notes, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);
  
  const result = stmt.run(
    id, body.employeeId, body.date, body.checkIn, body.checkOut, body.status, body.status, body.remarks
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
  
  const stmt = db.prepare('DELETE FROM TAttendanceRecord WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
