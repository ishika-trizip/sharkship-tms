export const gstRegex =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export function isValidGstFormat(gst: string): boolean {
  return gstRegex.test((gst || "").trim().toUpperCase());
}

export function formatGstInput(value: string): string {
  return (value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15);
}
