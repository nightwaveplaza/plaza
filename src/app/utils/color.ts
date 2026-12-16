export const DEFAULT_BACKGROUND_COLOR = '#008080';

export function normalizeHex(raw: string): string | null {
  const trimmed = raw.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  if (/^#[0-9a-f]{3}$/i.test(withHash) || /^#[0-9a-f]{6}$/i.test(withHash)) {
    return withHash.toLowerCase();
  }
  return null;
}

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value);
}

export function expandHex6(hex: string): string {
  const normalized = normalizeHex(hex) ?? DEFAULT_BACKGROUND_COLOR;
  if (normalized.length === 4) {
    return `#${normalized[1]}${normalized[1]}${normalized[2]}${normalized[2]}${normalized[3]}${normalized[3]}`;
  }
  return normalized;
}
