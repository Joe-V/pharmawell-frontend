import {
  Headphones,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../../hooks/useCart";

const deliveryFee = 25;

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();
  const total = subtotal + (items.length ? deliveryFee : 0);
  return (
    <main className="pb-12">
      <section className="border-b border-border bg-[linear-gradient(120deg,var(--primary-soft)_0%,var(--navbar)_48%,#d9c9ff_100%)]">
        <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 xl:px-10">
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <ShoppingCart className="h-4 w-4" />
            Home <span className="text-muted-foreground">›</span> Shopping Cart
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-[-0.035em] text-foreground">
            Shopping Cart
          </h1>
          <p className="mt-2 text-muted-foreground">
            Review your selected medicines and proceed to checkout.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1600px] gap-7 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:px-10">
        {items.length ? (
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
              <h2 className="text-2xl font-bold text-foreground">
                Your Cart{" "}
                <span className="text-primary">({itemCount} items)</span>
              </h2>
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center gap-2 rounded-xl border border-primary/30 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-soft"
              >
                <Trash2 className="h-4 w-4" />
                Clear Cart
              </button>
            </div>
            <div className="divide-y divide-border">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
                >
                  <div className="grid h-24 w-30 shrink-0 place-items-center rounded-xl bg-muted/55">
                    <div
                      className={`grid h-14 w-22 place-items-center rounded-md bg-linear-to-br ${item.shade} px-2 text-center text-xs font-bold text-white shadow-lg`}
                    >
                      {item.name}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-foreground">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.details}
                    </p>
                    <p className="mt-2 text-lg font-bold text-foreground">
                      EGP {item.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex items-center rounded-xl border border-border bg-background">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="grid h-8 w-8 m-0.75 place-items-center text-primary hover:bg-primary-soft rounded-lg"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="grid h-10 min-w-10 place-items-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="grid h-8 w-8 m-0.75 place-items-center text-primary hover:bg-primary-soft rounded-lg"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-lg font-bold">
                        EGP {(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded-lg p-2 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Link
              to="/products"
              className="mt-6 inline-flex rounded-xl border border-primary/40 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary-soft"
            >
              ← Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid min-h-100 place-items-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <div>
              <ShoppingCart className="mx-auto h-12 w-12 text-primary" />
              <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
              <Link
                to="/products"
                className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Explore Medicines
              </Link>
            </div>
          </div>
        )}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-2xl font-bold">Order Summary</h2>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Subtotal ({itemCount} items)
                </span>
                <strong>EGP {subtotal.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <strong>
                  EGP {(items.length ? deliveryFee : 0).toFixed(2)}
                </strong>
              </div>
              <div className="flex justify-between border-t border-border pt-4 text-xl font-bold">
                <span>Total</span>
                <span className="text-primary">EGP {total.toFixed(2)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold ${items.length ? "bg-primary text-primary-foreground hover:bg-primary-hover" : "pointer-events-none bg-disabled text-disabled-foreground"}`}
            >
              <ShoppingCart className="h-4 w-4" />
              Proceed to Checkout
            </Link>
          </div>
          <div className="space-y-4 rounded-2xl border border-primary/15 bg-primary-soft/50 p-5">
            {[
              [Truck, "Fast Delivery", "Get your order within 1–3 days"],
              [ShieldCheck, "Genuine Medicines", "100% authentic and approved"],
              [
                Headphones,
                "Customer Support",
                "We're here to help you anytime",
              ],
            ].map(([Icon, title, text]) => {
              const FeatureIcon = Icon as typeof Truck;
              return (
                <div key={title as string} className="flex gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-card text-primary">
                    <FeatureIcon className="h-5 w-5" />
                  </span>
                  <span>
                    <strong className="block text-sm">{title as string}</strong>
                    <span className="text-xs text-muted-foreground">
                      {text as string}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </aside>
      </section>
    </main>
  );
}
