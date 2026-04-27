'use client'

import { useState, useEffect } from 'react'

type Habit = {
  id: number
  name: string
  streak: number
  best_streak: number
}

export default function Streaks() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  const [resetting, setResetting] = useState<number | null>(null)

  async function load() {
    const res = await fetch('/api/habits')
    if (res.ok) setHabits(await res.json())
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function resetHabit(id: number) {
    setResetting(id)
    await fetch(`/api/habits/${id}`, { method: 'PATCH' })
    setHabits(prev => prev.map(h => h.id === id ? { ...h, streak: 0 } : h))
    setResetting(null)
  }

  async function addHabit() {
    if (!newName.trim()) return
    setAdding(true)
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    })
    if (res.ok) {
      const habit = await res.json()
      setHabits(prev => [...prev, habit])
      setNewName('')
    }
    setAdding(false)
  }

  async function deleteHabit(id: number) {
    await fetch(`/api/habits/${id}`, { method: 'DELETE' })
    setHabits(prev => prev.filter(h => h.id !== id))
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-lg mx-auto px-4 pt-12 pb-32">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Streaks</h1>
          <p className="text-slate-400 text-sm mt-1">Tap Reset when you break a habit</p>
        </div>

        {loading ? (
          <p className="text-slate-600 text-sm">Loading…</p>
        ) : (
          <div className="space-y-3">
            {habits.length === 0 && (
              <p className="text-slate-600 text-sm">No habits yet — add one below.</p>
            )}
            {habits.map(habit => (
              <div key={habit.id} className="bg-slate-900 rounded-2xl px-4 py-4 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{habit.name}</p>
                  <p className="text-2xl font-bold mt-1" style={{ color: habit.streak >= 7 ? '#22c55e' : habit.streak >= 3 ? '#f59e0b' : '#94a3b8' }}>
                    {habit.streak} <span className="text-sm font-normal text-slate-500">days</span>
                  </p>
                  {habit.best_streak > 0 && (
                    <p className="text-xs text-slate-600 mt-0.5">Best: {habit.best_streak} days</p>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => resetHabit(habit.id)}
                    disabled={resetting === habit.id}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition-colors"
                  >
                    {resetting === habit.id ? '…' : 'Reset'}
                  </button>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add habit */}
        <div className="mt-8">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Add habit</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addHabit()}
              placeholder="e.g. 10,000 steps, No McDonald's…"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors text-base"
            />
            <button
              onClick={addHabit}
              disabled={adding || !newName.trim()}
              className="shrink-0 px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 rounded-2xl font-semibold transition-colors text-sm"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
