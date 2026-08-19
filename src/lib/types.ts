export type SlotSelectionType = "SINGLE_REQUIRED" | "SINGLE_OPTIONAL" | "MULTI_OPTIONAL";

export interface Ingredient {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  category: string | null;
  extraPrice: number;
  isActive: boolean;
}

export interface BoxSlot {
  id: string;
  name: string;
  description: string | null;
  selectionType: SlotSelectionType;
  order: number;
  options: Ingredient[];
}

export interface BoxType {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  highlight: string | null;
  basePrice: number;
  imageUrl: string | null;
  isActive: boolean;
  order: number;
}

export interface BoxTypeDetail extends BoxType {
  slots: BoxSlot[];
  includes: Ingredient[];
}

// One chosen option within a configured box, kept alongside the cart line
// so both the price and the display summary survive a page reload without
// re-fetching the catalog.
export interface BoxSelection {
  slotId: string;
  slotName: string;
  ingredientId: string;
  ingredientName: string;
  extraPrice: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  country: string;
}
