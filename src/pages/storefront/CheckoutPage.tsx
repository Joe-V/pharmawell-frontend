import {
  ArrowLeft,
  CircleDollarSign,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShoppingCart,
  Trash2,
  Truck,
  UserRound,
} from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../../hooks/useCart";

const deliveryFee = 25;

export default function CheckoutPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart();
  const total = subtotal + (items.length ? deliveryFee : 0);

  if (!items.length)
    return (
      <main className="mx-auto grid min-h-100 max-w-[1600px] place-items-center px-5 py-12 text-center">
        <div>
          <ShoppingCart className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">
            Your cart is empty
          </h1>
          <p className="mt-2 text-muted-foreground">
            Add medicines before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Explore Medicines
          </Link>
        </div>
      </main>
    );

  return (
    <main className="pb-12">
      <section className="border-b border-border bg-[linear-gradient(120deg,var(--primary-soft)_0%,var(--navbar)_48%,#d9c9ff_100%)]">
        <div className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8 xl:px-10">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to cart
          </Link>
          <h1 className="mt-4 text-4xl font-bold tracking-[-0.035em] text-foreground">
            Checkout
          </h1>
          <p className="mt-2 text-muted-foreground">
            Complete your order in a few simple steps.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
        <div className="mb-7 flex items-center">
          {["Cart", "Delivery", "Payment", "Confirmation"].map(
            (title, index) => (
              <div
                key={title}
                className="flex min-w-0 flex-1 items-center gap-2 last:flex-none"
              >
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${index === 1 ? "bg-primary text-primary-foreground" : index === 0 ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  {index === 0 ? "✓" : index + 1}
                </span>
                <span
                  className={`hidden whitespace-nowrap text-sm font-semibold sm:inline ${index === 1 ? "text-primary" : index === 0 ? "text-success" : "text-muted-foreground"}`}
                >
                  {title}
                </span>
                {index < 3 && (
                  <span
                    aria-hidden="true"
                    className={`h-0.5 min-w-3 flex-1 rounded-full ${index === 0 ? "bg-primary" : "bg-border"}`}
                  />
                )}
              </div>
            ),
          )}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="flex items-center gap-3 text-xl font-bold">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                  <MapPin className="h-5 w-5" />
                </span>
                Delivery Address
              </h2>
              <div className="mt-5 space-y-4">
                <Field label="Full name" placeholder="Enter your full name" />
                <Field
                  label="Address line 1"
                  placeholder="Street address, building number"
                />
                <Field
                  label="Address line 2 (optional)"
                  placeholder="Apartment, suite, building, etc."
                />
                <div className="grid grid-cols-2 gap-4">
                  <Field label="City" placeholder="Enter your city" />
                  <Field label="Postal code" placeholder="Postal code" />
                </div>
              </div>
            </section>
            <div className="space-y-6">
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h2 className="flex items-center gap-3 text-xl font-bold">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                    <UserRound className="h-5 w-5" />
                  </span>
                  Contact Details
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  We’ll use this information to update you about your order.
                </p>
                <div className="mt-4 space-y-4">
                  <Field
                    label="Email"
                    placeholder="Enter your email address"
                    type="email"
                  />
                  <Field
                    label="Phone number"
                    placeholder="Enter your phone number"
                    type="tel"
                  />
                </div>
              </section>
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h2 className="flex items-center gap-3 text-xl font-bold">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                    <Truck className="h-5 w-5" />
                  </span>
                  Delivery Method
                </h2>
                <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-primary bg-primary-soft/40 p-4">
                  <span className="h-3 w-3 rounded-full bg-primary ring-4 ring-primary/15" />
                  <Truck className="h-5 w-5 text-primary" />
                  <span className="flex-1">
                    <strong className="block text-sm">Standard Delivery</strong>
                    <span className="text-xs text-muted-foreground">
                      Arrives in 2–3 business days
                    </span>
                  </span>
                  <strong className="text-sm">EGP 25.00</strong>
                </div>
              </section>
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <h2 className="flex items-center gap-3 text-xl font-bold">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                    <CircleDollarSign className="h-5 w-5" />
                  </span>
                  Payment Method
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cash payment is available for now.
                </p>
                <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-primary bg-primary-soft/40 p-4">
                  <span className="h-3 w-3 rounded-full bg-primary ring-4 ring-primary/15" />
                  <CircleDollarSign className="h-5 w-5 text-primary" />
                  <span>
                    <strong className="block text-sm">Cash on Delivery</strong>
                    <span className="text-xs text-muted-foreground">
                      Pay when you receive your order.
                    </span>
                  </span>
                </div>
              </section>
            </div>
          </div>
          <aside className="h-fit rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-3 border-b border-border p-5">
              <ShoppingCart className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-bold">Order Summary ({itemCount})</h2>
            </div>
            <div className="divide-y divide-border px-5">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-4">
                  <div
                    className={`grid h-12 w-16 shrink-0 place-items-center rounded-lg bg-linear-to-br ${item.shade} px-1 text-center text-[9px] font-bold text-white`}
                  >
                    {item.name}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">
                      {item.name}
                    </h3>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.details}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="text-primary"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="text-primary"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <strong className="block text-sm">
                      EGP {(item.price * item.quantity).toFixed(2)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="mt-2 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3 p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <strong>EGP {subtotal.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <strong>EGP {deliveryFee.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between rounded-xl bg-primary-soft px-3 py-3 text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">EGP {total.toFixed(2)}</span>
              </div>
              <button
                type="button"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <PackageCheck className="h-5 w-5" />
                Place Order
              </button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  placeholder,
  type = "text",
}: {
  label: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block text-sm font-medium text-foreground">
      {label}
      <input
        type={type}
        placeholder={placeholder}
        className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none focus:ring-3 focus:ring-focus-halo"
      />
    </label>
  );
}
