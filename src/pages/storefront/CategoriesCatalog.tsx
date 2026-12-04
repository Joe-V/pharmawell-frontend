import { useState } from "react";
import {
  Baby,
  Bandage,
  ChevronRight,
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
import { Sheet } from "../../components/shared";
import { useCart } from "../../hooks/useCart";
import {
  storefrontCategories,
  storefrontMedicines,
} from "../../data/storefront";

type Category = {
  name: string;
  description: string;
  products: number;
  icon: typeof Pill;
  color: string;
};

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
  "First Aid": {
    icon: Bandage,
    color: "bg-category-first-aid text-category-first-aid-foreground",
  },
  "Cold & Flu": {
    icon: Thermometer,
    color: "bg-info-soft text-info-soft-foreground",
  },
  "Digestive Care": {
    icon: Stethoscope,
    color: "bg-secondary-soft text-secondary-soft-foreground",
  },
  "Allergy Relief": {
    icon: Sun,
    color: "bg-warning-soft text-warning-soft-foreground",
  },
  "Diabetes Care": {
    icon: Syringe,
    color: "bg-destructive-soft text-destructive-soft-foreground",
  },
  Wellness: {
    icon: Sparkles,
    color: "bg-primary-soft text-primary-soft-foreground",
  },
};

const categories: Category[] = storefrontCategories.map((category) => ({
  ...category,
  products: category.productCount,
  ...categoryVisuals[category.name],
}));
const categoryMedicines = storefrontMedicines.map((medicine) => ({
  name: medicine.name,
  category: medicine.category,
  price: `EGP ${medicine.price.toFixed(2)}`,
  detail: medicine.details,
  shade: medicine.shade,
}));

export default function CategoriesCatalog() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const { addItem, itemCount, items, updateQuantity } = useCart();
  const selectedMedicines = categoryMedicines.filter(
    (medicine) => medicine.category === selectedCategory?.name,
  );
  const getQuantity = (medicineName: string) =>
    items.find((item) => item.id === medicineName)?.quantity ?? 0;
  const addToCart = (medicine: (typeof categoryMedicines)[number]) =>
    addItem({
      id: medicine.name,
      name: medicine.name,
      details: medicine.detail,
      price: Number(medicine.price.replace("EGP ", "")),
      shade: medicine.shade,
    });

  return (
    <main className="pb-12">
      <section className="border-b border-border bg-[linear-gradient(120deg,var(--primary-soft)_0%,var(--navbar)_52%,var(--secondary-soft)_100%)]">
        <div className="mx-auto max-w-[1600px] px-5 py-9 sm:px-8 xl:px-10">
          <p className="text-sm font-medium text-primary">
            Home <span className="mx-2 text-muted-foreground">›</span>{" "}
            Categories
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-0.035em] text-foreground">
            All Categories
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Find healthcare products for every need, from everyday wellness to
            targeted care.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.name}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className="glass-card group flex min-h-52 flex-col items-start rounded-2xl p-6 text-left transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <span
                  className={`grid h-13 w-13 place-items-center rounded-2xl ${category.color}`}
                >
                  <Icon className="h-7 w-7" />
                </span>
                <h2 className="mt-5 text-lg font-bold text-foreground">
                  {category.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
                <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-primary">
                  {category.products} products{" "}
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <Sheet
        open={Boolean(selectedCategory)}
        onClose={() => setSelectedCategory(null)}
        title={selectedCategory?.name ?? ""}
        subtitle={
          selectedCategory
            ? `${selectedMedicines.length} sample medicines`
            : undefined
        }
        icon={
          selectedCategory
            ? (() => {
                const Icon = selectedCategory.icon;
                return <Icon className="h-5 w-5" />;
              })()
            : undefined
        }
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {selectedCategory?.description}
          </p>
          {itemCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-semibold text-success-soft-foreground">
              <ShoppingCart className="h-4 w-4" />
              {itemCount} item{itemCount === 1 ? "" : "s"} added to cart
            </div>
          )}
          <div className="space-y-3">
            {selectedMedicines.map((medicine) => {
              const quantity = getQuantity(medicine.name);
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
                        {medicine.detail}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-foreground">
                      {medicine.price}
                    </span>
                  </div>
                  {quantity ? (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-primary/25 bg-primary-soft px-1 py-1 text-primary">
                      <button
                        type="button"
                        aria-label={`Decrease ${medicine.name} quantity`}
                        onClick={() =>
                          updateQuantity(medicine.name, quantity - 1)
                        }
                        className="grid h-8 w-9 place-items-center rounded-md hover:bg-card"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-semibold">
                        Added · {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${medicine.name} quantity`}
                        onClick={() => addToCart(medicine)}
                        className="grid h-8 w-9 place-items-center rounded-md hover:bg-card"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(medicine)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to Cart
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="w-full rounded-xl border border-primary/40 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
          >
            Close
          </button>
        </div>
      </Sheet>
    </main>
  );
}
