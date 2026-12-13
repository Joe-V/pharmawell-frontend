import { useState, type ReactNode } from 'react'
import {
  faFacebookF,
  faInstagram,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { ArrowUp, Check } from 'lucide-react'
import { Link } from 'react-router'

function SocialIcon({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <a
      href="#social"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full text-primary transition-all duration-200 hover:-translate-y-1 hover:rotate-6 hover:bg-primary hover:text-primary-foreground hover:shadow-sm"
    >
      {children}
    </a>
  )
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="glass-surface relative overflow-hidden border-x-0 border-b-0 bg-[linear-gradient(112deg,color-mix(in_srgb,var(--muted)_80%,transparent)_0%,color-mix(in_srgb,var(--navbar)_72%,transparent)_48%,color-mix(in_srgb,var(--primary-soft)_72%,transparent)_100%)]">
      {/* Floating Ambient Orbs */}
      <span className="animate-float-slow pointer-events-none absolute -bottom-24 -left-10 h-44 w-44 rounded-full bg-primary/10 blur-sm" />
      <span className="animate-float-delayed pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10" />

      <div className="relative mx-auto flex w-full flex-col gap-7 px-5 py-8 sm:px-[6vw] lg:flex-row lg:items-center lg:gap-6 lg:py-7">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="PharmaWell home"
        >
          <img
            src="/pharmawell-logo.png"
            alt="PharmaWell logo"
            className="h-11 w-11 object-contain transition-transform duration-300 group-hover:rotate-12"
          />
          <span className="leading-tight">
            <span className="block text-xl font-extrabold tracking-[-0.06em] text-foreground">
              PharmaWell
            </span>
            <span className="block text-xs font-medium text-muted-foreground">
              Online Pharmacy
            </span>
          </span>
        </Link>

        <div className="hidden h-12 w-px bg-primary/30 lg:block" />

        <nav
          className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-foreground 2xl:flex-nowrap"
          aria-label="Footer navigation"
        >
          <Link to="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <Link to="/categories" className="transition-colors hover:text-primary">
            Categories
          </Link>
          <Link to="/products" className="transition-colors hover:text-primary">
            Medicines
          </Link>
          <Link to="/my-orders" className="transition-colors hover:text-primary">
            Track Orders
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1 lg:ml-auto">
          <SocialIcon label="Facebook">
            <FontAwesomeIcon icon={faFacebookF} className="h-5 w-5" />
          </SocialIcon>
          <SocialIcon label="Instagram">
            <FontAwesomeIcon icon={faInstagram} className="h-5 w-5" />
          </SocialIcon>
          <SocialIcon label="X">
            <FontAwesomeIcon icon={faXTwitter} className="h-5 w-5" />
          </SocialIcon>
          <SocialIcon label="YouTube">
            <FontAwesomeIcon icon={faYoutube} className="h-5 w-6" />
          </SocialIcon>
        </div>

        <div className="hidden h-12 w-px bg-primary/30 2xl:block" />

        {/* Interactive Newsletter Form */}
        <form onSubmit={handleSubscribe} className="w-full shrink-0 sm:max-w-97.5">
          <label
            htmlFor="newsletter"
            className="mb-2 block text-sm font-bold text-foreground"
          >
            Subscribe to our newsletter
          </label>
          {subscribed ? (
            <div className="animate-dialog-in flex items-center justify-between gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-2.5 text-xs font-semibold text-success-soft-foreground">
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                Subscribed! Wellness updates on the way.
              </span>
              <button
                type="button"
                onClick={() => setSubscribed(false)}
                className="cursor-pointer underline opacity-80 hover:opacity-100"
              >
                Reset
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                id="newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="min-w-0 flex-1 rounded-xl border border-primary/20 bg-card px-4 py-3 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-3 focus:ring-focus-halo"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary-hover active:translate-y-0"
              >
                Subscribe
              </button>
            </div>
          )}
        </form>

        {/* Smooth Back-to-Top Button */}
        <button
          type="button"
          aria-label="Back to top"
          title="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group grid h-10 w-10 shrink-0 cursor-pointer place-items-center self-end rounded-full border border-border bg-card text-primary shadow-xs transition-all duration-200 hover:-translate-y-1 hover:bg-primary hover:text-primary-foreground lg:self-center"
        >
          <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
        </button>
      </div>
    </footer>
  )
}