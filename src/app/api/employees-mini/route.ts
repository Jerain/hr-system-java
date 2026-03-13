import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET() {
  // 兼容 status 为数字(1)或字符串('在职')
  const employees = db.prepare("SELECT id, name FROM TEmployee WHERE status = 1 OR status = '在职' ORDER BY name").all();
  return NextResponse.json(employees);
}
