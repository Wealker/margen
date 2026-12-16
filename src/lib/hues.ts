import type { Hue } from './types'

/** Paleta de sistema inspirada en los colores de iOS: [claro, base]. */
export const HUES: Record<Hue, { light: string; base: string; label: string }> = {
  blue: { light: '#5AB4FF', base: '#0A6CFF', label: 'Azul' },
  indigo: { light: '#8C8AFF', base: '#4B47E0', label: 'Índigo' },
  purple: { light: '#D48BFF', base: '#9B3FE0', label: 'Violeta' },
  pink: { light: '#FF8FB0', base: '#F0306A', label: 'Rosa' },
  red: { light: '#FF8A80', base: '#E5372C', label: 'Rojo' },
  orange: { light: '#FFC070', base: '#F2780A', label: 'Naranja' },
  yellow: { light: '#FFE27A', base: '#E8A800', label: 'Ámbar' },
  green: { light: '#7EE89A', base: '#22A84A', label: 'Verde' },
  mint: { light: '#7FF0DE', base: '#00B8A0', label: 'Menta' },
  teal: { light: '#78DCEB', base: '#1890A8', label: 'Turquesa' },
  cyan: { light: '#8AE2FF', base: '#1AA6E0', label: 'Cian' },
  graphite: { light: '#B4B8C4', base: '#5D6270', label: 'Grafito' },
}

export const HUE_ORDER: Hue[] = ['blue', 'indigo', 'purple', 'pink', 'red', 'orange', 'yellow', 'green', 'mint', 'teal', 'cyan', 'graphite']
