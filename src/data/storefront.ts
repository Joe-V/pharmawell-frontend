export type StorefrontMedicine = {
  id: string;
  name: string;
  details: string;
  category: string;
  form: string;
  brand: string;
  price: number;
  rating: number;
  reviews: number;
  quantity: number;
  threshold: number;
  shade: string;
  description?: string;
};

export type StorefrontCategory = {
  name: string;
  description: string;
  productCount: number;
};

export const storefrontCategories: StorefrontCategory[] = [
  {
    name: "Pain Relief",
    description:
      "Painkillers, anti-inflammatory medicines, and headache relief.",
    productCount: 42,
  },
  {
    name: "Antibiotics",
    description: "Doctor-prescribed treatments for bacterial infections.",
    productCount: 38,
  },
  {
    name: "Vitamins & Supplements",
    description: "Daily vitamins, minerals, and nutrition support.",
    productCount: 56,
  },
  {
    name: "Skin Care",
    description: "Cleansers, moisturizers, treatments, and sun protection.",
    productCount: 27,
  },
  {
    name: "Baby Care",
    description: "Gentle essentials for babies and young children.",
    productCount: 19,
  },
  {
    name: "Heart Health",
    description: "Support for healthy heart and circulatory wellness.",
    productCount: 16,
  },
  {
    name: "First Aid",
    description: "Bandages, antiseptics, wound care, and emergency basics.",
    productCount: 24,
  },
  {
    name: "Cold & Flu",
    description: "Relief for coughs, colds, sore throats, and congestion.",
    productCount: 31,
  },
  {
    name: "Digestive Care",
    description: "Products for stomach comfort and digestive health.",
    productCount: 22,
  },
  {
    name: "Allergy Relief",
    description: "Antihistamines and everyday seasonal allergy support.",
    productCount: 18,
  },
  {
    name: "Diabetes Care",
    description: "Testing, monitoring, and daily diabetes essentials.",
    productCount: 15,
  },
  {
    name: "Wellness",
    description: "Self-care products for a balanced and healthy routine.",
    productCount: 34,
  },
];

export const storefrontMedicines: StorefrontMedicine[] = [
  {
    id: "panadol-extra",
    name: "Panadol Extra",
    details: "Paracetamol 500 mg · 20 tablets",
    category: "Pain Relief",
    form: "Tablet",
    brand: "Panadol",
    price: 45,
    rating: 4.8,
    reviews: 1245,
    quantity: 85,
    threshold: 10,
    shade: "from-red-600 to-red-800",
  },
  {
    id: "augmentin-1g",
    name: "Augmentin 1g",
    details: "Amoxicillin + Clavulanic Acid · 14 tablets",
    category: "Antibiotics",
    form: "Tablet",
    brand: "Augmentin",
    price: 135.5,
    rating: 4.7,
    reviews: 812,
    quantity: 40,
    threshold: 10,
    shade: "from-violet-500 to-purple-800",
  },
  {
    id: "brufen-400mg",
    name: "Brufen 400mg",
    details: "Ibuprofen 400 mg · 20 tablets",
    category: "Pain Relief",
    form: "Tablet",
    brand: "Brufen",
    price: 62,
    rating: 4.6,
    reviews: 690,
    quantity: 65,
    threshold: 10,
    shade: "from-pink-500 to-rose-700",
  },
  {
    id: "vitamin-c-1000mg",
    name: "Vitamin C 1000mg",
    details: "Ascorbic Acid 1000 mg · 20 tablets",
    category: "Vitamins & Supplements",
    form: "Tablet",
    brand: "C-Retard",
    price: 80,
    rating: 4.8,
    reviews: 2031,
    quantity: 91,
    threshold: 10,
    shade: "from-amber-400 to-orange-600",
  },
  {
    id: "cetirizine-10mg",
    name: "Cetirizine 10mg",
    details: "Cetirizine Dihydrochloride · 10 tablets",
    category: "Allergy Relief",
    form: "Tablet",
    brand: "Zyrtec",
    price: 38,
    rating: 4.7,
    reviews: 955,
    quantity: 35,
    threshold: 10,
    shade: "from-indigo-400 to-violet-700",
  },
  {
    id: "omeprazole-20mg",
    name: "Omeprazole 20mg",
    details: "Omeprazole · 14 capsules",
    category: "Digestive Care",
    form: "Capsule",
    brand: "Losec",
    price: 76,
    rating: 4.6,
    reviews: 721,
    quantity: 27,
    threshold: 10,
    shade: "from-purple-500 to-fuchsia-700",
  },
  {
    id: "cataflam-50mg",
    name: "Cataflam 50mg",
    details: "Diclofenac Potassium · 20 tablets",
    category: "Pain Relief",
    form: "Tablet",
    brand: "Cataflam",
    price: 70,
    rating: 4.7,
    reviews: 844,
    quantity: 4,
    threshold: 10,
    shade: "from-amber-300 to-yellow-600",
  },
  {
    id: "allegra-120mg",
    name: "Allegra 120mg",
    details: "Fexofenadine · 10 tablets",
    category: "Allergy Relief",
    form: "Tablet",
    brand: "Allegra",
    price: 95,
    rating: 4.8,
    reviews: 639,
    quantity: 42,
    threshold: 10,
    shade: "from-fuchsia-500 to-purple-800",
  },
  {
    id: "fucidin-cream",
    name: "Fucidin Cream",
    details: "Fusidic Acid 2% · 15 g",
    category: "Skin Care",
    form: "Cream",
    brand: "Fucidin",
    price: 58,
    rating: 4.5,
    reviews: 415,
    quantity: 19,
    threshold: 10,
    shade: "from-sky-500 to-blue-700",
  },
  {
    id: "centrum-adults",
    name: "Centrum Adults",
    details: "Multivitamins · 30 tablets",
    category: "Vitamins & Supplements",
    form: "Tablet",
    brand: "Centrum",
    price: 210,
    rating: 4.9,
    reviews: 1102,
    quantity: 36,
    threshold: 10,
    shade: "from-emerald-400 to-teal-700",
  },
  {
    id: "otrivin-spray",
    name: "Otrivin Spray",
    details: "Xylometazoline · 10 ml",
    category: "Cold & Flu",
    form: "Spray",
    brand: "Otrivin",
    price: 52,
    rating: 4.4,
    reviews: 298,
    quantity: 6,
    threshold: 10,
    shade: "from-cyan-400 to-blue-700",
  },
  {
    id: "nurofen-cold",
    name: "Nurofen Cold",
    details: "Ibuprofen + Pseudoephedrine · 24 tablets",
    category: "Cold & Flu",
    form: "Tablet",
    brand: "Nurofen",
    price: 88,
    rating: 4.6,
    reviews: 563,
    quantity: 0,
    threshold: 10,
    shade: "from-blue-500 to-indigo-800",
  },
  {
    id: "baby-shampoo",
    name: "Baby Shampoo",
    details: "Gentle daily cleansing · 200 ml",
    category: "Baby Care",
    form: "Liquid",
    brand: "BabyCare",
    price: 90,
    rating: 4.7,
    reviews: 354,
    quantity: 22,
    threshold: 10,
    shade: "from-rose-300 to-pink-500",
  },
  {
    id: "aspirin-protect",
    name: "Aspirin Protect",
    details: "Low-dose aspirin · 30 tablets",
    category: "Heart Health",
    form: "Tablet",
    brand: "Aspirin",
    price: 54,
    rating: 4.5,
    reviews: 318,
    quantity: 24,
    threshold: 10,
    shade: "from-red-400 to-rose-600",
  },
  {
    id: "first-aid-kit",
    name: "First Aid Kit",
    details: "Everyday emergency essentials",
    category: "First Aid",
    form: "Kit",
    brand: "PharmaWell",
    price: 180,
    rating: 4.8,
    reviews: 211,
    quantity: 17,
    threshold: 10,
    shade: "from-cyan-400 to-blue-600",
  },
  {
    id: "glucose-test-strips",
    name: "Glucose Test Strips",
    details: "Blood glucose monitoring · 50 strips",
    category: "Diabetes Care",
    form: "Strip",
    brand: "Accu-Chek",
    price: 250,
    rating: 4.7,
    reviews: 405,
    quantity: 18,
    threshold: 10,
    shade: "from-indigo-500 to-blue-800",
  },
  {
    id: "omega-3-capsules",
    name: "Omega-3 Capsules",
    details: "Daily nutritional support · 30 capsules",
    category: "Wellness",
    form: "Capsule",
    brand: "Omega",
    price: 165,
    rating: 4.6,
    reviews: 502,
    quantity: 25,
    threshold: 10,
    shade: "from-teal-400 to-emerald-700",
  },
];

// Homepage uses a small sample; catalog pages consume the full collections.
// When APIs are added, the sample can be selected server-side or by query params.
export const homepageMedicines = storefrontMedicines.slice(0, 4);
export const homepageCategories = storefrontCategories.slice(0, 4);

export function medicinesForCategory(category: string) {
  return storefrontMedicines.filter(
    (medicine) => medicine.category === category,
  );
}

export function medicineById(id: string | undefined) {
  return storefrontMedicines.find((medicine) => medicine.id === id);
}
