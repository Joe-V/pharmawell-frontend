import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  Filter,
  ChevronDown,
  Minus,
  Plus,
  Search,
  ShoppingCart,
} from "lucide-react";
import { Pagination, StockBadge } from "../../components/shared";
import { useCart } from "../../hooks/useCart";
import { storefrontMedicines } from "../../data/storefront";

type Medicine = {
  id: string | number;
  name: string;
  details: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  quantity: number;
  threshold: number;
  form: string;
  brand: string;
  shade: string;
};

const medicines: Medicine[] = storefrontMedicines;

const categories = [...new Set(medicines.map((medicine) => medicine.category))];
const forms = [...new Set(medicines.map((medicine) => medicine.form))];
const brands = [...new Set(medicines.map((medicine) => medicine.brand))];
const minimumPrice = Math.min(...medicines.map((medicine) => medicine.price));
const maximumPrice = Math.max(...medicines.map((medicine) => medicine.price));
const priceStep = maximumPrice - minimumPrice > 100 ? 10 : 5;
const availabilityOptions = [
  {
    value: "in-stock",
    label: "In Stock",
    matches: (medicine: Medicine) => medicine.quantity > medicine.threshold,
  },
  {
    value: "low-stock",
    label: "Low Stock",
    matches: (medicine: Medicine) =>
      medicine.quantity > 0 && medicine.quantity <= medicine.threshold,
  },
  {
    value: "out-of-stock",
    label: "Out of Stock",
    matches: (medicine: Medicine) => medicine.quantity === 0,
  },
] as const;

const sortOptions = [
  { label: "Popularity", value: "popularity" },
  { label: "Price: low to high", value: "price-low" },
  { label: "Price: high to low", value: "price-high" },
] as const;

function FilterSection({
  title,
  open,
  onToggle,
  children,
  summary,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  summary?: ReactNode;
}) {
  return (
    <div className="p-5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left font-semibold text-foreground"
      >
        <span>{title}</span>
        <span className="flex items-center gap-2 text-sm font-semibold text-primary">
          {summary}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function MedicineCard({ medicine }: { medicine: Medicine }) {
  const canAddToCart = medicine.quantity > 0;
  const { addItem, items, updateQuantity } = useCart();
  const cartQuantity =
    items.find((item) => item.id === medicine.name)?.quantity ?? 0;

  return (
    <article className="glass-card rounded-2xl p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative grid h-32 place-items-center rounded-xl bg-muted/55">
        <div
          className={`relative grid h-22 w-34 place-items-center rounded-md bg-linear-to-br ${medicine.shade} px-2 text-center text-base font-bold tracking-tight text-white shadow-lg before:absolute before:inset-x-0 before:top-2 before:h-px before:bg-white/60`}
        >
          <span>{medicine.name}</span>
        </div>
      </div>
      <div className="mt-3">
        <Link
          to={`/products/${medicine.id}`}
          className="block font-semibold text-foreground hover:text-primary"
        >
          {medicine.name}
        </Link>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {medicine.details}
        </p>
        <div className="mt-3 flex justify-end">
          <StockBadge
            quantity={medicine.quantity}
            threshold={medicine.threshold}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-lg font-bold text-foreground">
            EGP {medicine.price.toFixed(2)}
          </p>
          <span className="text-xs font-medium text-muted-foreground">
            {medicine.brand}
          </span>
        </div>
        {!canAddToCart ? (
          <div className="mt-3 flex w-full items-center justify-center rounded-xl bg-disabled py-2.5 text-sm font-semibold text-disabled-foreground">
            Out of Stock
          </div>
        ) : cartQuantity ? (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-primary/25 bg-primary-soft px-1 py-1 text-primary">
            <button
              type="button"
              aria-label={`Decrease ${medicine.name} quantity`}
              onClick={() => updateQuantity(medicine.name, cartQuantity - 1)}
              className="grid h-8 w-9 place-items-center rounded-lg transition-colors hover:bg-card"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold">
              Added · {cartQuantity}
            </span>
            <button
              type="button"
              aria-label={`Increase ${medicine.name} quantity`}
              onClick={() =>
                addItem({
                  id: medicine.name,
                  name: medicine.name,
                  details: medicine.details,
                  price: medicine.price,
                  shade: medicine.shade,
                })
              }
              className="grid h-8 w-9 place-items-center rounded-lg transition-colors hover:bg-card"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!canAddToCart}
            onClick={() =>
              addItem({
                id: medicine.name,
                name: medicine.name,
                details: medicine.details,
                price: medicine.price,
                shade: medicine.shade,
              })
            }
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground"
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}

export default function MedicinesCatalog() {
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>(
    [],
  );
  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(minimumPrice);
  const [maxPrice, setMaxPrice] = useState(maximumPrice);
  const [sort, setSort] = useState("popularity");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});
  const pageSize = 8;

  const results = useMemo(
    () =>
      medicines
        .filter((medicine) =>
          `${medicine.name} ${medicine.details} ${medicine.category}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .filter(
          (medicine) =>
            !selectedCategories.length ||
            selectedCategories.includes(medicine.category),
        )
        .filter(
          (medicine) =>
            !selectedAvailability.length ||
            availabilityOptions.some(
              (option) =>
                selectedAvailability.includes(option.value) &&
                option.matches(medicine),
            ),
        )
        .filter(
          (medicine) =>
            !selectedForms.length || selectedForms.includes(medicine.form),
        )
        .filter(
          (medicine) =>
            !selectedBrands.length || selectedBrands.includes(medicine.brand),
        )
        .filter(
          (medicine) =>
            medicine.price >= minPrice && medicine.price <= maxPrice,
        )
        .sort((a, b) =>
          sort === "price-low"
            ? a.price - b.price
            : sort === "price-high"
              ? b.price - a.price
              : b.reviews - a.reviews,
        ),
    [
      selectedAvailability,
      minPrice,
      maxPrice,
      query,
      selectedBrands,
      selectedCategories,
      selectedForms,
      sort,
    ],
  );

  const visibleMedicines = results.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );
  const updateFilters = (callback: () => void) => {
    callback();
    setPage(1);
  };
  const clearFilters = () => {
    setQuery("");
    setSelectedCategories([]);
    setSelectedForms([]);
    setSelectedBrands([]);
    setSelectedAvailability([]);
    setMinPrice(minimumPrice);
    setMaxPrice(maximumPrice);
    setSort("popularity");
    setPage(1);
  };
  const toggleFilter = (section: string) =>
    setOpenFilters((current) => ({ ...current, [section]: !current[section] }));

  return (
    <main className="pb-12">
      <section className="overflow-hidden border-b border-border bg-[linear-gradient(120deg,var(--primary-soft)_0%,var(--navbar)_45%,#d9c9ff_100%)]">
        <div className="relative mx-auto max-w-[1600px] px-5 py-7 sm:px-8 xl:px-10">
          <div className="pointer-events-none absolute -right-4 -bottom-22 h-52 w-52 rounded-full border-28 border-primary/10" />
          <p className="text-sm font-medium text-primary">
            Home <span className="mx-2 text-muted-foreground">›</span> Medicines
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-0.035em] text-foreground">
            All Medicines
          </h1>
          <p className="mt-1 text-muted-foreground">
            Browse our complete collection of medicines, health essentials, and
            wellness products.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1600px] gap-7 px-5 py-7 sm:px-8 lg:grid-cols-[275px_1fr] xl:px-10">
        <aside className="h-fit rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <span className="flex items-center gap-2 font-bold text-foreground">
              <Filter className="h-5 w-5 text-primary" />
              Filters
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-primary hover:text-primary-hover"
            >
              Clear All
            </button>
          </div>
          <div className="divide-y divide-border">
            <FilterSection
              title="Categories"
              open={Boolean(openFilters.categories)}
              onToggle={() => toggleFilter("categories")}
            >
              <div className="space-y-2.5">
                {categories.map((category) => (
                  <label
                    key={category}
                    className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() =>
                        updateFilters(() =>
                          setSelectedCategories((current) =>
                            current.includes(category)
                              ? current.filter((item) => item !== category)
                              : [...current, category],
                          ),
                        )
                      }
                      className="filter-checkbox"
                    />
                    <span className="min-w-0 flex-1 wrap-break-word">
                      {category}
                    </span>
                    <span className="ml-auto text-muted-foreground">
                      (
                      {
                        medicines.filter(
                          (medicine) => medicine.category === category,
                        ).length
                      }
                      )
                    </span>
                  </label>
                ))}
              </div>
            </FilterSection>
            <FilterSection
              title="Price Range"
              summary={`EGP ${minPrice}–${maxPrice}`}
              open={Boolean(openFilters.price)}
              onToggle={() => toggleFilter("price")}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                <span>EGP {minPrice}</span>
                <span>EGP {maxPrice}</span>
              </div>
              <div className="relative mt-3 h-6">
                <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-muted" />
                <div
                  className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary"
                  style={{
                    left: `${((minPrice - minimumPrice) / (maximumPrice - minimumPrice)) * 100}%`,
                    right: `${100 - ((maxPrice - minimumPrice) / (maximumPrice - minimumPrice)) * 100}%`,
                  }}
                />
                <input
                  aria-label="Minimum price"
                  type="range"
                  min={minimumPrice}
                  max={maxPrice}
                  step={priceStep}
                  value={minPrice}
                  onChange={(event) =>
                    updateFilters(() => setMinPrice(Number(event.target.value)))
                  }
                  className="price-range-control absolute inset-0 z-20 h-6 w-full"
                />
                <input
                  aria-label="Maximum price"
                  type="range"
                  min={minPrice}
                  max={maximumPrice}
                  step={priceStep}
                  value={maxPrice}
                  onChange={(event) =>
                    updateFilters(() => setMaxPrice(Number(event.target.value)))
                  }
                  className="price-range-control absolute inset-0 z-30 h-6 w-full"
                />
              </div>
            </FilterSection>
            <FilterSection
              title="Availability"
              open={Boolean(openFilters.availability)}
              onToggle={() => toggleFilter("availability")}
            >
              <div className="space-y-2.5">
                {availabilityOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAvailability.includes(option.value)}
                      onChange={() =>
                        updateFilters(() =>
                          setSelectedAvailability((current) =>
                            current.includes(option.value)
                              ? current.filter((item) => item !== option.value)
                              : [...current, option.value],
                          ),
                        )
                      }
                      className="filter-checkbox"
                    />
                    <span>{option.label}</span>
                    <span className="ml-auto text-muted-foreground">
                      ({medicines.filter(option.matches).length})
                    </span>
                  </label>
                ))}
              </div>
            </FilterSection>
            <FilterSection
              title="Form"
              open={Boolean(openFilters.form)}
              onToggle={() => toggleFilter("form")}
            >
              <div className="space-y-2.5">
                {forms.map((form) => (
                  <label
                    key={form}
                    className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={selectedForms.includes(form)}
                      onChange={() =>
                        updateFilters(() =>
                          setSelectedForms((current) =>
                            current.includes(form)
                              ? current.filter((item) => item !== form)
                              : [...current, form],
                          ),
                        )
                      }
                      className="filter-checkbox"
                    />
                    <span className="min-w-0 wrap-break-word">{form}</span>
                  </label>
                ))}
              </div>
            </FilterSection>
            <FilterSection
              title="Brand"
              open={Boolean(openFilters.brand)}
              onToggle={() => toggleFilter("brand")}
            >
              <div className="modern-scrollbar max-h-38 space-y-2.5 overflow-y-auto pr-1">
                {brands.map((brand) => (
                  <label
                    key={brand}
                    className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() =>
                        updateFilters(() =>
                          setSelectedBrands((current) =>
                            current.includes(brand)
                              ? current.filter((item) => item !== brand)
                              : [...current, brand],
                          ),
                        )
                      }
                      className="filter-checkbox"
                    />
                    <span className="min-w-0 wrap-break-word">{brand}</span>
                  </label>
                ))}
              </div>
            </FilterSection>
          </div>
        </aside>
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex flex-1 items-center gap-3 rounded-xl border border-primary/20 bg-card px-4 py-3 focus-within:ring-3 focus-within:ring-focus-halo">
              <Search className="h-5 w-5 text-primary" />
              <input
                value={query}
                onChange={(event) =>
                  updateFilters(() => setQuery(event.target.value))
                }
                placeholder="Search medicines by name..."
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <div className="relative flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="whitespace-nowrap">Sort by:</span>
              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={sortMenuOpen}
                  onClick={() => setSortMenuOpen((open) => !open)}
                  className="glass-surface flex h-11 w-48 items-center justify-between gap-3 rounded-xl px-3.5 text-left text-sm font-semibold transition hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                >
                  <span>
                    {sortOptions.find((option) => option.value === sort)?.label}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-primary transition-transform ${sortMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {sortMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="Sort medicines"
                    className="glass-surface absolute right-0 top-[calc(100%+0.5rem)] z-20 flex w-56 flex-col gap-1 rounded-xl p-2"
                  >
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={sort === option.value}
                        onClick={() => {
                          updateFilters(() => setSort(option.value));
                          setSortMenuOpen(false);
                        }}
                        className={`h-10 rounded-lg px-3 text-left text-sm font-semibold transition ${
                          sort === option.value
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-foreground hover:bg-primary/10"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="mt-5">
            {visibleMedicines.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {visibleMedicines.map((medicine) => (
                  <MedicineCard key={medicine.id} medicine={medicine} />
                ))}
              </div>
            ) : (
              <div className="grid min-h-80 place-items-center rounded-2xl border border-dashed border-border bg-card p-6 text-center">
                <div>
                  <Search className="mx-auto h-9 w-9 text-primary" />
                  <h2 className="mt-3 font-bold text-foreground">
                    No medicines found
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Try clearing filters or changing your search.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-primary"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="mt-7">
            <Pagination
              page={page}
              pageSize={pageSize}
              totalCount={results.length}
              onPageChange={setPage}
              itemLabel="products"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
