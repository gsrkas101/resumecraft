/** Turn a display name into a filename stem, keeping letters/digits from any script ("José García" → "José-García"). */
export function fileStem(name: string, fallback: string): string {
  const stem = name
    .replace(/[^\p{L}\p{M}\p{N}_\- ]+/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  return stem || fallback;
}

/** Hand a generated file to the browser as a download. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
