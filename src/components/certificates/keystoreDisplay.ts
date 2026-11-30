import { parseKeystoreDate } from './certificateStatus';

export function formatKeystoreDate(value: string | null) {
  if (!value) return 'None';

  const date = parseKeystoreDate(value);
  if (!date) return value;

  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date);
}

export function getExpiredDateStyle(value: string | null) {
  const date = parseKeystoreDate(value);

  return date && date.getTime() < Date.now() ? { color: 'var(--mantine-color-red-6)' } : undefined;
}
