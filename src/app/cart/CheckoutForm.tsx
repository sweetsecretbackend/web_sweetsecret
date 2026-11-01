"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/lib/cart-context";
import { getShippingCost } from "@/lib/shipping";
import { SPAIN_PROVINCES } from "@/lib/spain-provinces";
import type { ShippingAddress } from "@/lib/types";
import { createCheckoutSession } from "./actions";

// Esqueleto sin diseño (Fase 0): conserva el flujo funcional de checkout
// (carrito → dirección → createCheckoutSession → Stripe). Rediseño en Fase 7.
export function CheckoutForm({
  isLoggedIn,
  savedAddress,
}: {
  isLoggedIn: boolean;
  savedAddress: ShippingAddress | null;
}) {
  const { items, setQuantity, removeItem, total } = useCart();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const shipping = getShippingCost(total);

  if (items.length === 0) {
    return (
      <p>
        Tu carrito está vacío. <Link href="/">Volver al inicio</Link>
      </p>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set(
      "lines",
      JSON.stringify(
        items.map((i) => ({
          id: i.id,
          boxTypeId: i.boxTypeId,
          quantity: i.quantity,
          selections: i.selections.map((s) => ({
            slotId: s.slotId,
            ingredientId: s.ingredientId,
          })),
        })),
      ),
    );

    startTransition(async () => {
      const response = await createCheckoutSession(formData);
      // Si va bien, redirige a Stripe y nunca vuelve aquí.
      if (response && !response.ok) setError(response.message);
    });
  };

  return (
    <div>
      <h1>Carrito</h1>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.name} ({item.selections.map((s) => s.ingredientName).join(", ")}) —{" "}
            {item.unitPrice.toFixed(2)} € ×{" "}
            <input
              type="number"
              min={0}
              value={item.quantity}
              onChange={(e) => setQuantity(item.id, Number(e.target.value))}
            />{" "}
            <button type="button" onClick={() => removeItem(item.id)}>
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <p>
        Subtotal: {total.toFixed(2)} € · Envío: {shipping.toFixed(2)} € · Total:{" "}
        {(total + shipping).toFixed(2)} €
      </p>

      {!isLoggedIn ? (
        <p>
          <Link href="/login">Inicia sesión</Link> para finalizar la compra.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <input name="fullName" placeholder="Nombre completo" defaultValue={savedAddress?.fullName} required />
          <input name="phone" placeholder="Teléfono" defaultValue={savedAddress?.phone} required />
          <input name="address" placeholder="Dirección" defaultValue={savedAddress?.address} required />
          <input name="postalCode" placeholder="Código postal" defaultValue={savedAddress?.postalCode} required />
          <input name="city" placeholder="Ciudad" defaultValue={savedAddress?.city} required />
          <select name="province" defaultValue={savedAddress?.province ?? ""} required>
            <option value="" disabled>
              Provincia
            </option>
            {SPAIN_PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <input type="hidden" name="country" value="España" />
          <textarea name="notes" placeholder="Notas del pedido" maxLength={500} />
          <label>
            <input type="checkbox" name="saveAddress" defaultChecked /> Guardar esta dirección
          </label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={isPending}>
            {isPending ? "Redirigiendo…" : "Continuar al pago"}
          </button>
        </form>
      )}
    </div>
  );
}
