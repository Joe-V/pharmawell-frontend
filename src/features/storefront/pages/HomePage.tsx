import {
  Activity,
  ArrowRight,
  FileCheck2,
  Grid2X2,
  Headphones,
  HeartPulse,
  Receipt,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router'
import { Reveal } from '../../../components/shared/Reveal.tsx'
import { Categories } from '../components/Categories.tsx'
import { HeroScene3D } from '../components/HeroScene3D.tsx'
import { Medicines } from '../components/Medicines.tsx'

const benefits = [
  { title: 'Fast Delivery', description: 'Across your area', icon: Truck },
  {
    title: 'Genuine Products',
    description: '100% authentic',
    icon: ShieldCheck,
  },
  {
    title: 'Support 24/7',
    description: "We're here to help",
    icon: Headphones,
  },
]

const platformFeatures = [
  {
    badge: 'Instant Search',
    title: 'Find by Trade Name or Ingredient',
    description:
      'Search across brand names or active medical ingredients in real time with live category filtering.',
    icon: Search,
    liveDot: false,
  },
  {
    badge: 'Pharmacist Verified',
    title: 'Safe Prescription Review',
    description:
      'Restricted medications automatically prompt for your Rx note and are reviewed by a licensed pharmacist.',
    icon: FileCheck2,
    liveDot: false,
  },
  {
    badge: 'Live Tracking',
    title: 'Real-Time Stock & Delivery',
    description:
      'See exact stock availability before adding to cart and track every step from approval to your doorstep.',
    icon: Activity,
    liveDot: true,
  },
  {
    badge: 'Digital Records',
    title: 'Printable Order Receipts',
    description:
      'Access your complete order history anytime and print clean, itemized pharmacy invoices in one click.',
    icon: Receipt,
    liveDot: false,
  },
]

export function HomePage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="mx-auto flex min-h-[calc(100vh-78px)] max-w-[1600px] px-5 py-7 sm:px-8 lg:py-9 xl:px-10">
        <div className="relative flex w-full overflow-hidden rounded-4xl bg-[linear-gradient(120deg,var(--primary-soft)_0%,var(--navbar)_48%,var(--hero-end)_100%)] px-7 py-9 sm:px-10 lg:px-16 lg:py-10">
          <div className="pointer-events-none absolute -left-24 -top-32 h-72 w-72 rounded-full bg-white/35 dark:bg-white/5" />
          <div className="pointer-events-none absolute -right-24 -bottom-44 h-96 w-96 rounded-full border-34 border-primary/10" />

          <div className="relative grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-[1.02fr_1fr_210px]">
            <div className="max-w-132.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1.5 text-xs font-bold text-primary">
                <ShieldCheck className="h-4 w-4" /> Trusted · Safe · Convenient
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl xl:text-6xl">
                Your Trusted{' '}
                <span className="text-primary">Online Pharmacy</span>
              </h1>
              <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
                Genuine medicines, everyday care, and wellness essentials
                delivered to your doorstep.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
                >
                  Explore Medicines <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-card px-5 py-3 text-sm font-bold text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-soft"
                >
                  <Grid2X2 className="h-4 w-4 text-primary" /> View Categories
                </Link>
              </div>
            </div>

            {/* Interactive Three.js 3D Scene + Color-Shifting Heartbeat Badge */}
            <div className="flex flex-col items-center">
              <HeroScene3D />

              <div className="animate-health-color mt-2 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-bold shadow-xs backdrop-blur-sm">
                <HeartPulse className="animate-heartbeat h-4.5 w-4.5 shrink-0" />
                <span>Your health, our priority.</span>
              </div>
            </div>

            {/* Floating Benefit Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {benefits.map(({ title, description, icon: Icon }, idx) => (
                <div
                  key={title}
                  className={[
                    'flex items-center gap-3 rounded-2xl border border-border bg-card/85 p-3 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-1',
                    idx === 1 ? 'lg:animate-float-delayed' : 'lg:animate-float-slow',
                  ].join(' ')}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <strong className="block text-sm text-foreground">
                      {title}
                    </strong>
                    <span className="block text-xs text-muted-foreground">
                      {description}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <Reveal>
        <Categories />
      </Reveal>

      {/* Platform Features Showcase */}
      <section className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 sm:py-16 xl:px-10">
        <Reveal>
          <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-primary-soft/60 blur-2xl" />

            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Why Choose PharmaWell
                </span>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Built for Safer, Smarter Care
                </h2>
              </div>
              <p className="max-w-sm text-xs text-muted-foreground sm:text-sm">
                Everything you need to order everyday wellness and prescription
                medicines with confidence.
              </p>
            </div>

            <div className="relative mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {platformFeatures.map((item, index) => {
                const Icon = item.icon
                const delay =
                  index === 0
                    ? 'delay-0'
                    : index === 1
                      ? 'delay-75'
                      : index === 2
                        ? 'delay-150'
                        : 'delay-200'

                return (
                  <Reveal key={item.title} delayClass={delay}>
                    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background/75 p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-md">
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
                      />

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                            <Icon className="h-5 w-5" />
                          </span>

                          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft/70 px-2.5 py-1 text-[11px] font-bold text-primary">
                            {item.liveDot && (
                              <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                              </span>
                            )}
                            {item.badge}
                          </span>
                        </div>

                        <h3 className="mt-4 text-base font-bold text-foreground">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Medicines Section */}
      <Reveal delayClass="delay-150">
        <Medicines />
      </Reveal>
    </main>
  )
}
