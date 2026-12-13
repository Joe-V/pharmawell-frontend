import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Moon, Pill, ShieldCheck, Sun } from 'lucide-react'
import { useTheme } from '../../../hooks/useTheme'

type HeroFeature = {
  icon: ReactNode
  text: string
}

type AuthLayoutProps = {
  heroTitle: string
  heroSubtitle: string
  heroFeatures: HeroFeature[]
  heroVariant?: 'bottle' | 'shield'
  cardIcon: ReactNode
  cardIconVariant?: 'primary' | 'success'
  title: string
  subtitle?: ReactNode
  children: ReactNode
}

function HeroVisual({ variant }: { variant: 'bottle' | 'shield' }) {
  return (
    <div className="relative mt-6 flex items-center justify-end pr-2 pt-4 select-none">
      <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-card/70 shadow-sm ring-1 ring-border">
        <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-md">
          {variant === 'shield' ? (
            <ShieldCheck className="h-16 w-16" strokeWidth={1.75} />
          ) : (
            <Pill className="h-16 w-16" strokeWidth={1.75} />
          )}
        </div>
        <span className="absolute -bottom-2 -left-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card text-secondary shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </span>
      </div>
    </div>
  )
}

export function AuthLayout({
  heroTitle,
  heroSubtitle,
  heroFeatures,
  heroVariant = 'bottle',
  cardIcon,
  cardIconVariant = 'primary',
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-border bg-navbar/95 shadow-[0_3px_14px_color-mix(in_srgb,var(--shadow-tint)_4%,transparent)] backdrop-blur">
        <div className="mx-auto flex h-[78px] max-w-[1600px] items-center justify-between px-5 sm:px-8 xl:px-10">
          <Link to="/" className="flex items-center gap-2.5" aria-label="PharmaWell home">
            <img src="/pharmawell-logo.png" alt="" className="h-12 w-12 object-contain" />
            <div className="leading-tight">
              <span className="block text-[1.45rem] font-bold tracking-[-0.04em] text-foreground">
                PharmaWell
              </span>
              <span className="block text-sm font-medium text-muted-foreground">
                Online Pharmacy
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="grid h-10 w-10 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo"
            >
              {theme === 'dark' ? (
                <Sun className="h-6 w-6" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-primary/30 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Split Grid */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6">
        <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Hero Panel */}
          <section className="hidden lg:col-span-7 lg:flex lg:flex-col lg:justify-between rounded-3xl border border-border bg-linear-to-br from-auth-start to-auth-end p-10">
            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground">
                  {heroTitle}
                </h1>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                  {heroSubtitle}
                </p>
              </div>

              <ul className="space-y-3.5 pt-2">
                {heroFeatures.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-xs">
                      {item.icon}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <HeroVisual variant={heroVariant} />
          </section>

          {/* Right Form Card */}
          <section className="lg:col-span-5 flex flex-col justify-center rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9">
            <div className="mb-6 flex flex-col items-center text-center">
              <div
                className={[
                  'mb-4 flex h-14 w-14 items-center justify-center',
                  cardIconVariant === 'success'
                    ? 'rounded-full bg-success-soft text-success'
                    : 'rounded-2xl bg-primary-soft text-primary',
                ].join(' ')}
              >
                {cardIcon}
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
              )}
            </div>

            {children}
          </section>
        </div>
      </main>
    </div>
  )
}
