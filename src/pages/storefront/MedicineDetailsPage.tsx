import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Headphones,
  Heart,
  Minus,
  PackageCheck,
  Pill,
  Plus,
  RotateCcw,
  ShoppingCart,
  Thermometer,
  Truck,
  Zap,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { medicineById, medicinesForCategory } from "../../data/storefront";
import { useCart } from "../../hooks/useCart";

export default function MedicineDetailsPage() {
  const { productId } = useParams();
  const medicine = medicineById(productId);
  const { addItem, items, updateQuantity } = useCart();
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [quantityMenuOpen, setQuantityMenuOpen] = useState(false);

  if (!medicine)
    return (
      <main className="mx-auto grid min-h-100 max-w-[1600px] place-items-center px-5 py-12 text-center">
        <div>
          <Pill className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Medicine not found
          </h1>
          <Link
            to="/products"
            className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Browse medicines
          </Link>
        </div>
      </main>
    );

  const cartQuantity =
    items.find((item) => item.id === medicine.name)?.quantity ?? 0;
  const related = medicinesForCategory(medicine.category)
    .filter((item) => item.id !== medicine.id)
    .slice(0, 4);
  const add = (quantity = 1) => {
    for (let index = 0; index < quantity; index += 1) {
      addItem({
        id: medicine.name,
        name: medicine.name,
        details: medicine.details,
        price: medicine.price,
        shade: medicine.shade,
      });
    }
  };
  const stockLabel =
    medicine.quantity > medicine.threshold
      ? "In Stock"
      : medicine.quantity
        ? "Low Stock"
        : "Out of Stock";
  const productPhotos = [
    { label: "Package front", content: medicine.name, className: "" },
    {
      label: "Medicine form",
      content: medicine.form,
      className: "scale-90 opacity-80",
    },
    {
      label: "Brand details",
      content: medicine.brand,
      className: "scale-85 opacity-70",
    },
  ];

  return (
    <main className="pb-12">
      <div className="mx-auto max-w-[1600px] px-5 py-6 sm:px-8 xl:px-10">
        <nav className="flex flex-wrap items-center gap-2 text-sm font-medium text-primary">
          <Link to="/">Home</Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <Link to="/products">Medicines</Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <Link to="/categories" className="capitalize">
            {medicine.category}
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">{medicine.name}</span>
        </nav>
        <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_330px]">
          <section>
            <div className="relative grid min-h-100 place-items-center overflow-hidden rounded-3xl bg-[linear-gradient(135deg,var(--primary-soft),var(--navbar))]">
              <button
                type="button"
                aria-label={`Save ${medicine.name}`}
                className="absolute right-5 top-5 rounded-full bg-card p-3 text-foreground shadow-sm hover:bg-primary-soft"
              >
                <Heart className="h-6 w-6" />
              </button>
              <div
                className={`grid h-52 w-82 place-items-center rounded-xl bg-linear-to-br ${medicine.shade} px-7 text-center text-4xl font-bold tracking-tight text-white shadow-2xl transition-all ${productPhotos[selectedPhoto].className}`}
              >
                <span>{productPhotos[selectedPhoto].content}</span>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              {productPhotos.map((photo, index) => (
                <button
                  type="button"
                  key={photo.label}
                  aria-label={`View ${photo.label}`}
                  aria-pressed={selectedPhoto === index}
                  onClick={() => setSelectedPhoto(index)}
                  className={`grid h-16 w-20 place-items-center rounded-xl transition-colors ${selectedPhoto === index ? "border-2 border-primary bg-primary-soft" : "bg-muted hover:bg-primary-soft"}`}
                >
                  <Pill className="h-6 w-6 text-primary" />
                </button>
              ))}
            </div>
          </section>
          <section>
            <span className="inline-flex rounded-full bg-primary-soft px-4 py-1.5 text-sm font-semibold text-primary">
              {medicine.category}
            </span>
            <h1 className="mt-3 text-4xl font-bold tracking-[-0.04em] text-foreground">
              {medicine.name}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              {medicine.details}
            </p>
            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="text-3xl font-bold text-foreground">
                EGP {medicine.price.toFixed(2)}
              </p>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold ${medicine.quantity > medicine.threshold ? "bg-success-soft text-success-soft-foreground" : "bg-warning-soft text-warning-soft-foreground"}`}
              >
                <Check className="h-4 w-4" />
                {stockLabel} ({medicine.quantity})
              </span>
            </div>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              {medicine.description ??
                `${medicine.name} is a carefully selected medicine in our ${medicine.category.toLowerCase()} range. Please follow the instructions on the pack and consult a healthcare professional when needed.`}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Dosage Form
                </p>
                <span className="mt-2 inline-flex rounded-xl border border-primary/40 px-4 py-2 font-semibold text-primary">
                  {medicine.form}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Brand
                </p>
                <span className="mt-2 inline-flex rounded-xl border border-border px-4 py-2 font-semibold text-foreground">
                  {medicine.brand}
                </span>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              {cartQuantity ? (
                <div className="flex flex-1 items-center justify-between rounded-xl border border-primary/25 bg-primary-soft p-1 text-primary">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(medicine.name, cartQuantity - 1)
                    }
                    className="grid h-11 w-12 place-items-center rounded-lg hover:bg-card"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-semibold">{cartQuantity}</span>
                  <button
                    type="button"
                    onClick={() => add()}
                    className="grid h-11 w-12 place-items-center rounded-lg hover:bg-card"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ) : medicine.quantity ? (
                <>
                  <div className="relative">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={quantityMenuOpen}
                      onClick={() => setQuantityMenuOpen((open) => !open)}
                      className="flex h-13 items-center rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo"
                    >
                      <span className="mr-2 text-muted-foreground">Qty</span>
                      <span className="min-w-5 text-center font-semibold">
                        {selectedQuantity}
                      </span>
                      <ChevronDown
                        className={`ml-2 h-4 w-4 text-primary transition-transform ${quantityMenuOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {quantityMenuOpen && (
                      <div
                        role="listbox"
                        aria-label="Quantity"
                        className="modern-scrollbar glass-surface absolute left-0 top-[calc(100%+0.5rem)] z-20 flex max-h-64 w-full flex-col gap-1 overflow-y-auto rounded-xl p-2"
                      >
                        {Array.from(
                          { length: Math.min(10, medicine.quantity) },
                          (_, index) => index + 1,
                        ).map((quantity) => (
                          <button
                            key={quantity}
                            type="button"
                            role="option"
                            aria-selected={quantity === selectedQuantity}
                            onClick={() => {
                              setSelectedQuantity(quantity);
                              setQuantityMenuOpen(false);
                            }}
                            className={`flex h-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold transition-colors ${quantity === selectedQuantity ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-primary-soft hover:text-primary"}`}
                          >
                            {quantity}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => add(selectedQuantity)}
                    className="inline-flex min-w-52 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    Add to Cart
                  </button>
                </>
              ) : (
                <div className="inline-flex min-w-52 flex-1 items-center justify-center rounded-xl bg-disabled px-6 py-3.5 font-semibold text-disabled-foreground">
                  Out of Stock
                </div>
              )}
              <Link
                to="/cart"
                className="inline-flex items-center justify-center rounded-xl border border-primary/35 px-6 py-3.5 font-semibold text-primary hover:bg-primary-soft"
              >
                Buy Now
              </Link>
            </div>
          </section>
          <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm space-y-5">
            {[
              [
                Truck,
                "Delivery Information",
                "Delivered within 1–3 business days",
              ],
              [
                PackageCheck,
                "Authentic Medicines",
                "100% genuine and quality assured",
              ],
              [RotateCcw, "Easy Returns", "7-day return policy"],
              [Headphones, "Need Help?", "Contact our support team"],
            ].map(([Icon, title, text]) => {
              const ItemIcon = Icon as typeof Truck;
              return (
                <div
                  key={title as string}
                  className="flex gap-3 border-b border-border pb-5 last:border-0 last:pb-0"
                >
                  <ItemIcon className="h-6 w-6 shrink-0 text-primary" />
                  <span>
                    <strong className="block text-sm text-foreground">
                      {title as string}
                    </strong>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {text as string}
                    </span>
                  </span>
                </div>
              );
            })}
          </aside>
        </div>
        <section className="mt-10 rounded-2xl border border-border bg-card p-6">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div>
              <h2 className="text-xl font-bold text-foreground">
                About this Medicine
              </h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                This product is part of our {medicine.category.toLowerCase()}{" "}
                collection. Always read the patient leaflet and use as directed.
              </p>
            </div>
            <div className="grid grid-cols-3 divide-x divide-border text-center">
              <span className="px-3 text-sm font-medium">
                <Pill className="mx-auto mb-2 h-6 w-6 text-primary" />
                Quality checked
              </span>
              <span className="px-3 text-sm font-medium">
                <Thermometer className="mx-auto mb-2 h-6 w-6 text-primary" />
                Store safely
              </span>
              <span className="px-3 text-sm font-medium">
                <Zap className="mx-auto mb-2 h-6 w-6 text-primary" />
                Reliable relief
              </span>
            </div>
          </div>
        </section>
        {related.length ? (
          <section className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">
                Related Medicines
              </h2>
              <Link
                to="/products"
                className="text-sm font-semibold text-primary"
              >
                View All →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.id}`}
                  className="rounded-2xl border border-border bg-card p-4 shadow-sm hover:shadow-md"
                >
                  <div
                    className={`grid h-28 place-items-center rounded-xl bg-linear-to-br ${item.shade} px-3 text-center text-lg font-bold text-white`}
                  >
                    {item.name}
                  </div>
                  <h3 className="mt-3 font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-lg font-bold text-foreground">
                    EGP {item.price.toFixed(2)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
