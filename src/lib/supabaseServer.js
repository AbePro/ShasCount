import { createClient } from "@supabase/supabase-js";

export function supabaseServer() {
    const url = "https://nxdlivhhenkugunlzetk.supabase.co";
    const key = "sb_publishable_jGWjq-JXEHXqt2522Yq3GQ_PZBARnL1";

    if (!url || !key) {
        throw new Error("Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env.local");
    }

    return createClient(url, key, {
        auth: { persistSession: false },
    });
}
