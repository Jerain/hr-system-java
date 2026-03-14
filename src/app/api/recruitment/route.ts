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
  const department = searchParams.get('department');
  const status = searchParams.get('status');

  let sql = 'SELECT * FROM TRecruitment WHERE 1=1';
  const params: any[] = [];

  if (department) {
    sql += ' AND department LIKE ?';
    params.push(`%${department}%`);
  }
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }

  sql += ' ORDER BY createdAt DESC';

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
    INSERT INTO TRecruitment (id, title, department, location, salaryRange, headCount, description, requirements, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = stmt.run(
    id, 
    body.title, 
    body.department || '技术部',  // department is NOT NULL
    body.location, 
    body.salaryRange, 
    body.headCount || 1,  // headCount is NOT NULL
    body.description, 
    body.requirements, 
    body.status || '进行中'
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
  
  const stmt = db.prepare('DELETE FROM TRecruitment WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
