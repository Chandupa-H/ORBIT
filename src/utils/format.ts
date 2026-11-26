/**
 * Formats an ISO date or YYYY-MM-DD string into a readable local date.
 */
export function formatDisplayDate(dateInput: string | null | undefined): string {
  if (!dateInput) return 'Date unavailable';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return dateInput;

  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats an ISO timestamp into local date + time with timezone abbreviation.
 */
export function formatLocalDateTime(dateInput: string | null | undefined): string {
  if (!dateInput) return 'TBD';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return dateInput;

  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}

/**
 * Computes a human-readable countdown or elapsed label from an ISO timestamp.
 */
export function formatLaunchCountdown(netIso: string | null | undefined): string {
  if (!netIso) return 'T-TBD';
  const target = new Date(netIso).getTime();
  if (Number.isNaN(target)) return 'T-TBD';

  const diffMs = target - Date.now();
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);
  const days = Math.floor(absSeconds / 86400);
  const hours = Math.floor((absSeconds % 86400) / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);

  const prefix = diffMs >= 0 ? 'T-' : 'T+';
  if (days > 0) return `${prefix}${days}d ${hours}h`;
  if (hours > 0) return `${prefix}${hours}h ${minutes}m`;
  return `${prefix}${minutes}m`;
}

/**
 * Returns a time-of-day greeting for the Home screen header.
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
