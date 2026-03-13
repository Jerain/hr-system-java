import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const status = searchParams.get('status');

  let sql = 'SELECT * FROM TTrainingPlan WHERE 1=1';
  const params: any[] = [];

  if (type) {
    sql += ' AND type LIKE ?';
    params.push(`%${type}%`);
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
  const body = await request.json();
  
  const id = crypto.randomUUID();
  
  const stmt = db.prepare(`
    INSERT INTO TTrainingPlan (id, name, type, trainer, startDate, endDate, location, targetAudience, content, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  const result = stmt.run(
    id, 
    body.name, 
    body.type || '内部培训', 
    body.trainer, 
    body.startDate || new Date().toISOString().split('T')[0],  // startDate is NOT NULL
    body.endDate || new Date().toISOString().split('T')[0],    // endDate is NOT NULL
    body.location, 
    body.targetAudience, 
    body.content, 
    body.status || '待开始'
  );
  
  return NextResponse.json({ id, ...body });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  
  const stmt = db.prepare('DELETE FROM TTrainingPlan WHERE id = ?');
  stmt.run(id);
  
  return NextResponse.json({ success: true });
}
