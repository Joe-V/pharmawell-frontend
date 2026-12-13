import {
  Baby,
  Bandage,
  ChevronRight,
  FolderKanban,
  HeartPulse,
  Pill,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  Sun,
  Syringe,
  Thermometer,
} from 'lucide-react'
import { Link } from 'react-router'
import { PrescriptionBadge } from '../../../components/shared'
import { useCategoryOptions } from '../hooks/useProducts.ts'

const CATEGORY_ICONS: Record<string, typeof Pill> = {
  'Pain Relief': Pill,
  Antibiotics: ShieldPlus,
  'Vitamins & Supplements': Sparkles,
  'Skin Care': Bandage,
  'Baby Care': Baby,
  'Heart Health': HeartPulse,
  'First Aid': Bandage,
  'Cold & Flu': Thermometer,
  'Digestive Care': Stethoscope,
  'Allergy Relief': Sun,
  'Diabetes Care': Syringe,
}

export function Categories() {
  const { data: categories = [], isLoading } = useCategoryOptions()

  return (
    <section className="mx-auto max-w-[1600px] px-5 py-12 sm:px-8 sm:py-16 xl:px-10">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Curated care
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Browse Categories
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Explore certified medicines organized by medical specialty.
          </p>
        </div>
        <Link
          to="/categories"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-primary-hover"
        >
          View All Categories →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-3xl bg-muted/40" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="glass-card rounded-3xl p-8 text-center text-sm text-muted-foreground">
          No categories found.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => {
            const Icon = CATEGORY_ICONS[cat.name] || FolderKanban
            return (
              <Link
                key={cat.categoryId}
                to={`/products?categoryId=${cat.categoryId}`}
                className="glass-card group relative flex min-h-40 flex-col items-center justify-center rounded-3xl p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-bold leading-tight text-foreground">
                  {cat.name}
                </span>
                <div className="mt-2">
                  <PrescriptionBadge requiresPrescription={cat.requiresPrescription} />
                </div>
                <ChevronRight className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
