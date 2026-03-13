import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

export async function GET() {
  const positions = db.prepare('SELECT * FROM TPosition ORDER BY name').all();
  return NextResponse.json(positions);
}
