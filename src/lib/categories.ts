export const CATEGORIES = [
  {
    id: "food",
    name: "Food",
    icon: "Utensils",
    color: "#F88B53",
  },
  {
    id: "transport",
    name: "Transport",
    icon: "Car",
    color: "#BFD1F4",
  },
  {
    id: "shopping",
    name: "Shopping",
    icon: "ShoppingBag",
    color: "#DA74A3",
  },
  {
    id: "bills",
    name: "Bills",
    icon: "Receipt",
    color: "#6D3A52",
  },
  {
    id: "entertainment",
    name: "Entertainment",
    icon: "Film",
    color: "#F4D77A",
  },
  {
    id: "education",
    name: "Education",
    icon: "BookOpen",
    color: "#C9CE67",
  },
  {
    id: "health",
    name: "Health",
    icon: "HeartPulse",
    color: "#DA74A3",
  },
  {
    id: "gift",
    name: "Gift",
    icon: "Gift",
    color: "#F88B53",
  },
  {
    id: "others",
    name: "Others",
    icon: "Package",
    color: "#BFD1F4",
  },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function getCategoryById(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function getCategoryColor(name: string): string {
  const cat = CATEGORIES.find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
  return cat?.color ?? "#BFD1F4";
}
