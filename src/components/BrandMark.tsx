export function BrandMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2.8 18.4c5.9-.3 12-.3 18.4-.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M3.9 18.1c0-5.2 3.5-9.2 8.1-9.2s8.1 4 8.1 9.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7.9 18v-2.4M12 13.4V18M16.1 18v-2.4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity=".75" />
      <path d="M12 5.3v3.4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity=".55" />
      <circle cx="12" cy="4.6" r="0.7" fill="currentColor" opacity=".8" />
    </svg>
  )
}
