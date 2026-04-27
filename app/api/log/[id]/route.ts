import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { category, energy, content = '' } = await req.json()
  if (!category || !energy) {
    return NextResponse.json({ error: 'Category and energy are required' }, { status: 400 })
  }
  const sql = getDb()
  await sql`UPDATE activity_logs SET category = ${category}, energy = ${energy}, content = ${content} WHERE id = ${id}`
  return NextResponse.json({ ok: true })
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sql = getDb()
  await sql`DELETE FROM activity_logs WHERE id = ${id}`
  return NextResponse.json({ ok: true })
}
