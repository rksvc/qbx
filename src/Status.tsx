import { useEffect, useState } from 'preact/hooks'

import { fromNow, xfetch } from './utils'

import styles from './Status.module.css'

type Status = { version: string; supported: boolean; running_time: string; startup_time: string }

export default function Status() {
  const [status, setStatus] = useState<Status>()
  useEffect(() => {
    const sync = async () => setStatus(await xfetch<Status>('api/status'))
    sync()
    const id = setInterval(sync, 10_000)
    return () => clearInterval(id)
  }, [])

  return (
    <div class={styles.statusBar}>
      <div class={`${styles.statusPill}${status?.supported ? '' : ` ${styles.isOff}`}`}>
        <span class={styles.statusDot} aria-hidden="true" />
        <b>{status?.supported ? 'Running' : 'Stopped'}</b>
        <span>
          {status?.supported
            ? `Stable for ${fromNow(status.running_time)}`
            : status?.version
              ? 'qBittorrent API >= v2.3 required'
              : 'No running instance detected'}
        </span>
      </div>
      <dl class={styles.statusFacts}>
        <div>
          <dt>qBittorrent API</dt>
          <dd class={status?.version ? styles.mono : styles.isMuted}>
            {status?.version ? `v${status.version}` : 'unavailable'}
          </dd>
        </div>
        <div>
          <dt>Server started</dt>
          <dd class={status?.startup_time ? styles.mono : styles.isMuted}>
            {status?.startup_time ? `${fromNow(status.startup_time)} ago` : 'unavailable'}
          </dd>
        </div>
      </dl>
    </div>
  )
}
