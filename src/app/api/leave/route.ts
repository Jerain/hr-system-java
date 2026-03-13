import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const status = searchParams.get('status');

  let sql = `SELECT l.*, e.name as employeeName 
             FROM TLeaveApply l 
             LEFT JOIN TEmployee e ON l.employeeId = e.id 
             WHERE 1=1`;
  const params: any[] = [];

  if (employeeId) {
    sql += ' AND l.employeeId = ?';
    params.push(employeeId);
  }
  if (status) {
    sql += ' AND l.status = ?';
    params.push(status);
  }

  sql += ' ORDER BY l.createdAt DESC';

  const records = db.prepare(sql).all(...params);
  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  
  const stmt = db.prepare(`
    INSERT INTO TLeaveApply (employeeId, leaveType, startDate, endDate, days, reason, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = stmt.run(
    body.employeeId, body.leaveType, body.startDate, body.endDate, body.days, body.reason, body.status || '待审批'
  );
  
  return NextResponse.json({ id: result.lastInsertRowid, ...body });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TLeaveApply WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
