/** Indian locale formatting helpers */

export function formatINR(value, options = {}) {
  const { compact = false, maximumFractionDigits = 0 } = options;
  if (value == null || Number.isNaN(Number(value))) return '₹0';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits,
    ...(compact ? { notation: 'compact', compactDisplay: 'short' } : {}),
  }).format(Number(value));
}

/** Chart axis labels — uses L (lakh) and Cr (crore) style shorthand */
export function formatINRAxis(value) {
  const v = Number(value);
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(v >= 1000000 ? 1 : 0)}L`;
  if (v >= 1000) return `₹${Math.round(v / 1000)}K`;
  return `₹${v}`;
}

export function formatINRPlain(value) {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(Number(value));
}
