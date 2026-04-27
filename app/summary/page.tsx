'use client'

import { useState, useEffect } from 'react'
import { CATEGORY_COLORS, ENERGY_COLORS, ENERGY_ICONS, CATEGORIES } from '@/lib/constants'
import type { Log } from '@/lib/types'

type Period = 'day' | 'week'

function CategoryBreakdown({ logs }: { logs: Log[] }) {
  const total = logs.filter(l => l.category).length
  if (total === 0) return <p className="text-slate-600 text-sm">No categorised entries yet.</p>

  const counts = CATEGORIES.map(cat => ({
    cat,
    count: logs.filter(l => l.category === cat).length,
  })).filter(x => x.count > 0).sort((a, b) => b.count - a.count)

  return (
    <div className="space-y-3">
      {counts.map(({ cat, count }) => {
        const pct = Math.round((count / total) * 100)
        const color = CATEGORY_COLORS[cat] ?? '#6b7280'
        return (
          <div key={cat}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium" style={{ color }}>{cat}</span>
              <span className="text-slate-500">{count}h · {pct}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function EnergyBreakdown({ logs }: { logs: Log[] }) {
  const withEnergy = logs.filter(l => l.energy)
  if (withEnergy.length === 0) return <p className="text-slate-600 text-sm">No energy data yet.</p>

  const levels = ['Low', 'Medium', 'High'] as const
  return (
    <div className="flex gap-3">
      {levels.map(level => {
        const count = withEnergy.filter(l => l.energy === level).length
        const pct = Math.round((count / withEnergy.length) * 100)
        const color = ENERGY_COLORS[level]
        return (
          <div key={level} className="flex-1 rounded-2xl p-3 text-center border"
            style={{ backgroundColor: color + '12', borderColor: color + '33' }}>
            <p className="text-lg font-bold" style={{ color }}>{ENERGY_ICONS[level]}</p>
            <p className="text-sm font-semibold text-white mt-1">{count}</p>
            <p className="text-xs mt-0.5" style={{ color }}>{level}</p>
            <p className="text-xs text-slate-600 mt-0.5">{pct}%</p>
          </div>
        )
      })}
    </div>
  )
}

function WeekChart({ logs }: { logs: Log[] }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d
  })

  const counts = days.map(d => ({
    label: d.toLocaleDateString('en-US', { weekday: 'short' }),
    count: logs.filter(l => new Date(l.logged_at).toDateString() === d.toDateString()).length,
  }))

  const max = Math.max(...counts.map(d => d.count), 1)

  return (
    <div className="flex items-end gap-1.5 h-20">
      {counts.map(({ label, count }) => (
        <div key={label} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full bg-slate-800 rounded-t-sm flex items-end" style={{ height: '60px' }}>
            <div
              className="w-full rounded-t-sm bg-blue-500/60 transition-all"
              style={{ height: `${(count / max) * 60}px` }}
            />
          </div>
          <span className="text-xs text-slate-500">{label}</span>
        </div>
      ))}
    </div>
  )
}

export default function Summary() {
  const [period, setPeriod] = useState<Period>('day')
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/summary?period=${period}`)
      .then(r => r.json())
      .then(data => { setLogs(data); setLoading(false) })
  }, [period])

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-lg mx-auto px-4 pt-12 pb-32">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-slate-400 text-sm mt-1">How you spent your time</p>
        </div>

        {/* Period toggle */}
        <div className="flex bg-slate-900 rounded-2xl p-1 mb-8">
          {(['day', 'week'] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                period === p ? 'bg-blue-600 text-white' : 'text-slate-400'
              }`}
            >
              {p === 'day' ? 'Today' : 'This Week'}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-600 text-sm">Loading…</p>
        ) : (
          <div className="space-y-8">
            {/* Summary stat */}
            <div className="bg-slate-900 rounded-2xl p-4">
              <p className="text-3xl font-bold text-white">{logs.length}</p>
              <p className="text-slate-400 text-sm mt-1">
                {period === 'day' ? 'hours logged today' : 'hours logged this week'}
              </p>
            </div>

            {/* Week chart (week view only) */}
            {period === 'week' && (
              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Daily breakdown</h2>
                <WeekChart logs={logs} />
              </div>
            )}

            {/* Category breakdown */}
            <div>
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">By category</h2>
              <CategoryBreakdown logs={logs} />
            </div>

            {/* Energy breakdown */}
            <div>
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Energy levels</h2>
              <EnergyBreakdown logs={logs} />
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
