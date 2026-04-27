import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function POST(req: Request) {
  const { category, energy, content = '' } = await req.json()
  if (!category || !energy) {
    return NextResponse.json({ error: 'Category and energy are required' }, { status: 400 })
  }
  const sql = getDb()
  await sql`
    INSERT INTO activity_logs (content, category, energy)
    VALUES (${content}, ${category}, ${energy})
  `
  return NextResponse.json({ ok: true })
}
