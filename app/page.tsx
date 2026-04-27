'use client'

import { useState, useEffect, useCallback } from 'react'
import { CATEGORIES, ENERGY_LEVELS, CATEGORY_COLORS, ENERGY_COLORS, ENERGY_ICONS } from '@/lib/constants'
import type { Log } from '@/lib/types'

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const output = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) output[i] = rawData.charCodeAt(i)
  return output.buffer as ArrayBuffer
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as Record<string, unknown>).standalone === true
  )
}

type NotifStatus = 'loading' | 'unsupported' | 'not-standalone' | 'default' | 'granted' | 'denied'

export default function Home() {
  const [logs, setLogs] = useState<Log[]>([])
  const [category, setCategory] = useState<string>(CATEGORIES[0])
  const [energy, setEnergy] = useState<string>('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [notifStatus, setNotifStatus] = useState<NotifStatus>('loading')
  const [subscribing, setSubscribing] = useState(false)

  const fetchLogs = useCallback(async () => {
    const res = await fetch('/api/logs')
    if (res.ok) setLogs(await res.json())
  }, [])

  useEffect(() => {
    fetchLogs()
    initNotifications()
  }, [fetchLogs])

  async function initNotifications() {
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      setNotifStatus('unsupported')
      return
    }
    try {
      await navigator.serviceWorker.register('/sw.js', { scope: '/' })
    } catch (e) {
      console.error('SW registration failed:', e)
    }
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !isStandalone()) {
      setNotifStatus('not-standalone')
      return
    }
    setNotifStatus(Notification.permission as NotifStatus)
  }

  async function enableNotifications() {
    setSubscribing(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') { setNotifStatus('denied'); return }
      const reg = await navigator.serviceWorker.ready
      const existing = await reg.pushManager.getSubscription()
      if (existing) await existing.unsubscribe()
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      })
      await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub),
      })
      setNotifStatus('granted')
    } catch (err) {
      console.error('Push subscription failed:', err)
    } finally {
      setSubscribing(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!energy) return
    setSubmitting(true)
    try {
      await fetch('/api/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, energy, content: content.trim() }),
      })
      setContent('')
      setEnergy('')
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 2500)
      await fetchLogs()
    } finally {
      setSubmitting(false)
    }
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  function formatDate(dateStr: string) {
    const date = new Date(dateStr)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  }

  const grouped = logs.reduce<Record<string, Log[]>>((acc, log) => {
    const key = new Date(log.logged_at).toDateString()
    ;(acc[key] ??= []).push(log)
    return acc
  }, {})

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-lg mx-auto px-4 pt-12 pb-32">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Activity Tracker</h1>
          <p className="text-slate-400 text-sm mt-1">Log what you do each hour</p>
        </div>

        {notifStatus === 'not-standalone' && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <p className="text-sm font-semibold text-amber-300 mb-1">Add to Home Screen first</p>
            <p className="text-xs text-amber-400/80">
              In Safari: tap Share → &quot;Add to Home Screen&quot;, then open from there to enable notifications.
            </p>
          </div>
        )}
        {notifStatus === 'default' && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between gap-4">
            <p className="text-sm text-blue-300">Enable hourly reminders</p>
            <button onClick={enableNotifications} disabled={subscribing}
              className="shrink-0 px-4 py-2 bg-blue-500 hover:bg-blue-400 disabled:opacity-50 rounded-xl text-sm font-semibold transition-colors">
              {subscribing ? 'Enabling…' : 'Enable'}
            </button>
          </div>
        )}
        {notifStatus === 'denied' && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
            <p className="text-sm text-red-400">Notifications blocked. Go to Settings → Safari → this site to allow them.</p>
          </div>
        )}
        {notifStatus === 'granted' && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-sm text-emerald-400">Hourly reminders are active</p>
          </div>
        )}

        {/* Log form */}
        <form onSubmit={handleSubmit} className="mb-10 space-y-3">
          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors text-base appearance-none"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Energy */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Energy level</label>
            <div className="flex gap-2">
              {ENERGY_LEVELS.map(level => {
                const selected = energy === level
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setEnergy(level)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors"
                    style={selected
                      ? { backgroundColor: ENERGY_COLORS[level] + '22', color: ENERGY_COLORS[level], borderColor: ENERGY_COLORS[level] + '66' }
                      : { backgroundColor: 'transparent', color: '#64748b', borderColor: '#1e293b' }
                    }
                  >
                    {ENERGY_ICONS[level]} {level}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Notes <span className="text-slate-600">(optional)</span></label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Any details to add…"
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-white placeholder-slate-600 resize-none focus:outline-none focus:border-blue-500 transition-colors text-base leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !energy}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-2xl font-semibold transition-colors text-base"
          >
            {submitting ? 'Saving…' : submitted ? '✓ Logged!' : 'Log Activity'}
          </button>
        </form>

        {/* History */}
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">History</h2>
          {Object.keys(grouped).length === 0 ? (
            <p className="text-slate-600 text-sm">No entries yet — start by logging what you just did.</p>
          ) : (
            Object.entries(grouped).map(([dateKey, dayLogs]) => (
              <div key={dateKey} className="mb-8">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  {formatDate(dayLogs[0].logged_at)}
                </p>
                <div className="space-y-2">
                  {dayLogs.map(log => (
                    <div key={log.id} className="flex gap-3 items-start">
                      <span className="shrink-0 w-14 text-xs text-slate-500 pt-3.5 tabular-nums">
                        {formatTime(log.logged_at)}
                      </span>
                      <div className="flex-1 bg-slate-900 rounded-2xl px-4 py-3">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          {log.category && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: (CATEGORY_COLORS[log.category] ?? '#6b7280') + '28', color: CATEGORY_COLORS[log.category] ?? '#9ca3af' }}>
                              {log.category}
                            </span>
                          )}
                          {log.energy && (
                            <span className="text-xs font-medium" style={{ color: ENERGY_COLORS[log.energy] ?? '#9ca3af' }}>
                              {ENERGY_ICONS[log.energy]} {log.energy}
                            </span>
                          )}
                        </div>
                        {log.content && (
                          <p className="text-sm text-slate-300 leading-relaxed">{log.content}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}
