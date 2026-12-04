import { useState } from "react";
import {
  Baby,
  Bandage,
  Check,
  HeartPulse,
  Minus,
  Pill,
  Plus,
  ShieldPlus,
  ShoppingCart,
  Sparkles,
  Stethoscope,
  Sun,
  Syringe,
  Thermometer,
} from "lucide-react";
import { Link } from "react-router";
import { Sheet } from "../../components/shared";
import {
  homepageCategories,
  medicinesForCategory,
} from "../../data/storefront";
import { useCart } from "../../hooks/useCart";

const categoryVisuals: Record<string, { icon: typeof Pill; color: string }> = {
  "Pain Relief": {
    icon: Pill,
    color: "bg-category-pain text-category-pain-foreground",
  },
  Antibiotics: {
    icon: ShieldPlus,
    color: "bg-category-antibiotics text-category-antibiotics-foreground",
  },
  "Vitamins & Supplements": {
    icon: Sparkles,
    color: "bg-category-vitamins text-category-vitamins-foreground",
  },
  "Skin Care": {
    icon: Bandage,
    color: "bg-category-skin text-category-skin-foreground",
  },
  "Baby Care": {
    icon: Baby,
    color: "bg-category-baby text-category-baby-foreground",
  },
  "Heart Health": {
    icon: HeartPulse,
    color: "bg-category-heart text-category-heart-foreground",
  },
  "First Aid": { icon: Bandage, color: "bg-category-first-aid text-category-first-aid-foreground" },
  "Cold & Flu": { icon: Thermometer, color: "bg-info-soft text-info-soft-foreground" },
  "Digestive Care": { icon: Stethoscope, color: "bg-secondary-soft text-secondary-soft-foreground" },
  "Allergy Relief": { icon: Sun, color: "bg-warning-soft text-warning-soft-foreground" },
  "Diabetes Care": { icon: Syringe, color: "bg-destructive-soft text-destructive-soft-foreground" },
  Wellness: { icon: Sparkles, color: "bg-primary-soft text-primary-soft-foreground" },
};

const categories = homepageCategories
  .map((category) => ({ ...category, ...categoryVisuals[category.name] }));
export default function Categories() {
  const [selectedCategory, setSelectedCategory] = useState<
    (typeof categories)[number] | null
  >(null);
  const { addItem, items, updateQuantity } = useCart();
  const selectedMedicines = selectedCategory
    ? medicinesForCategory(selectedCategory.name)
    : [];

  return (
    <section className="mx-auto max-w-[1600px] px-5 py-9 sm:px-8 xl:px-10">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Browse Categories
        </h2>
        <Link
          to="/categories"
          className="text-sm font-semibold text-primary hover:text-primary-hover"
        >
          View All Categories →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              type="button"
              key={category.name}
              onClick={() => setSelectedCategory(category)}
            className={`group flex min-h-35 flex-col items-center justify-center rounded-2xl p-4 text-center transition-transform hover:-translate-y-1 ${category.color}`}
            >
              <Icon
                className="mb-3 h-10 w-10 transition-transform group-hover:scale-110"
                strokeWidth={2.25}
              />
              <span className="max-w-28 text-sm font-bold leading-tight">
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
      <Sheet
        open={Boolean(selectedCategory)}
        onClose={() => setSelectedCategory(null)}
        title={selectedCategory?.name ?? ""}
        subtitle="Category details"
        icon={
          selectedCategory
            ? (() => {
                const Icon = selectedCategory.icon;
                return <Icon className="h-5 w-5" />;
              })()
            : undefined
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {selectedCategory?.description}
          </p>
          {selectedMedicines.length ? (
            selectedMedicines.map((medicine) => {
              const quantity =
                items.find((item) => item.id === medicine.name)?.quantity ?? 0;
              const add = () =>
                addItem({
                  id: medicine.name,
                  name: medicine.name,
                  details: medicine.details,
                  price: medicine.price,
                  shade: medicine.shade,
                });
              return (
                <article
                  key={medicine.name}
                  className="rounded-xl border border-border bg-card p-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`grid h-12 w-16 shrink-0 place-items-center rounded-lg bg-linear-to-br ${medicine.shade} px-1 text-center text-[10px] font-bold text-white`}
                    >
                      {medicine.name}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {medicine.name}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {medicine.details}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-foreground">
                      EGP {medicine.price.toFixed(2)}
                    </span>
                  </div>
                  {quantity ? (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-primary/25 bg-primary-soft px-1 py-1 text-primary">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(medicine.name, quantity - 1)
                        }
                        aria-label={`Decrease ${medicine.name} quantity`}
                        className="grid h-8 w-9 place-items-center rounded-md hover:bg-card"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="flex items-center gap-1 text-sm font-semibold">
                        <Check className="h-4 w-4" />
                        Added · {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={add}
                        aria-label={`Increase ${medicine.name} quantity`}
                        className="grid h-8 w-9 place-items-center rounded-md hover:bg-card"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={add}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to Cart
                    </button>
                  )}
                </article>
              );
            })
          ) : (
            <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
              No sample medicines are available in this category yet.
            </p>
          )}
        </div>
      </Sheet>
    </section>
  );
}
