import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function PATCH(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sql = getDb()
  await sql`
    UPDATE habits SET
      last_reset_at = NOW(),
      best_streak = GREATEST(
        best_streak,
        FLOOR(EXTRACT(EPOCH FROM (NOW() - COALESCE(last_reset_at, created_at))) / 86400)::INTEGER
      )
    WHERE id = ${id}
  `
  return NextResponse.json({ ok: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sql = getDb()
  await sql`DELETE FROM habits WHERE id = ${id}`
  return NextResponse.json({ ok: true })
}
