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
            background: 'radial-gradient(circle at 40% 40%, #8fa8ff, #6a7dff 45%, transparent 70%)',
            animation: 'drift-a 38s ease-in-out infinite',
            ['--od' as string]: 0.5,
          }}
        />
        <div
          className="blob"
          style={{
            width: '55vmax', height: '55vmax', right: '-20vmax', top: '6vmax',
            background: 'radial-gradient(circle at 50% 50%, #ffb8a0, #ff9a8a 40%, transparent 70%)',
            animation: 'drift-b 46s ease-in-out infinite',
            ['--o' as string]: 0.7,
            ['--od' as string]: 0.32,
          }}
        />
        <div
          className="blob"
          style={{
            width: '58vmax', height: '58vmax', left: '10vmax', bottom: '-28vmax',
            background: 'radial-gradient(circle at 50% 50%, #7fe6cf, #3cc7b4 42%, transparent 70%)',
            animation: 'drift-c 52s ease-in-out infinite',
            ['--o' as string]: 0.65,
            ['--od' as string]: 0.38,
          }}
        />
        <div
          className="blob"
          style={{
            width: '40vmax', height: '40vmax', right: '-6vmax', bottom: '-6vmax',
            background: 'radial-gradient(circle at 50% 50%, #d9a8ff, #b07cff 45%, transparent 70%)',
            animation: 'drift-a 60s ease-in-out infinite reverse',
            ['--o' as string]: 0.6,
            ['--od' as string]: 0.4,
          }}
        />
        <div
          className="blob"
          style={{
            width: '46vmax', height: '46vmax', left: '30vmax', top: '-12vmax',
            background: `radial-gradient(circle at 50% 50%, ${mood}, transparent 68%)`,
            transition: 'background 1.2s ease',
            animation: 'drift-b 34s ease-in-out infinite reverse',
            ['--o' as string]: 0.55,
            ['--od' as string]: 0.42,
          }}
        />
      </div>
      <div className="grain" aria-hidden />
    </>
  )
})
