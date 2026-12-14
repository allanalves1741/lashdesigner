import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ApptStatus } from '../types'
import { STATUS_LABEL, STATUS_STYLE } from '../types'

export const cn = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(' ')

export function Mark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="markGrad" x1="0" y1="0" x2="64" y2="64">
          <stop stopColor="#C8577B" />
          <stop offset="1" stopColor="#753049" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill="url(#markGrad)" />
      <path
        d="M13 35c6.5-8.5 12.5-12.5 19-12.5S44.5 26.5 51 35"
        stroke="#FBEFE7"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="35" r="4.8" fill="#FBEFE7" />
      <path
        d="M21 20.5 18.2 15M32 18.5V12.5M43 20.5l2.8-5.5"
        stroke="#FBEFE7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Card({
  children,
  className,
  as: As = 'div',
}: {
  children: ReactNode
  className?: string
  as?: any
}) {
  return <As className={cn('card', className)}>{children}</As>
}

export function StatusBadge({ status, className }: { status: ApptStatus; className?: string }) {
  return (
    <span className={cn('chip', STATUS_STYLE[status], className)}>{STATUS_LABEL[status]}</span>
  )
}

export function Avatar({
  name,
  size = 'md',
}: {
  name: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const palette = [
    'from-rose-400 to-rose-600',
    'from-amber-300 to-amber-500',
    'from-emerald-300 to-emerald-500',
    'from-sky-300 to-sky-500',
    'from-violet-300 to-violet-500',
    'from-fuchsia-300 to-fuchsia-500',
  ]
  const hash = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const gradient = palette[hash % palette.length]
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
  const sizes = { sm: 'h-9 w-9 text-[12px]', md: 'h-11 w-11 text-[14px]', lg: 'h-16 w-16 text-lg' }
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white shadow-sm',
        gradient,
        sizes[size],
      )}
    >
      {initials || '?'}
    </span>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = original
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative flex max-h-[92vh] w-full animate-slide-up flex-col rounded-t-[28px] bg-cream shadow-lift sm:animate-fade-up sm:rounded-[28px]',
          wide ? 'sm:max-w-2xl' : 'sm:max-w-lg',
        )}
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-4 sm:pt-5">
          <div className="min-w-0">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-ink/10 sm:hidden" />
            <h2 className="truncate font-display text-xl text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[13px] text-ink/55">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="mt-4 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/5 text-ink/60 transition hover:bg-ink/10 sm:mt-0"
          >
            <X size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2">{children}</div>
        {footer && (
          <div className="border-t border-black/5 bg-cream/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function Field({
  label,
  hint,
  children,
  className,
  as: Tag = 'label',
}: {
  label: string
  hint?: string
  children: ReactNode
  className?: string
  as?: 'label' | 'div'
}) {
  return (
    <Tag className={cn('block', className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] text-ink/45">{hint}</span>}
    </Tag>
  )
}

export function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  icon?: LucideIcon
  tone?: 'default' | 'rose' | 'emerald' | 'amber'
}) {
  const tones = {
    default: 'bg-white text-ink',
    rose: 'bg-rose-600 text-white',
    emerald: 'bg-emerald-50 text-emerald-800',
    amber: 'bg-amber-50 text-amber-800',
  }
  const muted = tone === 'rose' ? 'text-white/70' : 'text-ink/50'
  return (
    <div className={cn('rounded-3xl p-4 shadow-card', tones[tone])}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn('text-[12px] font-medium', muted)}>{label}</span>
        {Icon && <Icon size={16} className={muted} />}
      </div>
      <div className="mt-1.5 font-display text-[22px] leading-tight">{value}</div>
      {hint && <div className={cn('mt-0.5 text-[11px]', muted)}>{hint}</div>}
    </div>
  )
}

export function Progress({
  value,
  max,
  className,
}: {
  value: number
  max: number
  className?: string
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-ink/[0.08]', className)}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-600 transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={cn('inline-flex rounded-full bg-ink/[0.05] p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition',
            value === o.value ? 'bg-white text-ink shadow-sm' : 'text-ink/55 hover:text-ink/80',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-400">
        <Icon size={26} />
      </div>
      <h3 className="mt-4 font-display text-lg text-ink">{title}</h3>
      {text && <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-ink/55">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-[26px] leading-tight text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-ink/55">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
