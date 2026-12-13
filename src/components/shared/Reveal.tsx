import type { ReactNode } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { cx } from './cx.ts'

type RevealProps = {
  children: ReactNode
  className?: string
  delayClass?: 'delay-0' | 'delay-75' | 'delay-150' | 'delay-200' | 'delay-300'
}

export function Reveal({
  children,
  className,
  delayClass = 'delay-0',
}: RevealProps) {
  const { ref, isInView } = useInView()

  return (
    <div
      ref={ref}
      className={cx(
        'transition-all duration-700 ease-out motion-reduce:transition-none',
        delayClass,
        isInView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
        className
      )}
    >
      {children}
    </div>
  )
}