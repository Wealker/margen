import { useEffect } from 'react'
import { flushSync } from 'react-dom'
import { useActions, useAppState } from '../store/store'
import { useMediaQuery } from './useMediaQuery'
import type { ThemePref } from '../lib/types'

export function useResolvedTheme(): 'light' | 'dark' {
  const state = useAppState()
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  return state.theme === 'system' ? (systemDark ? 'dark' : 'light') : state.theme
}

/** Sincroniza la clase .dark y el color de la barra del sistema. */
export function useThemeSync() {
  const resolved = useResolvedTheme()
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolved === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#07080c' : '#eef0f5')
  }, [resolved])
}

/** Cambia el tema con una transición circular desde el punto pulsado (View Transitions). */
export function useSetTheme() {
  const { dispatch } = useActions()
  return (theme: ThemePref, origin?: { x: number; y: number }) => {
    const apply = () => flushSync(() => dispatch({ type: 'theme', theme }))
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!doc.startViewTransition || reduce) return apply()
    const x = origin?.x ?? innerWidth / 2
    const y = origin?.y ?? 0
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const t = doc.startViewTransition(() => {
      apply()
      const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.classList.toggle('dark', dark)
    })
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }
}
