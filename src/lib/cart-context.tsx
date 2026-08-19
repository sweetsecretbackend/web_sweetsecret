"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { BoxSelection } from "@/lib/types";

// `id` identifies one specific box *configuration* (box type + the exact
// options chosen in each slot), not just the box type — so the same box
// type with two different sets of choices is two separate cart lines, while
// re-adding the identical configuration bumps the existing line's quantity.
export interface CartItem {
  id: string;
  boxTypeId: string;
  boxTypeSlug: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  selections: BoxSelection[];
}

const STORAGE_KEY = "sweetsecret-cart";
type Listener = () => void;

const listeners = new Set<Listener>();

function readFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

let cartSnapshot: CartItem[] = readFromStorage();

function writeSnapshot(items: CartItem[]) {
  cartSnapshot = items;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return cartSnapshot;
}

const emptyServerSnapshot: CartItem[] = [];

function getServerSnapshot(): CartItem[] {
  return emptyServerSnapshot;
}

function addItem(item: Omit<CartItem, "quantity">, quantity = 1) {
  const existing = cartSnapshot.find((i) => i.id === item.id);
  const next = existing
    ? cartSnapshot.map((i) =>
        i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i,
      )
    : [...cartSnapshot, { ...item, quantity }];
  writeSnapshot(next);
}

function removeItem(id: string) {
  writeSnapshot(cartSnapshot.filter((i) => i.id !== id));
}

function setQuantity(id: string, quantity: number) {
  if (quantity <= 0) {
    removeItem(id);
    return;
  }
  writeSnapshot(cartSnapshot.map((i) => (i.id === id ? { ...i, quantity } : i)));
}

function clear() {
  writeSnapshot([]);
}

let drawerOpen = false;

function setDrawerOpen(next: boolean) {
  drawerOpen = next;
  listeners.forEach((listener) => listener());
}

function openCart() {
  setDrawerOpen(true);
}

function closeCart() {
  setDrawerOpen(false);
}

function toggleCart() {
  setDrawerOpen(!drawerOpen);
}

function getDrawerSnapshot() {
  return drawerOpen;
}

function getDrawerServerSnapshot() {
  return false;
}

interface CartContextValue {
  items: CartItem[];
  addItem: typeof addItem;
  removeItem: typeof removeItem;
  setQuantity: typeof setQuantity;
  clear: typeof clear;
  itemCount: number;
  total: number;
  isDrawerOpen: boolean;
  openCart: typeof openCart;
  closeCart: typeof closeCart;
  toggleCart: typeof toggleCart;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDrawerOpen = useSyncExternalStore(
    subscribe,
    getDrawerSnapshot,
    getDrawerServerSnapshot,
  );

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );
  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        setQuantity,
        clear,
        itemCount,
        total,
        isDrawerOpen,
        openCart,
        closeCart,
        toggleCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
