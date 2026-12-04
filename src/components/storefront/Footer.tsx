import {
  faFacebookF,
  faInstagram,
  faXTwitter,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router";

function SocialIcon({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href="#social"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
    >
      {children}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="glass-surface relative overflow-hidden border-x-0 border-b-0 bg-[linear-gradient(112deg,color-mix(in_srgb,var(--muted)_80%,transparent)_0%,color-mix(in_srgb,var(--navbar)_72%,transparent)_48%,color-mix(in_srgb,var(--primary-soft)_72%,transparent)_100%)]">
      <span className="pointer-events-none absolute -bottom-24 -left-10 h-44 w-44 rounded-full bg-primary/10 blur-sm" />
      <span className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10" />
      <div className="relative mx-auto flex w-full flex-col gap-7 px-5 py-8 sm:px-[6vw] lg:flex-row lg:items-center lg:gap-6 lg:py-7">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="PharmaWell home"
        >
          <img
            src="/pharmawell-logo.png"
            alt=""
            className="h-11 w-11 object-contain"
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
        <p className="shrink-0 text-sm font-bold leading-snug text-foreground">
          Your health,
          <br />
          our priority.
        </p>
        <div className="hidden h-12 w-px bg-primary/30 lg:block" />

        <nav
          className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-foreground 2xl:flex-nowrap"
          aria-label="Footer navigation"
        >
          <a href="#about" className="transition-colors hover:text-primary">
            About Us
          </a>
          <a href="#contact" className="transition-colors hover:text-primary">
            Contact
          </a>
          <a href="#faqs" className="transition-colors hover:text-primary">
            FAQs
          </a>
          <a href="#privacy" className="transition-colors hover:text-primary">
            Privacy Policy
          </a>
          <a href="#terms" className="transition-colors hover:text-primary">
            Terms of Service
          </a>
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
        <div className="w-full shrink-0 sm:max-w-97.5">
          <label
            htmlFor="newsletter"
            className="mb-2 block text-sm font-bold text-foreground"
          >
            Subscribe to our newsletter
          </label>
          <div className="flex gap-2">
            <input
              id="newsletter"
              type="email"
              required
              placeholder="Enter your email address"
              className="min-w-0 flex-1 rounded-xl border border-primary/20 bg-card px-4 py-3 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-3 focus:ring-focus-halo"
            />
            <button
              type="button"
              className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
