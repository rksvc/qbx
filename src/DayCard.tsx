import type { Log } from './App'
import LogRow from './LogRow'

import styles from './DayCard.module.css'

export default function DayCard({ date, logs }: { date: string; logs: Log[] }) {
  // oxlint-disable-next-line react/purity
  const isToday = date === new Date().toLocaleDateString()
  const isYesterday =
    !isToday &&
    date ===
      (() => {
        const d = new Date()
        d.setDate(d.getDate() - 1)
        return d.toLocaleDateString()
      })()

  return (
    <section class={styles.dayCard}>
      <div class={styles.dayTitle}>
        <h3>{date}</h3>
        {(isToday || isYesterday) && <b class={styles.dayTag}>{isToday ? 'Today' : 'Yesterday'}</b>}
      </div>
      <div class={styles.tableWrap}>
        <table>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Reason</th>
              <th scope="col">Upload</th>
              <th scope="col">Download</th>
              <th scope="col">Peer</th>
              <th scope="col">Client</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <LogRow key={log.date} log={log} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
