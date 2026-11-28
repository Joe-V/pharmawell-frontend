import {
  Baby,
  Bandage,
  HeartPulse,
  Pill,
  ShieldPlus,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";

const categories = [
  {
    name: "Pain Relief",
    icon: Pill,
    color: "bg-category-pain text-category-pain-foreground",
  },
  {
    name: "Antibiotics",
    icon: ShieldPlus,
    color: "bg-category-antibiotics text-category-antibiotics-foreground",
  },
  {
    name: "Vitamins & Supplements",
    icon: Sparkles,
    color: "bg-category-vitamins text-category-vitamins-foreground",
  },
  {
    name: "Skin Care",
    icon: Bandage,
    color: "bg-category-skin text-category-skin-foreground",
  },
  {
    name: "Baby Care",
    icon: Baby,
    color: "bg-category-baby text-category-baby-foreground",
  },
  {
    name: "Heart Health",
    icon: HeartPulse,
    color: "bg-category-heart text-category-heart-foreground",
  },
];

export default function Categories() {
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
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map(({ name, icon: Icon, color }) => (
          <Link
            key={name}
            to="/categories"
            className={`group flex min-h-35 flex-col items-center justify-center rounded-2xl p-4 text-center transition-transform hover:-translate-y-1 ${color}`}
          >
            <Icon
              className="mb-3 h-10 w-10 transition-transform group-hover:scale-110"
              strokeWidth={2.25}
            />
            <span className="max-w-28 text-sm font-bold leading-tight">
              {name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
