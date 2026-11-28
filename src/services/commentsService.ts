/**
 * Community Comments Service
 * Interacts with Supabase 'comments' table with local storage cache fallback.
 */

import { isDemoMode, requireAuthorizedAdmin, supabase } from './supabaseClient';
import { sanitizePlainText, sanitizeTelegramHandle } from '../utils/sanitize';

export interface ResourceComment {
  id: string;
  resource_id: string;
  resource_type: 'news' | 'app' | 'book';
  author_name: string;
  telegram_handle?: string;
  comment_text: string;
  is_approved: boolean;
  likes_count: number;
  created_at: string;
}

const COMMENTS_CACHE_KEY = 'gerdhub_comments_cache_v2';

// Initial seed comments so discussion feels alive out of the box
const DEFAULT_SEED_COMMENTS: ResourceComment[] = [
  {
    id: 'seed-c1',
    resource_id: 'app-ethio-calendar',
    resource_type: 'app',
    author_name: 'Abebe Kebede',
    telegram_handle: '@abe_kebe',
    comment_text: 'Very helpful app for tracking Ethiopian holidays and fasts! Works smoothly offline.',
    is_approved: true,
    likes_count: 7,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'seed-c2',
    resource_id: 'book-amharic-grammar',
    resource_type: 'book',
    author_name: 'Sara Tesfaye',
    telegram_handle: '@sara_t',
    comment_text: 'ይህ የሰዋሰው መጽሐፍ ለተማሪዎች በጣም ጠቃሚ ነው። እናመሰግናለን Gerd Hub!',
    is_approved: true,
    likes_count: 12,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'seed-c3',
    resource_id: 'news-stem-education',
    resource_type: 'news',
    author_name: 'Dawit Mengistu',
    telegram_handle: '@dawit_m',
    comment_text: 'Great article on STEM education in Ethiopia. Will share this with my study group on Telegram.',
    is_approved: true,
    likes_count: 5,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
];

function getCachedComments(): ResourceComment[] {
  try {
    const raw = localStorage.getItem(COMMENTS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse error
  }
  return DEFAULT_SEED_COMMENTS;
}

function saveCachedComments(items: ResourceComment[]): void {
  try {
    localStorage.setItem(COMMENTS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota error
  }
}

export async function fetchResourceComments(
  resourceId: string,
  resourceType: 'news' | 'app' | 'book'
): Promise<ResourceComment[]> {
  const cached = getCachedComments().filter(
    (c) => c.resource_id === resourceId || c.resource_id.includes(resourceId)
  );

  if (!supabase || isDemoMode) {
    return cached;
  }

  try {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('resource_id', resourceId)
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    if (error || !data) {
      return cached;
    }

    const fetched: ResourceComment[] = data.map((d) => {
      const cleanHandle = sanitizeTelegramHandle(d.telegram_handle);
      return {
        id: sanitizePlainText(d.id, 80),
        resource_id: sanitizePlainText(d.resource_id, 80),
        resource_type: d.resource_type || resourceType,
        author_name: sanitizePlainText(d.author_name || 'Supporter', 60) || 'Supporter',
        telegram_handle: cleanHandle ? `@${cleanHandle}` : undefined,
        comment_text: sanitizePlainText(d.comment_text || '', 1000),
        is_approved: d.is_approved ?? true,
        likes_count: typeof d.likes_count === 'number' && Number.isFinite(d.likes_count) ? Math.max(0, d.likes_count) : 0,
        created_at: sanitizePlainText(d.created_at, 60),
      };
    });

    // Merge with local cache
    const existingCache = getCachedComments();
    const otherCache = existingCache.filter((c) => c.resource_id !== resourceId);
    saveCachedComments([...fetched, ...otherCache]);

    return fetched;
  } catch {
    return cached;
  }
}

export async function postResourceComment(payload: {
  resource_id: string;
  resource_type: 'news' | 'app' | 'book';
  author_name: string;
  telegram_handle?: string;
  comment_text: string;
}): Promise<ResourceComment> {
  const cleanAuthor = sanitizePlainText(payload.author_name || 'Anonymous', 60) || 'Anonymous';
  const cleanHandle = sanitizeTelegramHandle(payload.telegram_handle || '');
  const cleanText = sanitizePlainText(payload.comment_text || '', 1000);

  const newComment: ResourceComment = {
    id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    resource_id: sanitizePlainText(payload.resource_id, 80),
    resource_type: payload.resource_type,
    author_name: cleanAuthor,
    telegram_handle: cleanHandle ? `@${cleanHandle}` : undefined,
    comment_text: cleanText,
    is_approved: true,
    likes_count: 0,
    created_at: new Date().toISOString(),
  };

  // Optimistically store in local cache
  const cached = getCachedComments();
  saveCachedComments([newComment, ...cached]);

  if (supabase && !isDemoMode) {
    try {
      await supabase.from('comments').insert({
        id: newComment.id,
        resource_id: newComment.resource_id,
        resource_type: newComment.resource_type,
        author_name: newComment.author_name,
        telegram_handle: newComment.telegram_handle,
        comment_text: newComment.comment_text,
        is_approved: true,
        likes_count: 0,
        created_at: newComment.created_at,
      });
    } catch {
      // Retain optimistic local cache when remote insert is unavailable
    }
  }

  return newComment;
}

export async function likeResourceComment(commentId: string): Promise<number> {
  const cached = getCachedComments();
  let updatedCount = 1;
  const next = cached.map((c) => {
    if (c.id === commentId) {
      updatedCount = (c.likes_count || 0) + 1;
      return { ...c, likes_count: updatedCount };
    }
    return c;
  });
  saveCachedComments(next);

  if (supabase && !isDemoMode) {
    try {
      await supabase
        .from('comments')
        .update({ likes_count: updatedCount })
        .eq('id', commentId);
    } catch {
      // Ignore
    }
  }

  return updatedCount;
}

export async function deleteResourceComment(commentId: string): Promise<void> {
  await requireAuthorizedAdmin();

  const cached = getCachedComments();
  saveCachedComments(cached.filter((c) => c.id !== commentId));

  if (supabase && !isDemoMode) {
    const { error } = await supabase.from('comments').delete().eq('id', commentId);
    if (error) {
      throw new Error(error.message);
    }
  }
}
