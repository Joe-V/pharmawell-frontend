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

export function CategoriesCatalog() {
  const { data: categories = [], isLoading } = useCategoryOptions()

  return (
    <main className="pb-16">
      <section className="border-b border-border bg-linear-to-r from-primary-soft/80 via-navbar to-secondary-soft/50">
        <div className="mx-auto max-w-[1600px] px-5 py-9 sm:px-8 xl:px-10">
          <p className="text-sm font-medium text-primary">
            <Link to="/" className="hover:underline">Home</Link>
            <span className="mx-2 text-muted-foreground">›</span> Categories
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            All Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Find healthcare products for every need, from everyday wellness to targeted prescription care.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-52 animate-pulse rounded-2xl bg-muted/40" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No categories found in the database.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => {
              const Icon = CATEGORY_ICONS[category.name] || FolderKanban
              return (
                <Link
                  key={category.categoryId}
                  to={`/products?categoryId=${category.categoryId}`}
                  className="group flex min-h-52 flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary transition-transform group-hover:scale-105">
                        <Icon className="h-6 w-6" />
                      </span>
                      <PrescriptionBadge requiresPrescription={category.requiresPrescription} />
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {category.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {category.description || 'Verified pharmacy category.'}
                    </p>
                  </div>

                  <span className="mt-4 flex items-center gap-1 text-xs font-bold text-primary group-hover:underline">
                    Browse medicines
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
