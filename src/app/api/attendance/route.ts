import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET(request: NextRequest) {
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
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TAttendanceRecord WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
