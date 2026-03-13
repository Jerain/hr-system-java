import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET() {
  const departments = db.prepare('SELECT * FROM TDepartment ORDER BY name').all();
  return NextResponse.json(departments);
}
