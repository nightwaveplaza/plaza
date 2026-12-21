/**
 * Extracts a download filename from a Content-Disposition header
 */
export function parseContentDispositionFilename(
  header: unknown,
  fallback = 'favorites.csv',
): string {
  if (typeof header !== 'string' || !header) {
    return fallback;
  }

  // Prefer RFC 5987 UTF-8 filename* when present
  const utf8Match = header.match(/filename\*\s*=\s*[^']*'(?:[^']*')?([^;\r\n]+)/i);
  if (utf8Match?.[1]) {
    const raw = utf8Match[1].trim().replace(/^["']|["']$/g, '');
    try {
      const decoded = decodeURIComponent(raw);
      const basename = decoded.split(/[\\/]/).pop()?.trim();
      if (basename) return basename;
    } catch {
      // Fall through to plain filename parameter
    }
  }

  const asciiMatch = header.match(/filename\s*=\s*(?:"([^"]+)"|([^;\r\n]+))/i);
  const rawName = (asciiMatch?.[1] ?? asciiMatch?.[2])?.trim();
  const basename = rawName?.split(/[\\/]/).pop()?.trim();
  return basename || fallback;
}

/**
 * Triggers a browser file download for the given Blob
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
