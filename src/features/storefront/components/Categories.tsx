import {
  Baby,
  Bandage,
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
    <section className="mx-auto max-w-[1600px] px-5 py-9 sm:px-8 xl:px-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Browse Categories
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore certified medicines organized by medical specialty.
          </p>
        </div>
        <Link
          to="/categories"
          className="text-sm font-semibold text-primary hover:underline"
        >
          View All Categories →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted/40" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          No categories found.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.slice(0, 8).map((cat) => {
            const Icon = CATEGORY_ICONS[cat.name] || FolderKanban
            return (
              <Link
                key={cat.categoryId}
                to={`/products?categoryId=${cat.categoryId}`}
                className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-border bg-card p-4 text-center transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
              >
                <span className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary transition-transform group-hover:scale-110">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-bold leading-tight text-foreground">
                  {cat.name}
                </span>
                <div className="mt-2">
                  <PrescriptionBadge requiresPrescription={cat.requiresPrescription} />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
