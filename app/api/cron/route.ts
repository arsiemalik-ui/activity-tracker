import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { getPush } from '@/lib/push'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Only send between 7 AM and 12 PM in the configured timezone
  const tz = process.env.TIMEZONE ?? 'Europe/Amsterdam'
  const hour = new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: tz })
  if (Number(hour) < 7) {
    return NextResponse.json({ skipped: true, reason: 'outside active hours' })
  }

  const sql = getDb()
  const webpush = getPush()
  const subscriptions = await sql`SELECT endpoint, p256dh, auth FROM subscriptions`

  const payload = JSON.stringify({
    title: 'Activity Check-in',
    body: 'What did you do in the past hour?',
  })

  const results = await Promise.allSettled(
    subscriptions.map(sub =>
      webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload
      )
    )
  )

  // Clean up subscriptions that are no longer valid (HTTP 410 Gone)
  const expiredEndpoints = results
    .map((r, i) =>
      r.status === 'rejected' && (r.reason as { statusCode?: number })?.statusCode === 410
        ? subscriptions[i].endpoint
        : null
    )
    .filter(Boolean)

  if (expiredEndpoints.length > 0) {
    await Promise.all(
      expiredEndpoints.map(ep => sql`DELETE FROM subscriptions WHERE endpoint = ${ep}`)
    )
  }

  return NextResponse.json({
    sent: subscriptions.length - expiredEndpoints.length,
    removed: expiredEndpoints.length,
  })
}
