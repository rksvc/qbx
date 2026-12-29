import type { Log } from './App'
import { formatBytes, reasons } from './utils'

import styles from './LogRow.module.css'

export default function LogRow({
  log: { date, t: type, p: peer, c: client, d: download, u: upload },
}: {
  log: Log
}) {
  const { color, darkColor, name, explanation } = reasons[type] ?? {
    color: '#5f6f66',
    darkColor: '#94a69c',
    name: 'Clear blacklist',
  }
  return (
    <tr class={styles.row} style={{ '--c-light': color, '--c-dark': darkColor }}>
      <td class={styles.tdTime}>{new Date(date).toLocaleTimeString()}</td>
      <td style={{ display: 'flex' }}>
        <span class={styles.reasonLabel} title={explanation}>
          {name}
        </span>
      </td>
      {type > 0 && type < 9 ? (
        <>
          <td class={styles.tdUpload}>↑ {formatBytes(upload ?? 0)}</td>
          <td class={styles.tdDownload}>↓ {formatBytes(download ?? 0)}</td>
        </>
      ) : (
        <>
          <td></td>
          <td></td>
        </>
      )}
      <td class={styles.tdPeer}>{peer}</td>
      <td>{client && <span class={styles.clientTag}>{client}</span>}</td>
    </tr>
  )
}
