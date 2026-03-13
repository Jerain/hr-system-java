import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const status = searchParams.get('status');

  let sql = `SELECT o.*, e.name as employeeName 
             FROM TOvertimeApply o 
             LEFT JOIN TEmployee e ON o.employeeId = e.id 
             WHERE 1=1`;
  const params: any[] = [];

  if (employeeId) {
    sql += ' AND o.employeeId = ?';
    params.push(employeeId);
  }
  if (status) {
    sql += ' AND o.status = ?';
    params.push(status);
  }

  sql += ' ORDER BY o.createdAt DESC';

  const records = db.prepare(sql).all(...params);
  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  
  const stmt = db.prepare(`
    INSERT INTO TOvertimeApply (employeeId, date, startTime, endTime, hours, reason, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = stmt.run(
    body.employeeId, body.date, body.startTime, body.endTime, body.hours, body.reason, body.status || '待审批'
  );
  
  return NextResponse.json({ id: result.lastInsertRowid, ...body });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TOvertimeApply WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
