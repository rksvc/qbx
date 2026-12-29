import { formatNumber, reasons } from './utils'

import styles from './ReasonCard.module.css'

export default function ReasonCard({
  reason: { name, color, darkColor, explanation },
  session,
  all,
}: {
  reason: Exclude<(typeof reasons)[number], null>
  session?: number
  all?: number
}) {
  return (
    <article class={styles.reasonCard} style={{ '--c-light': color, '--c-dark': darkColor }}>
      <div class={styles.reasonTop}>
        <span class={styles.reasonDot} aria-hidden="true" />
        <h3 class={styles.reasonName} title={explanation}>
          {name}
        </h3>
      </div>
      <div class={styles.reasonMetrics}>
        <div>
          <span class={styles.metricLabel}>This session</span>
          <b class={styles.metricValue}>{session == null ? '-' : formatNumber(session)}</b>
        </div>
        <i aria-hidden="true" />
        <div>
          <span class={styles.metricLabel}>All time</span>
          <b class={styles.metricValue}>{all == null ? '-' : formatNumber(all)}</b>
        </div>
      </div>
    </article>
  )
}
