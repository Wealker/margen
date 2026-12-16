import type { AppState, Hue, Subject } from './types'

const seed: Array<[string, string, Hue, number]> = [
  ['Aplicaciones Web', 'CodeXml', 'blue', 19],
  ['Sistemas', 'Server', 'indigo', 26],
  ['Seguridad Informática', 'ShieldCheck', 'mint', 26],
  ['Redes', 'Network', 'cyan', 26],
  ['Digitalización', 'MonitorSmartphone', 'purple', 3],
  ['Afondamento', 'Telescope', 'orange', 3],
  ['IPE', 'Briefcase', 'yellow', 7],
  ['Inglés', 'Languages', 'pink', 7],
]

export function defaultSubjects(): Subject[] {
  const now = Date.now()
  return seed.map(([name, icon, hue, limit], i) => ({
    id: `s-${i + 1}`,
    name,
    icon,
    hue,
    limit,
    absences: 0,
    createdAt: now + i,
  }))
}

export function defaultState(): AppState {
  return { version: 1, subjects: defaultSubjects(), history: [], sort: 'risk', theme: 'system' }
}
