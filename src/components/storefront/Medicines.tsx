import { Check, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../../hooks/useCart";
import { homepageMedicines } from "../../data/storefront";

const medicines = homepageMedicines.map((medicine) => ({
  name: medicine.name,
  id: medicine.id,
  price: `EGP ${medicine.price.toFixed(2)}`,
  label: medicine.brand,
  shade: medicine.shade,
  details: medicine.details,
}));

export default function Medicines() {
  const { addItem, items, updateQuantity } = useCart();

  return (
    <section className="mx-auto max-w-[1600px] px-5 pb-11 pt-4 sm:px-8 xl:px-10">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Explore Medicines
        </h2>
        <Link
          to="/products"
          className="text-sm font-semibold text-primary hover:text-primary-hover"
        >
          View Full Catalog →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {medicines.map((medicine) => {
          const price = Number(medicine.price.replace("EGP ", ""));
          const quantity =
            items.find((item) => item.id === medicine.name)?.quantity ?? 0;

          return (
            <article
              key={medicine.name}
              className="glass-card overflow-hidden rounded-2xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative grid h-36 place-items-center rounded-xl bg-muted/55">
                <button
                  type="button"
                  aria-label={`Save ${medicine.name}`}
                  className="absolute right-2 top-2 rounded-full p-2 text-foreground hover:bg-card"
                >
                  <Heart className="h-5 w-5" />
                </button>
                <div
                  className={`relative grid h-19 w-40 place-items-center rounded-md bg-linear-to-br ${medicine.shade} px-3 text-center text-lg font-bold tracking-tight text-white shadow-lg before:absolute before:inset-x-0 before:top-2 before:h-px before:bg-white/60`}
                >
                  <span className="relative">{medicine.label}</span>
                </div>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <Link
                    to={`/products/${medicine.id}`}
                    className="font-semibold text-foreground hover:text-primary"
                  >
                    {medicine.name}
                  </Link>
                  <p className="mt-1 text-lg font-bold text-foreground">
                    {medicine.price}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-1 text-xs font-semibold text-success-soft-foreground">
                  <Check className="h-3.5 w-3.5" /> In Stock
                </span>
              </div>
              {quantity ? (
                <div className="mt-4 flex items-center justify-between rounded-xl border border-primary/25 bg-primary-soft px-1 py-1 text-primary">
                  <button
                    type="button"
                    aria-label={`Decrease ${medicine.name} quantity`}
                    onClick={() => updateQuantity(medicine.name, quantity - 1)}
                    className="grid h-9 w-10 place-items-center rounded-lg hover:bg-card"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-semibold">
                    Added · {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${medicine.name} quantity`}
                    onClick={() =>
                      addItem({
                        id: medicine.name,
                        name: medicine.name,
                        details: `${medicine.label} medicine`,
                        price,
                        shade: medicine.shade,
                      })
                    }
                    className="grid h-9 w-10 place-items-center rounded-lg hover:bg-card"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      id: medicine.name,
                      name: medicine.name,
                      details: `${medicine.label} medicine`,
                      price,
                      shade: medicine.shade,
                    })
                  }
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
