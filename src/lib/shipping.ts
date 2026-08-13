export const FREE_SHIPPING_THRESHOLD = 49;
export const SHIPPING_COST = 4.9;

export function getShippingCost(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_COST;
}
