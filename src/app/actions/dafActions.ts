"use server";

import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function toggleDafLearned(rowId: string) {
    const supabase = supabaseAdmin();

    console.log("[toggleDafLearned] input:", { rowId });

    // 1) PROVE the row exists (no .single)
    const { data: rows, error: selErr } = await supabase
        .from("dafim_progress")
        .select("row_id, learned, learned_at")
        .eq("row_id", rowId);

    if (selErr) throw new Error(`SELECT failed: ${selErr.message}`);

    console.log("[toggleDafLearned] preselect count:", rows?.length ?? 0);
    console.log("[toggleDafLearned] preselect sample:", rows?.slice(0, 3));

    if (!rows || rows.length === 0) {
        throw new Error(`Row not found in dafim_progress for row_id=${rowId}`);
    }
    if (rows.length > 1) {
        throw new Error(`Duplicate row_id found (${rows.length}). row_id must be unique.`);
    }

    const current = rows[0];
    const newValue = !current.learned;

    // 2) UPDATE + return updated row
    const { data: updatedRows, error: updErr } = await supabase
        .from("dafim_progress")
        .update({ learned: newValue })
        .eq("row_id", rowId)
        .select("row_id, learned, learned_at");

    if (updErr) throw new Error(`UPDATE failed: ${updErr.message}`);

    console.log("[toggleDafLearned] update returned:", updatedRows);

    // If this is [], then the API role couldn't update (or row_id mismatch somehow)
    if (!updatedRows || updatedRows.length === 0) {
        throw new Error(
            `UPDATE matched 0 rows. This usually means UPDATE permission/policy is blocking the role used by supabaseServer().`
        );
    }

    return updatedRows[0];
}
