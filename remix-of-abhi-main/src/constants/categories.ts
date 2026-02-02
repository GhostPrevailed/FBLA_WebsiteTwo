// Hardcoded categories for the Lost & Found system
// These are tailored for a school environment

export interface Category {
  id: string;
  name: string;
  icon: string | null;
}

export const CATEGORIES: Category[] = [
  { id: "backpacks", name: "Backpacks", icon: "🎒" },
  { id: "water-bottles", name: "Water Bottles", icon: "🍶" },
  { id: "clothing", name: "Clothing", icon: "👕" },
  { id: "books", name: "Books", icon: "📚" },
  { id: "electronics", name: "Electronics", icon: "📱" },
  { id: "keys", name: "Keys", icon: "🔑" },
  { id: "glasses", name: "Glasses", icon: "👓" },
  { id: "jewelry", name: "Jewelry", icon: "💍" },
  { id: "sports-equipment", name: "Sports Equipment", icon: "⚽" },
  { id: "lunch-boxes", name: "Lunch Boxes", icon: "🍱" },
  { id: "headphones", name: "Headphones", icon: "🎧" },
  { id: "other", name: "Other", icon: "📦" },
];

// Helper function to get category by ID
export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((cat) => cat.id === id);
}

// Helper function to get category name by ID
export function getCategoryName(id: string | null): string | undefined {
  if (!id) return undefined;
  return getCategoryById(id)?.name;
}

// Helper function to get category icon by ID
export function getCategoryIcon(id: string | null): string | null | undefined {
  if (!id) return undefined;
  return getCategoryById(id)?.icon;
}
