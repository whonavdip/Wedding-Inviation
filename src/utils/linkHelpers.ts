export function buildGoogleMapsDirectionsUrl(
  venueQuery: string,
  customUrl?: string,
): string {
  const trimmedCustom = customUrl?.trim();
  if (trimmedCustom) {
    // If user pasted a standard Google Maps link, return it directly; otherwise allow directions
    return trimmedCustom;
  }
  const cleanQuery = venueQuery.trim();
  if (!cleanQuery) return '';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cleanQuery)}`;
}

export interface TextSegment {
  type: 'text' | 'phone';
  value: string;
  telHref?: string;
}

const PHONE_REGEX = /(\+?\d[\d\s\-()]{7,16}\d)/g;

export function splitTextWithPhones(input: string): TextSegment[] {
  if (!input) return [];
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(PHONE_REGEX)) {
    const raw = match[0];
    const start = match.index ?? 0;
    const digitsOnly = raw.replace(/[^\d+]/g, '');
    const digitCount = digitsOnly.replace(/\D/g, '').length;

    // Only treat as callable phone number if it has 10 to 13 digits (avoids PIN codes like 380054)
    if (digitCount < 10 || digitCount > 13) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, start) });
    }
    segments.push({
      type: 'phone',
      value: raw,
      telHref: `tel:${digitsOnly}`,
    });
    lastIndex = start + raw.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', value: input }];
}
