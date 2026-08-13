"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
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
  const existing = cartSnapshot.find((i) => i.productId === item.productId);
  const next = existing
    ? cartSnapshot.map((i) =>
        i.productId === item.productId
          ? { ...i, quantity: i.quantity + quantity }
          : i,
      )
    : [...cartSnapshot, { ...item, quantity }];
  writeSnapshot(next);
}

function removeItem(productId: string) {
  writeSnapshot(cartSnapshot.filter((i) => i.productId !== productId));
}

function setQuantity(productId: string, quantity: number) {
  if (quantity <= 0) {
    removeItem(productId);
    return;
  }
  writeSnapshot(
    cartSnapshot.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
  );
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
    () => items.reduce((sum, i) => sum + i.quantity * i.price, 0),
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
