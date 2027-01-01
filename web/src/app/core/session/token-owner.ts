export function tokenOwner(token: string): string | null {
  try {
    const payload = token.split('.')[1]!.replaceAll('-', '+').replaceAll('_', '/');
    const { sub } = JSON.parse(atob(payload)) as { sub?: string };
    return sub ?? null;
  } catch {
    return null;
  }
}
