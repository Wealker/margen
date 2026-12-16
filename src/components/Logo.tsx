/** Marca de Margen: un anillo abierto — el hueco es el margen que te queda. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2f6b" />
          <stop offset="1" stopColor="#0b0d1a" />
        </linearGradient>
        <linearGradient id="logo-arc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9fe8ff" />
          <stop offset=".55" stopColor="#7d8bff" />
          <stop offset="1" stopColor="#ff9fb8" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill="url(#logo-bg)" />
      <rect x=".5" y=".5" width="63" height="63" rx="18.5" fill="none" stroke="white" strokeOpacity=".22" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="white" strokeOpacity=".12" strokeWidth="7" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="url(#logo-arc)" strokeWidth="7" strokeLinecap="round" strokeDasharray="78 200" transform="rotate(-90 32 32)" />
      <circle cx="32" cy="15" r="3.5" fill="white" />
    </svg>
  )
}
