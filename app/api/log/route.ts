import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function POST(req: Request) {
  const { category, energy, content = '', logged_at } = await req.json()
  if (!category || !energy) {
    return NextResponse.json({ error: 'Category and energy are required' }, { status: 400 })
  }
  const sql = getDb()
  if (logged_at) {
    await sql`INSERT INTO activity_logs (content, category, energy, logged_at) VALUES (${content}, ${category}, ${energy}, ${logged_at})`
  } else {
    await sql`INSERT INTO activity_logs (content, category, energy) VALUES (${content}, ${category}, ${energy})`
  }
  return NextResponse.json({ ok: true })
}
