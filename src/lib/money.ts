export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function formatPaise(paise: number): string {
  return `₹${(paise / 100).toFixed(2)}`;
}