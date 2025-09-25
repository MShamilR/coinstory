export const COST_CATEGORIES = {
  INVENTORY: "INVENTORY",
  MARKETING: "MARKETING",
  SHIPPING: "SHIPPING",
  PACKAGING: "PACKAGING",
  UTILITIES: "UTILITIES",
  RENT: "RENT",
  SALARIES: "SALARIES",
  EQUIPMENT: "EQUIPMENT",
  SOFTWARE: "SOFTWARE",
  MISCELLANEOUS: "MISCELLANEOUS",
} as const;

export type TCostCategory = keyof typeof COST_CATEGORIES;

export type TCost = {
  id: number;
  date: string;
  category: TCostCategory;
  amount: number;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
};