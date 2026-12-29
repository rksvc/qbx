export const reasons = [
  null,
  {
    name: 'Blocked subnet',
    color: '#DE394B',
    darkColor: '#FF7076',
    explanation: 'Ban peers in banned subnets',
  },
  {
    name: 'Weird client',
    color: '#C46103',
    darkColor: '#F97E0F',
    explanation: 'Ban peers with weird client names',
  },
  {
    name: 'Leecher client',
    color: '#A17904',
    darkColor: '#CE9C09',
    explanation: 'Ban peers with well-known leecher client names',
  },
  {
    name: 'Obsolete client',
    color: '#859705',
    darkColor: '#9CB10A',
    explanation: 'Ban peers with obsolete client names',
  },
  {
    name: 'Upload > total size',
    color: '#079A4A',
    darkColor: '#2CC366',
    explanation: 'Ban peers with uploaded data more than torrent total size',
  },
  {
    name: 'No progress',
    color: '#08877A',
    darkColor: '#05B0A0',
    explanation: 'Ban peers with uploaded data exceeding 10 MB and no progress',
  },
  {
    name: 'Shrunk progress',
    color: '#0D9CB8',
    darkColor: '#0CC5E7',
    explanation: 'Ban peers with shrunk progress',
  },
  {
    name: 'Upload > progress',
    color: '#0784DD',
    darkColor: '#4DAAFF',
    explanation: 'Ban peers with uploaded data more than increased progress',
  },
  {
    name: 'Subnet bans > 4',
    color: '#7268F2',
    darkColor: '#9797FE',
    explanation: 'Ban subnets with more than 4 banned peers',
  },
  {
    name: 'Subnet peers > 4',
    color: '#AB51D1',
    darkColor: '#CE7DF1',
    explanation: 'Ban subnets with more than 4 peers',
  },
]

export async function xfetch<T = unknown>(url: string): Promise<T> {
  const resp = await fetch(url)
  if (!resp.ok)
    if (resp.status === 500) throw new Error(await resp.json())
    else throw new Error(`${resp.status} ${resp.statusText}`)
  return await resp.json()
}

export function fromNow(date: string) {
  let s = ''
  let secs = (Date.now() - new Date(date).getTime()) / 1000
  if (secs >= 24 * 60 * 60) {
    s += `${Math.round(secs / (24 * 60 * 60))}d`
    secs %= 24 * 60 * 60
  }
  if (secs >= 60 * 60) {
    s += `${Math.round(secs / (60 * 60))}h`
    secs %= 60 * 60
  }
  if (secs >= 60 || !s) s += `${Math.round(secs / 60)}m`
  return s
}

export function formatBytes(n: number) {
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n && n.toFixed(1)} ${units[i]}`
}

export function formatNumber(n: number) {
  return n.toLocaleString('en-US')
}
