export function formatCurrency(amount) {
  const value = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDateTime(isoString) {
  if (!isoString) return 'TBD';
  return new Date(isoString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateOnly(isoString) {
  if (!isoString) return 'TBD';
  return new Date(isoString).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimeUntil(isoString) {
  const diffMs = new Date(isoString).getTime() - Date.now();
  if (Number.isNaN(diffMs)) return '';
  if (diffMs <= 0) return 'Started';
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `In ${days}d ${hours}h`;
  return `In ${hours}h`;
}

export function getRefundPolicyPreview(startDateIso, totalAmount) {
  const hoursUntil = (new Date(startDateIso).getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntil >= 48) {
    return { percent: 100, amount: totalAmount, label: '100% Full Refund (48h+ notice)' };
  }
  if (hoursUntil >= 24) {
    const amount = Number((totalAmount * 0.5).toFixed(2));
    return { percent: 50, amount, label: '50% Partial Refund (24h–48h notice)' };
  }
  return { percent: 0, amount: 0, label: 'Non-refundable (under 24h notice)' };
}
