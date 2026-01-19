import { createClient } from "@supabase/supabase-js";

export function supabaseServer() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

    if (!url || !key) {
        throw new Error("Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env.local");
    }

    return createClient(url, key, {
        auth: { persistSession: false },
    });
}
