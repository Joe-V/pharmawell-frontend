import { Check, Heart, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'

const medicines = [
  { name: 'Panadol Extra', price: 'EGP 45.00', label: 'Panadol', shade: 'from-red-600 to-red-800' },
  { name: 'Augmentin 1g', price: 'EGP 135.50', label: 'Augmentin', shade: 'from-violet-500 to-purple-800' },
  { name: 'Brufen 400mg', price: 'EGP 62.00', label: 'Brufen', shade: 'from-pink-500 to-rose-700' },
  { name: 'Vitamin C 1000mg', price: 'EGP 80.00', label: 'Vitamin C', shade: 'from-amber-400 to-orange-600' },
]

export default function Medicines() {
  return <section className="mx-auto max-w-[1600px] px-5 pb-11 pt-4 sm:px-8 xl:px-10"><div className="mb-4 flex items-center justify-between gap-4"><h2 className="text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">Explore Medicines</h2><Link to="/products" className="text-sm font-semibold text-primary hover:text-primary-hover">View Full Catalog →</Link></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{medicines.map((medicine) => <article key={medicine.name} className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"><div className="relative grid h-36 place-items-center rounded-xl bg-muted/55"><button type="button" aria-label={`Save ${medicine.name}`} className="absolute right-2 top-2 rounded-full p-2 text-foreground hover:bg-card"><Heart className="h-5 w-5" /></button><div className={`relative grid h-19 w-40 place-items-center rounded-md bg-gradient-to-br ${medicine.shade} px-3 text-center text-lg font-bold tracking-tight text-white shadow-lg before:absolute before:inset-x-0 before:top-2 before:h-px before:bg-white/60`}><span className="relative">{medicine.label}</span></div></div><div className="mt-4 flex items-end justify-between gap-3"><div><h3 className="font-semibold text-foreground">{medicine.name}</h3><p className="mt-1 text-lg font-bold text-foreground">{medicine.price}</p></div><span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-1 text-xs font-semibold text-success-soft-foreground"><Check className="h-3.5 w-3.5" /> In Stock</span></div><button type="button" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"><ShoppingCart className="h-4 w-4" /> Add to Cart</button></article>)}</div></section>
}
