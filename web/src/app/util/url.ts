export function removeQuery(url: string): string {
  return url.split(/[?#]/)[0] ?? '';
}
