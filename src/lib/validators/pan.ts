export const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export function isValidPanFormat(pan: string): boolean {
  return panRegex.test((pan || "").trim().toUpperCase());
}

export function formatPanInput(value: string): string {
  return (value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
}
