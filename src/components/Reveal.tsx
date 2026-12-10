import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from '../lib'

export function Reveal({
  children, delay = 0, className, once = true,
}: { children: ReactNode; delay?: number; className?: string; once?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true)
        if (once) io.disconnect()
      } else if (!once) {
        setSeen(false)
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' })
    io.observe(node)
    return () => io.disconnect()
  }, [once])

  return (
    <div ref={ref} className={cx('reveal', seen && 'in', className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

export function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const root = document.documentElement
      const max = root.scrollHeight - root.clientHeight
      setProgress(max > 0 ? Math.min(100, Math.max(0, (root.scrollTop / max) * 100)) : 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <div className="scroll-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
}
