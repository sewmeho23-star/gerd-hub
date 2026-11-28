/**
 * Resource Request Service
 * Allows users to request Android apps, books/PDFs, or study guides.
 * Backed by Supabase 'resource_requests' table with localStorage fallback.
 */

import { isDemoMode, requireAuthorizedAdmin, supabase } from './supabaseClient';
import { sanitizePlainText } from '../utils/sanitize';

export interface ResourceRequestItem {
  id: string;
  title: string;
  category: 'app' | 'book' | 'article' | 'other';
  details: string;
  requester_name: string;
  requester_contact?: string;
  status: 'Pending' | 'In Progress' | 'Fulfilled';
  created_at: string;
}

const REQUESTS_CACHE_KEY = 'gerdhub_resource_requests_cache_v1';

const DEFAULT_SEED_REQUESTS: ResourceRequestItem[] = [
  {
    id: 'req-seed-1',
    title: 'Grade 11 Mathematics Ethiopian Student Textbook',
    category: 'book',
    details: 'Need the latest curriculum PDF with answers for regional exam preparation.',
    requester_name: 'Kassahun Belay',
    requester_contact: '@kassa_ethio',
    status: 'Fulfilled',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'req-seed-2',
    title: 'Amharic Voice to Text Keyboard App',
    category: 'app',
    details: 'Looking for a verified offline Android keyboard that supports Amharic dictation.',
    requester_name: 'Hiwot Tadesse',
    requester_contact: '@hiwot_t',
    status: 'In Progress',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'req-seed-3',
    title: 'Afan Oromo - English Dictionary PDF',
    category: 'book',
    details: 'Comprehensive educational vocabulary book for high school students.',
    requester_name: 'Gemechu D.',
    requester_contact: '+251 911 889 000',
    status: 'Pending',
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
];

function getCachedRequests(): ResourceRequestItem[] {
  try {
    const raw = localStorage.getItem(REQUESTS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse error
  }
  return DEFAULT_SEED_REQUESTS;
}

function saveCachedRequests(items: ResourceRequestItem[]): void {
  try {
    localStorage.setItem(REQUESTS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchResourceRequests(): Promise<ResourceRequestItem[]> {
  const cached = getCachedRequests();

  if (!supabase || isDemoMode) {
    return cached;
  }

  try {
    const { data, error } = await supabase
      .from('resource_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) {
      return cached;
    }

    const fetched: ResourceRequestItem[] = data.map((d) => ({
      id: sanitizePlainText(d.id, 80),
      title: sanitizePlainText(d.title, 120),
      category: d.category || 'other',
      details: sanitizePlainText(d.details || '', 600),
      requester_name: sanitizePlainText(d.requester_name || 'Anonymous', 60) || 'Anonymous',
      requester_contact: d.requester_contact ? sanitizePlainText(d.requester_contact, 80) : undefined,
      status: d.status || 'Pending',
      created_at: sanitizePlainText(d.created_at, 60),
    }));

    saveCachedRequests(fetched);
    return fetched;
  } catch {
    return cached;
  }
}

export async function submitResourceRequest(payload: {
  title: string;
  category: 'app' | 'book' | 'article' | 'other';
  details: string;
  requester_name: string;
  requester_contact?: string;
}): Promise<ResourceRequestItem> {
  const cleanTitle = sanitizePlainText(payload.title || '', 120);
  const cleanDetails = sanitizePlainText(payload.details || '', 600);
  const cleanName = sanitizePlainText(payload.requester_name || 'Community Member', 60);
  const cleanContact = sanitizePlainText(payload.requester_contact || '', 80);

  const newRequest: ResourceRequestItem = {
    id: `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title: cleanTitle,
    category: payload.category,
    details: cleanDetails,
    requester_name: cleanName,
    requester_contact: cleanContact || undefined,
    status: 'Pending',
    created_at: new Date().toISOString(),
  };

  const cached = getCachedRequests();
  saveCachedRequests([newRequest, ...cached]);

  if (supabase && !isDemoMode) {
    try {
      await supabase.from('resource_requests').insert({
        id: newRequest.id,
        title: newRequest.title,
        category: newRequest.category,
        details: newRequest.details,
        requester_name: newRequest.requester_name,
        requester_contact: newRequest.requester_contact,
        status: newRequest.status,
        created_at: newRequest.created_at,
      });
    } catch {
      // Retain optimistic local cache when remote insert is unavailable
    }
  }

  return newRequest;
}

export async function updateResourceRequestStatus(
  id: string,
  status: 'Pending' | 'In Progress' | 'Fulfilled'
): Promise<void> {
  await requireAuthorizedAdmin();

  const cached = getCachedRequests();
  const next = cached.map((r) => (r.id === id ? { ...r, status } : r));
  saveCachedRequests(next);

  if (supabase && !isDemoMode) {
    const { error } = await supabase.from('resource_requests').update({ status }).eq('id', id);
    if (error) {
      throw new Error(error.message);
    }
  }
}

export async function deleteResourceRequest(id: string): Promise<void> {
  await requireAuthorizedAdmin();

  const cached = getCachedRequests();
  saveCachedRequests(cached.filter((r) => r.id !== id));

  if (supabase && !isDemoMode) {
    const { error } = await supabase.from('resource_requests').delete().eq('id', id);
    if (error) {
      throw new Error(error.message);
    }
  }
}
