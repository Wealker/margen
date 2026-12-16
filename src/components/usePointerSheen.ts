import type { PointerEvent } from 'react'

/** Desplaza el reflejo del cristal siguiendo al puntero (solo ratón / lápiz). */
export function pointerSheen(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === 'touch') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}
