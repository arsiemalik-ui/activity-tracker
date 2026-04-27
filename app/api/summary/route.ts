import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const period = searchParams.get('period') ?? 'week'
  const sql = getDb()

  const interval = period === 'day' ? '1 day' : '7 days'
  const logs = await sql`
    SELECT id, content, category, energy, logged_at
    FROM activity_logs
    WHERE logged_at >= NOW() - ${interval}::interval
    ORDER BY logged_at ASC
  `
  return NextResponse.json(logs)
}
