import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// Supabase connection values supplied for this public GitHub Pages application.
const SUPABASE_URL = 'https://whnplqfcfgececzwgvtx.supabase.co/rest/v1/';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_2Qr6-sCsRu9h1FRznoHDSQ_xulDKdSK';

// The SDK needs the project origin; the REST endpoint remains declared above for clarity.
const SUPABASE_PROJECT_URL = new URL(SUPABASE_URL).origin;

export const SCHOOL_NAME = 'THPT Bùi Thị Xuân';

export const supabase = createClient(SUPABASE_PROJECT_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
    }
});

/** Fetch notices with the optional class and calendar-date filters. */
export async function getNotices({ classId = '', date = 'latest' } = {}) {
    let query = supabase
        .from('notices')
        .select('id, title, content, class_id, author, created_at')
        .order('created_at', { ascending: false });

    if (classId) {
        query = query.eq('class_id', classId);
    }

    if (date !== 'latest') {
        const [day, month, year] = date.split('/');
        const start = new Date(`${year}-${month}-${day}T00:00:00`).toISOString();
        const end = new Date(`${year}-${month}-${day}T23:59:59.999`).toISOString();
        query = query.gte('created_at', start).lte('created_at', end);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data;
}

/** Create the fixed first-login profile if the authenticated user has none. */
export async function ensureProfile(user) {
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

    if (profileError) {
        throw profileError;
    }

    if (profile) {
        return profile;
    }

    const { data, error } = await supabase
        .from('profiles')
        .insert({
            id: user.id,
            username: null,
            display_name: null,
            school: SCHOOL_NAME,
            avatar_url: user.user_metadata?.avatar_url ?? null,
            role: 'student',
            created_at: new Date().toISOString()
        })
        .select('id')
        .single();

    // A second browser tab can create the same profile first; that is safe.
    if (error && error.code !== '23505') {
        throw error;
    }

    return data;
}

/** Return the profile data needed by the onboarding screen. */
export async function getProfile(userId) {
    const { data, error } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data;
}

/** Check for an existing username before attempting the protected update. */
export async function isUsernameAvailable(username) {
    const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return !data;
}

/** Update only username; profile ownership must also be enforced by an RLS policy. */
export async function updateUsername(user, username) {
    const { error } = await supabase
        .from('profiles')
        .update({ username })
        .eq('id', user.id);

    if (error) {
        throw error;
    }

}
