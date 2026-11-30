import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { ANJO_DATA_REVALIDATE_SECONDS } from "../shared/read-bill-data";
import { isCachedReadStale } from "../shared/utils/cache-freshness";

/**
 * 公開中の議案をしばらく覚えておく。
 * unstable_cache は期限切れの直後の1回に古い控えを返して裏で読み直すため、
 * SQLで書きかえた直後に古い画面が出ていた。控えが期限を過ぎていたら、
 * その場でDBを読み直して新しい内容を返す（読み直しに失敗したら控えを返す）。
 */
export function freshCache<Args extends unknown[], T>(
  read: (...args: Args) => Promise<T>,
  keyParts: string[]
): (...args: Args) => Promise<T> {
  const cached = unstable_cache(
    async (...args: Args) => ({
      data: await read(...args),
      readAt: Date.now(),
    }),
    keyParts,
    { revalidate: ANJO_DATA_REVALIDATE_SECONDS, tags: [CACHE_TAGS.BILLS] }
  );
  return async (...args: Args) => {
    const hit = await cached(...args);
    if (
      !isCachedReadStale(hit.readAt, Date.now(), ANJO_DATA_REVALIDATE_SECONDS)
    ) {
      return hit.data;
    }
    try {
      return await read(...args);
    } catch {
      return hit.data;
    }
  };
}
