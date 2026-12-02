import {
  ArrowRight,
  Grid2X2,
  Headphones,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Link } from "react-router";
import Categories from "../../components/storefront/Categories";
import Medicines from "../../components/storefront/Medicines";

const benefits = [
  { title: "Fast Delivery", description: "Across your area", icon: Truck },
  {
    title: "Genuine Products",
    description: "100% authentic",
    icon: ShieldCheck,
  },
  {
    title: "Support 24/7",
    description: "We're here to help",
    icon: Headphones,
  },
];

function PharmacyArtwork() {
  return (
    <div
      className="relative mx-auto h-67.5 w-full max-w-120 sm:h-82.5"
      aria-hidden="true"
    >
      <div className="absolute bottom-1 left-1/2 h-10 w-[92%] -translate-x-1/2 rounded-full bg-primary/20 blur-xl" />
      <div className="absolute bottom-4 left-[4%] h-20 w-24 rotate-[-18deg] rounded-full bg-primary shadow-lg before:absolute before:inset-y-0 before:left-0 before:w-1/2 before:rounded-l-full before:bg-white" />
      <div className="absolute bottom-2 left-[29%] h-44 w-28 rounded-t-[1.8rem] rounded-b-xl border-4 border-white/60 bg-primary/80 shadow-xl">
        <div className="absolute -top-7 -left-1.75 h-9 w-[calc(100%+14px)] rounded-lg bg-primary shadow-md" />
        <div className="absolute left-1/2 top-12 grid h-16 w-16 -translate-x-1/2 place-items-center rounded-full bg-white/95 text-primary shadow-inner">
          <span className="text-5xl font-light leading-none">+</span>
        </div>
      </div>
      <div className="absolute bottom-6 right-[5%] h-36 w-28 rounded-t-[1.4rem] bg-linear-to-br from-primary to-primary-active shadow-xl">
        <div className="absolute left-1/2 top-8 grid h-15 w-15 -translate-x-1/2 place-items-center text-6xl font-light text-white">
          +
        </div>
        <div className="absolute -top-13 left-4 h-14 w-5 rounded-full border-4 border-primary" />
        <div className="absolute -top-13 right-4 h-14 w-5 rounded-full border-4 border-primary" />
      </div>
      <div className="absolute bottom-4 right-[29%] h-26 w-20 rounded-xl border-4 border-white/50 bg-white/70 shadow-lg">
        <div className="absolute -top-5 -left-1.25 h-7 w-[calc(100%+10px)] rounded-md bg-primary/75" />
        <span className="absolute left-3 top-8 h-7 w-7 rounded-full bg-primary/70" />
        <span className="absolute right-3 top-13 h-7 w-7 rounded-full bg-primary/50" />
      </div>
      <span className="absolute left-[12%] top-[26%] h-16 w-6 -rotate-35 rounded-full bg-success/75" />
      <span className="absolute left-[18%] top-[16%] h-14 w-5 rotate-12 rounded-full bg-success/60" />
    </div>
  );
}

export default function Hero() {
  return (
    <main>
      <section className="mx-auto flex min-h-[calc(100vh-78px)] max-w-[1600px] px-5 py-7 sm:px-8 lg:py-9 xl:px-10">
        <div className="relative flex w-full overflow-hidden rounded-4xl bg-[linear-gradient(120deg,var(--primary-soft)_0%,var(--navbar)_48%,#d9c9ff_100%)] px-7 py-9 sm:px-10 lg:px-16 lg:py-10">
          <div className="pointer-events-none absolute -left-24 -top-32 h-72 w-72 rounded-full bg-white/35" />
          <div className="pointer-events-none absolute -right-24 -bottom-44 h-96 w-96 rounded-full border-34 border-primary/10" />
          <div className="relative grid w-full items-center gap-6 lg:grid-cols-[1.02fr_1fr_210px]">
            <div className="max-w-132.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1.5 text-xs font-bold text-primary">
                <ShieldCheck className="h-4 w-4" /> Trusted · Safe · Convenient
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl xl:text-6xl">
                Your Trusted{" "}
                <span className="text-primary">Online Pharmacy</span>
              </h1>
              <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
                Genuine medicines, everyday care, and wellness essentials
                delivered to your doorstep.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-primary-hover"
                >
                  Explore Medicines <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-card px-5 py-3 text-sm font-bold text-foreground shadow-sm transition-colors hover:bg-primary-soft"
                >
                  <Grid2X2 className="h-4 w-4 text-primary" /> View Categories
                </Link>
              </div>
            </div>
            <PharmacyArtwork />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {benefits.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-2xl border border-white/65 bg-card/80 p-3 shadow-sm backdrop-blur"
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
      <Categories />
      <Medicines />
    </main>
  );
}
