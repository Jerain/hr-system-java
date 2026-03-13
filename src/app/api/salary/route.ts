import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET(request: NextRequest) {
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
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TSalary WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
