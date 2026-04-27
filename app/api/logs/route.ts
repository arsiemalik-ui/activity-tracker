import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  const sql = getDb()
  const logs = await sql`
    SELECT id, content, category, energy, logged_at
    FROM activity_logs
    ORDER BY logged_at DESC
    LIMIT 200
  `
  return NextResponse.json(logs)
}
