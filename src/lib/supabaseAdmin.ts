import { createClient } from "@supabase/supabase-js";

export function supabaseAdmin() {
    const url = "https://nxdlivhhenkugunlzetk.supabase.co";
    const serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im54ZGxpdmhoZW5rdWd1bmx6ZXRrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzYzMjU2MCwiZXhwIjoyMDgzMjA4NTYwfQ.yVtqWnBuuTeUPjbbTf6ulVzOu1vjOONTgjTbGNHLteU";

    if (!url || !serviceKey) {
        throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL");
    }

    return createClient(url, serviceKey, {
        auth: { persistSession: false },
    });
}
