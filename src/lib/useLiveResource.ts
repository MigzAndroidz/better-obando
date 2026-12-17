import { useEffect, useSyncExternalStore } from 'react';

export type LiveStatus = 'live' | 'stale' | 'fallback';

export interface LiveEntry<T> {
  data: T;
  status: LiveStatus;
  updatedAt: string;
  refreshing: boolean;
  failed: boolean;
}

interface Store<T> {
  entry: LiveEntry<T>;
  listeners: Set<() => void>;
  users: number;
  controller: AbortController | null;
  timeout: number;
  load: ((signal: AbortSignal) => Promise<T>) | null;
}

const stores = new Map<string, Store<unknown>>();

function readCache<T>(key: string): { savedAt: string; data: T } | null {
  try {
    const raw = localStorage.getItem(`obando-live:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: string; data?: T };
    if (!parsed || typeof parsed.savedAt !== 'string' || parsed.data == null) {
      return null;
    }
    return { savedAt: parsed.savedAt, data: parsed.data };
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T, savedAt: string) {
  try {
    localStorage.setItem(
      `obando-live:${key}`,
      JSON.stringify({ savedAt, data })
    );
  } catch {
    // Private mode or a full disk. The page still shows this response.
  }
}

function emit<T>(store: Store<T>) {
  store.listeners.forEach(listener => listener());
}

function getStore<T>(
  key: string,
  fallback: T,
  fallbackUpdatedAt: string
): Store<T> {
  const existing = stores.get(key) as Store<T> | undefined;
  if (existing) return existing;
  const cached = readCache<T>(key);
  const store: Store<T> = {
    entry: {
      data: cached?.data ?? fallback,
      status: cached ? 'stale' : 'fallback',
      updatedAt: cached?.savedAt ?? fallbackUpdatedAt,
      refreshing: true,
      failed: false,
    },
    listeners: new Set(),
    users: 0,
    controller: null,
    timeout: 0,
    load: null,
  };
  stores.set(key, store as Store<unknown>);
  return store;
}

function begin<T>(key: string, store: Store<T>) {
  const load = store.load;
  if (!load) return;
  store.controller?.abort();
  window.clearTimeout(store.timeout);
  const controller = new AbortController();
  store.controller = controller;
  store.timeout = window.setTimeout(() => controller.abort(), 12000);
  store.entry = { ...store.entry, refreshing: true };
  emit(store);

  load(controller.signal)
    .then(data => {
      if (store.controller !== controller) return;
      const savedAt = new Date().toISOString();
      writeCache(key, data, savedAt);
      store.entry = {
        data,
        status: 'live',
        updatedAt: savedAt,
        refreshing: false,
        failed: false,
      };
      emit(store);
    })
    .catch(() => {
      if (store.controller !== controller) return;
      const cached = readCache<T>(key);
      if (cached) {
        store.entry = {
          data: cached.data,
          status: 'stale',
          updatedAt: cached.savedAt,
          refreshing: false,
          failed: true,
        };
      } else {
        store.entry = {
          ...store.entry,
          refreshing: false,
          failed: true,
          status: 'fallback',
        };
      }
      emit(store);
    })
    .finally(() => {
      if (store.controller === controller) {
        window.clearTimeout(store.timeout);
      }
    });
}

export function retryLive(key: string) {
  const store = stores.get(key);
  if (!store || store.users === 0) return;
  store.entry = { ...store.entry, failed: false, refreshing: true };
  emit(store);
  begin(key, store);
}

export function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  return fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  }).then(response => {
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }
    return response.json() as Promise<unknown>;
  });
}

export function useLiveResource<T>(options: {
  cacheKey: string;
  fallback: T;
  fallbackUpdatedAt: string;
  load: (signal: AbortSignal) => Promise<T>;
}): LiveEntry<T> {
  const { cacheKey, fallback, fallbackUpdatedAt, load } = options;
  const store = getStore(cacheKey, fallback, fallbackUpdatedAt);

  const entry = useSyncExternalStore(
    listener => {
      store.listeners.add(listener);
      return () => {
        store.listeners.delete(listener);
      };
    },
    () => store.entry,
    () => store.entry
  );

  useEffect(() => {
    const current = stores.get(cacheKey) as Store<T> | undefined;
    if (!current) return;
    current.load = load;
    current.users += 1;
    if (current.entry.status !== 'live') begin(cacheKey, current);
    return () => {
      current.users -= 1;
      if (current.users === 0 && current.entry.status !== 'live') {
        current.controller?.abort();
        current.controller = null;
        window.clearTimeout(current.timeout);
      }
    };
  }, [cacheKey, load]);

  return entry;
}
