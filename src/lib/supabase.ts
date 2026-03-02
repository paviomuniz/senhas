import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Custom storage adapter for chrome.storage.local
const chromeStorageAdapter = {
    getItem: (key: string) => {
        return new Promise<string | null>((resolve) => {
            chrome.storage.local.get([key], (result: { [key: string]: any }) => {
                resolve(result[key] || null);
            });
        });
    },
    setItem: (key: string, value: string) => {
        return new Promise<void>((resolve) => {
            chrome.storage.local.set({ [key]: value }, () => {
                resolve();
            });
        });
    },
    removeItem: (key: string) => {
        return new Promise<void>((resolve) => {
            chrome.storage.local.remove([key], () => {
                resolve();
            });
        });
    },
};

let supabaseInstance: SupabaseClient | null = null;

export const getSupabase = async (): Promise<SupabaseClient | null> => {
    if (supabaseInstance) return supabaseInstance;

    const config = await getSupabaseConfig();
    if (!config.url || !config.anonKey) return null;

    supabaseInstance = createClient(config.url, config.anonKey, {
        auth: {
            storage: chromeStorageAdapter,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false,
        },
    });

    return supabaseInstance;
};

export const getSupabaseConfig = (): Promise<{ url: string | null; anonKey: string | null }> => {
    return new Promise((resolve) => {
        chrome.storage.local.get(['supabase_url', 'supabase_anon_key'], (result: { [key: string]: any }) => {
            resolve({
                url: (result.supabase_url as string) || null,
                anonKey: (result.supabase_anon_key as string) || null,
            });
        });
    });
};

export const setSupabaseConfig = async (url: string, anonKey: string): Promise<boolean> => {
    return new Promise((resolve) => {
        chrome.storage.local.set({ supabase_url: url, supabase_anon_key: anonKey }, () => {
            supabaseInstance = null; // Reset instance to force re-initialization
            resolve(true);
        });
    });
};

// For backward compatibility and immediate use in components that don't need async init
// Note: This will be null initially until getSupabase is called
export let supabase: SupabaseClient;
getSupabase().then(client => {
    if (client) supabase = client;
});
