/**
 * 覚えておいた読み取り結果が古すぎるか。
 * 読み取った時刻が記録されていない（形の古い控え）ときも古いとみなす。
 */
export function isCachedReadStale(
  readAt: unknown,
  now: number,
  maxAgeSeconds: number
): boolean {
  if (typeof readAt !== "number" || !Number.isFinite(readAt)) return true;
  return now - readAt > maxAgeSeconds * 1000;
}
