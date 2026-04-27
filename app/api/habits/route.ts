import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

const tz = process.env.TIMEZONE ?? 'Europe/Amsterdam'

function calcStreak(lastResetAt: string | null, createdAt: string): number {
  const start = lastResetAt ? new Date(lastResetAt) : new Date(createdAt)
  const now = new Date()
  return Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))
}

export async function GET() {
  const sql = getDb()
  const habits = await sql`SELECT id, name, last_reset_at, created_at, best_streak FROM habits ORDER BY created_at ASC`
  return NextResponse.json(habits.map(h => ({
    id: h.id,
    name: h.name,
    streak: calcStreak(h.last_reset_at, h.created_at),
    best_streak: Math.max(h.best_streak ?? 0, calcStreak(h.last_reset_at, h.created_at)),
  })))
}

export async function POST(req: Request) {
  const { name } = await req.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Name required' }, { status: 400 })
  const sql = getDb()
  const [habit] = await sql`INSERT INTO habits (name) VALUES (${name.trim()}) RETURNING id, name, last_reset_at, created_at`
  return NextResponse.json({ id: habit.id, name: habit.name, streak: 0 })
}

export { tz }
