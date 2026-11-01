const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function formatEuros(value: number): string {
  return euros.format(value);
}
