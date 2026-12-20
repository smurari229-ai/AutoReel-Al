export async function readApiJson<T = Record<string, unknown>>(response: Response): Promise<T> {
  const raw = await response.text();
  let data: unknown;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    const preview = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    throw new Error(
      `Server returned a non-JSON response (HTTP ${response.status}). ${preview || 'Please check the deployment and function logs.'}`
    );
  }

  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error?: unknown }).error || '')
        : '';
    throw new Error(message || `Request failed (HTTP ${response.status}).`);
  }

  return data as T;
}
