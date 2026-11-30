"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { CartLinePayload, SelectionLabel } from "@/lib/types";

// Una línea de la cesta: un producto (con su variante), una caja
// prediseñada configurada o un regalo personalizado. `id` identifica la
// configuración exacta (ver lineId): repetir la misma configuración suma
// cantidad; cambiar cualquier elección crea otra línea.
// `unitPrice` y `selections` son solo para mostrar: el servidor recalcula
// todo desde `payload` contra la base de datos al pagar.
export interface CartItem {
  id: string;
  kind: CartLinePayload["kind"];
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  selections: SelectionLabel[];
  payload: CartLinePayload;
  // Su ficha (solo productos con varias opciones y cajas con algo a elegir):
  // desde la cesta se puede volver a ella para preparar otro con otra
  // elección. Las líneas antiguas no lo llevan y no muestran el enlace.
  href?: string;
  // Lo pone la revisión de /cesta: caja sin stock que se prepara por encargo.
  backorder?: boolean;
}

// Desde la cesta, «Otro/Otra con otra elección» estando ya en esa ficha: la
// ficha se vacía para elegir de nuevo, sin navegar. `detail` es el id del
// producto o de la caja.
export const ANOTHER_LINE_EVENT = "ss:otra-linea";

export function lineTargetId(payload: CartLinePayload): string | null {
  return payload.kind === "product" ? payload.productId : payload.kind === "box" ? payload.boxTypeId : null;
}

export function lineId(payload: CartLinePayload): string {
  return JSON.stringify(payload);
}

const STORAGE_KEY = "sweetsecret-cart-v2";
type Listener = () => void;

const listeners = new Set<Listener>();

// Descarta líneas con un formato antiguo que pudieran quedar en el
// localStorage de un visitante, en vez de romper la app.
function isValidCartItem(item: unknown): item is CartItem {
  if (!item || typeof item !== "object") return false;
  const i = item as Partial<CartItem>;
  return (
    typeof i.id === "string" &&
    typeof i.name === "string" &&
    typeof i.unitPrice === "number" &&
    typeof i.quantity === "number" &&
    Array.isArray(i.selections) &&
    !!i.payload &&
    typeof i.payload === "object" &&
    ["product", "box", "custom"].includes((i.payload as CartLinePayload).kind)
  );
}

function readFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCartItem);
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

/** Precios y encargo según el servidor (revisión de /cesta), por id de línea.
 *  Solo escribe si algo cambia. */
function syncLines(updates: Record<string, { unitPrice: number; backorder: boolean }>) {
  let changed = false;
  const next = cartSnapshot.map((i) => {
    const u = updates[i.id];
    if (!u || (u.unitPrice === i.unitPrice && u.backorder === !!i.backorder)) return i;
    changed = true;
    return { ...i, unitPrice: u.unitPrice, backorder: u.backorder };
  });
  if (changed) writeSnapshot(next);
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
  syncLines: typeof syncLines;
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
        syncLines,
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
