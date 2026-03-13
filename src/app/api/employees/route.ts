import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name');
  const department = searchParams.get('department');
  const status = searchParams.get('status');

  let sql = 'SELECT * FROM TEmployee WHERE 1=1';
  const params: any[] = [];

  if (name) {
    sql += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }
  if (department) {
    sql += ' AND department LIKE ?';
    params.push(`%${department}%`);
  }
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }

  sql += ' ORDER BY createdAt DESC';

  const employees = db.prepare(sql).all(...params);
  
  // 统一返回格式
  const statusMap: any = { 1: '在职', 2: '离职', 3: '试用期' };
  const formatted = employees.map((e: any) => ({
    ...e,
    status: statusMap[e.status] || e.status
  }));
  
  return NextResponse.json(formatted);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  
  const id = crypto.randomUUID();
  const employeeNo = `EMP${Date.now()}`;
  
  const stmt = db.prepare(`
    INSERT INTO TEmployee (id, employeeNo, name, gender, phone, email, idCard, department, position, entryDate, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = stmt.run(
    id, employeeNo, body.name, body.gender, body.phone, body.email, body.idCard,
    body.department, body.position, body.entryDate, body.status || '在职'
  );
  
  return NextResponse.json({ id, employeeNo, ...body });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  
  const stmt = db.prepare(`
    UPDATE TEmployee SET name = ?, gender = ?, phone = ?, email = ?, idCard = ?,
    department = ?, position = ?, entryDate = ?, status = ?, updatedAt = datetime('now')
    WHERE id = ?
  `);
  
  stmt.run(
    body.name, body.gender, body.phone, body.email, body.idCard,
    body.department, body.position, body.entryDate, body.status, body.id
  );
  
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TEmployee WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
