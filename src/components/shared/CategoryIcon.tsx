"use client";

import { CATEGORIES } from "@/lib/categories";
import { Utensils, Car, ShoppingBag, Receipt, Film, BookOpen, HeartPulse, Gift, Package, CircleHelp } from "lucide-react";

// Map string names to actual Lucide components
const IconMap: Record<string, React.ElementType> = {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  BookOpen,
  HeartPulse,
  Gift,
  Package,
};

interface CategoryIconProps {
  categoryName: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

const sizeMap = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
};

const iconSizeMap = {
  sm: 16,
  md: 20,
  lg: 24,
};

export function CategoryIcon({ categoryName, size = "md", showLabel = false }: CategoryIconProps) {
  const category = CATEGORIES.find(
    (c) => c.name.toLowerCase() === categoryName.toLowerCase()
  ) ?? CATEGORIES[CATEGORIES.length - 1];

  const IconComponent = IconMap[category.icon] || CircleHelp;

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeMap[size]} rounded-2xl flex items-center justify-center flex-shrink-0`}
        style={{ backgroundColor: category.color + "25", border: `1.5px solid ${category.color}40`, color: category.color }}
      >
        <IconComponent size={iconSizeMap[size]} />
      </div>
      {showLabel && (
        <span className="text-sm font-semibold text-plum dark:text-white/90">
          {category.name}
        </span>
      )}
    </div>
  );
}
