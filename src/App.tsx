import { useEffect, useMemo, useRef, useState } from 'preact/hooks'

import DayCard from './DayCard'
import ReasonCard from './ReasonCard'
import Status from './Status'
import { xfetch, reasons, formatNumber } from './utils'

import styles from './App.module.css'

type Stats = Record<number, { session: number; all: number }>
export type Log = { date: string; t: number; p?: string; c?: string; d?: number; u?: number }

export default function App() {
  const [stats, setStats] = useState<Stats>()
  const [logs, setLogs] = useState<Log[]>()
  const [filter, setFilter] = useState('')
  const [cursor, setCursor] = useState<string>()
  const [hasMore, setHasMore] = useState(true)
  const loading = useRef(true)
  const sentryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    xfetch<Stats>('api/stats').then(setStats)
    xfetch<Log[]>('api/logs').then(resp => {
      setLogs(resp)
      loading.current = false
      const last = resp.at(-1)
      if (last) setCursor(last.date)
      else setHasMore(false)
    })
  }, [])

  useEffect(() => {
    if (!sentryRef.current || !cursor || !hasMore) return
    const observer = new IntersectionObserver(
      async entries => {
        if (!entries.some(entry => entry.isIntersecting) || loading.current) return
        loading.current = true
        try {
          const resp = await xfetch<Log[]>(`api/logs?before=${cursor}`)
          const last = resp.at(-1)
          if (last) {
            setLogs(prev => (prev ?? []).concat(resp))
            setCursor(last.date)
          } else {
            setHasMore(false)
          }
        } finally {
          loading.current = false
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentryRef.current)
    return () => observer.disconnect()
  }, [cursor, hasMore])

  const groups = useMemo(() => {
    if (!logs) return null
    const result = new Map<string, Log[]>()
    for (const log of logs) {
      if (filter && +filter !== log.t) continue
      const date = new Date(log.date).toLocaleDateString()
      let group = result.get(date)
      if (!group) result.set(date, (group = []))
      group.push(log)
    }
    return result
  }, [logs, filter])

  const session = stats && Object.values(stats).reduce((prev, curr) => prev + curr.session, 0)
  const all = stats && Object.values(stats).reduce((prev, curr) => prev + curr.all, 0)

  return (
    <main class={styles.shell}>
      <section>
        <div class={styles.pageHead}>
          <h1 class={styles.pageTitle}>QBX Console</h1>
          <Status />
        </div>
      </section>

      <section class={styles.section}>
        <div class={styles.sectionHead}>
          <h2 class={styles.sectionTitle}>Bans by reason</h2>
          <div class={styles.totals}>
            <span>
              This session <b>{session == null ? '-' : formatNumber(session)}</b>
            </span>
            <i aria-hidden="true" />
            <span>
              All time <b>{all == null ? '-' : formatNumber(all)}</b>
            </span>
          </div>
        </div>
        <div class={styles.reasonGrid}>
          {reasons.map(
            (reason, i) =>
              reason && (
                <ReasonCard
                  key={reason.name}
                  reason={reason}
                  session={stats?.[i].session}
                  all={stats?.[i].all}
                />
              ),
          )}
        </div>
      </section>

      <section class={styles.section}>
        <div class={styles.sectionHead}>
          <h2 class={styles.sectionTitle}>Ban log</h2>
          <select value={filter} onChange={evt => setFilter(evt.currentTarget.value)}>
            <option value="">All reasons</option>
            {reasons.map(
              (reason, i) =>
                reason && (
                  <option key={reason.name} value={i}>
                    {reason.name}
                  </option>
                ),
            )}
          </select>
        </div>
        <div>
          {groups?.size ? (
            [...groups.entries()].map(([date, group]) => (
              <DayCard key={date} date={date} logs={group} />
            ))
          ) : (
            <div class={styles.empty}>No bans match the selected reason.</div>
          )}
        </div>
        {hasMore && <div ref={sentryRef} class={styles.sentry} />}
      </section>
    </main>
  )
}
