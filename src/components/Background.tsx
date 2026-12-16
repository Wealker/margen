import { memo } from 'react'

/**
 * Fondo ambiental: masas de color difuminadas que derivan lentamente.
 * Una de ellas toma el color del estado general, de modo que la "luz" de la app
 * se vuelve cálida cuando alguna asignatura se acerca al límite.
 */
export const Background = memo(function Background({ mood }: { mood: string }) {
  return (
    <>
      <div className="ambient" aria-hidden>
        <div
          className="blob"
          style={{
            width: '62vmax', height: '62vmax', left: '-14vmax', top: '-18vmax',
            background: 'radial-gradient(closest-side, #8fa8ff, color-mix(in srgb, #6a7dff 55%, transparent) 45%, color-mix(in srgb, #6a7dff 18%, transparent) 75%, transparent)',
            animation: 'drift-a 38s ease-in-out infinite',
            ['--od' as string]: 0.5,
          }}
        />
        <div
          className="blob"
          style={{
            width: '55vmax', height: '55vmax', right: '-20vmax', top: '6vmax',
            background: 'radial-gradient(closest-side, #ffb8a0, color-mix(in srgb, #ff9a8a 55%, transparent) 45%, color-mix(in srgb, #ff9a8a 18%, transparent) 75%, transparent)',
            animation: 'drift-b 46s ease-in-out infinite',
            ['--o' as string]: 0.7,
            ['--od' as string]: 0.32,
          }}
        />
        <div
          className="blob"
          style={{
            width: '58vmax', height: '58vmax', left: '10vmax', bottom: '-28vmax',
            background: 'radial-gradient(closest-side, #7fe6cf, color-mix(in srgb, #3cc7b4 55%, transparent) 45%, color-mix(in srgb, #3cc7b4 18%, transparent) 75%, transparent)',
            animation: 'drift-c 52s ease-in-out infinite',
            ['--o' as string]: 0.65,
            ['--od' as string]: 0.38,
          }}
        />
        <div
          className="blob"
          style={{
            width: '40vmax', height: '40vmax', right: '-6vmax', bottom: '-6vmax',
            background: 'radial-gradient(closest-side, #d9a8ff, color-mix(in srgb, #b07cff 55%, transparent) 45%, color-mix(in srgb, #b07cff 18%, transparent) 75%, transparent)',
            animation: 'drift-a 60s ease-in-out infinite reverse',
            ['--o' as string]: 0.6,
            ['--od' as string]: 0.4,
          }}
        />
        <div
          className="blob"
          style={{
            width: '46vmax', height: '46vmax', left: '30vmax', top: '-12vmax',
            background: `radial-gradient(closest-side, ${mood}, color-mix(in srgb, ${mood} 40%, transparent) 50%, transparent)`,
            transition: 'background 1.2s ease',
            animation: 'drift-b 34s ease-in-out infinite reverse',
            ['--o' as string]: 0.55,
            ['--od' as string]: 0.42,
          }}
        />
        <div className="grain" />
      </div>
    </>
  )
})
