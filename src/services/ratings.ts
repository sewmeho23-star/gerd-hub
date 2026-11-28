import { getDefaultRating, RatingSummary } from '../utils/seo';
import { isDemoMode, supabase } from './supabaseClient';

export type RateableKind = 'app' | 'book' | 'news';

interface StoredRatingEntry {
  sumDelta: number;
  countDelta: number;
  userRating: number | null;
}

type StoredRatingMap = Record<string, StoredRatingEntry>;

const RATINGS_STORAGE_KEY = 'gerd_hub_ratings_v1';

function readStoredMap(): StoredRatingMap {
  try {
    const raw = localStorage.getItem(RATINGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredRatingMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoredMap(map: StoredRatingMap): void {
  try {
    localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getItemRatingSummary(kind: RateableKind, id: string): RatingSummary {
  const base = getDefaultRating(kind, id);
  const key = `${kind}:${id}`;
  const stored = readStoredMap()[key];
  if (!stored || typeof stored !== 'object') return base;

  const safeCountDelta = Number.isFinite(Number(stored.countDelta)) ? Math.max(0, Math.floor(Number(stored.countDelta))) : 0;
  const safeSumDelta = Number.isFinite(Number(stored.sumDelta)) ? Number(stored.sumDelta) : 0;
  const safeUserRating =
    stored.userRating !== null && Number.isFinite(Number(stored.userRating))
      ? Math.min(5, Math.max(1, Math.round(Number(stored.userRating))))
      : null;

  const totalCount = Math.max(1, base.count + safeCountDelta);
  const totalPoints = base.average * base.count + safeSumDelta;
  const rawAvg = totalPoints / totalCount;
  const average = Number(
    Math.min(5, Math.max(1, Number.isFinite(rawAvg) ? rawAvg : base.average)).toFixed(1)
  );
  return {
    average,
    count: totalCount,
    userRating: safeUserRating,
  };
}

export async function submitItemRating(
  kind: RateableKind,
  id: string,
  stars: number
): Promise<RatingSummary> {
  const safeStars = Number.isFinite(stars) ? stars : 5;
  const clamped = Math.min(5, Math.max(1, Math.round(safeStars)));
  const map = readStoredMap();
  const key = `${kind}:${id}`;
  const rawPrev = map[key];
  const prev = {
    sumDelta: rawPrev && Number.isFinite(Number(rawPrev.sumDelta)) ? Number(rawPrev.sumDelta) : 0,
    countDelta: rawPrev && Number.isFinite(Number(rawPrev.countDelta)) ? Math.max(0, Math.floor(Number(rawPrev.countDelta))) : 0,
    userRating:
      rawPrev && rawPrev.userRating !== null && Number.isFinite(Number(rawPrev.userRating))
        ? Math.min(5, Math.max(1, Math.round(Number(rawPrev.userRating))))
        : null,
  };

  let nextSumDelta = prev.sumDelta;
  let nextCountDelta = prev.countDelta;
  if (prev.userRating !== null) {
    nextSumDelta += clamped - prev.userRating;
  } else {
    nextSumDelta += clamped;
    nextCountDelta += 1;
  }

  map[key] = {
    sumDelta: nextSumDelta,
    countDelta: nextCountDelta,
    userRating: clamped,
  };
  writeStoredMap(map);

  const summary = getItemRatingSummary(kind, id);

  if (!isDemoMode && supabase) {
    // Best-effort sync if an optional item_ratings table exists in Supabase
    try {
      await supabase.from('item_ratings').insert({
        item_type: kind,
        item_id: id,
        stars: clamped,
        created_at: new Date().toISOString(),
      });
    } catch {
      // Non-fatal when optional Supabase ratings table has not been provisioned yet
    }
  }

  return summary;
}
