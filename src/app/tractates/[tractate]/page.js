

import { supabaseServer } from "@/lib/supabaseServer";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import DafRow from "./dafRow";


/**
 * Given a tractate sortIndex (from URL like /tractates/1),
 * return the tractate info + all dafim for that tractate.
 */
async function getDafimBySortIndex(sortIndex) {
    const supabase = supabaseServer();

    const idx = Number(sortIndex);
    if (!Number.isInteger(idx) || idx <= 0) {
        throw new Error(`Invalid sortIndex: ${sortIndex}`);
    }

    // 1️⃣ Resolve sort_index → tractate name
    const { data: tractateRow, error: tractateErr } = await supabase
        .from("tractate_progress")
        .select("tractate, sort_index, total_dafim, learned_dafim, remaining_dafim, pct_learned")
        .eq("sort_index", idx)
        .single();

    if (tractateErr) {
        throw new Error(`Tractate query failed: ${tractateErr.message}`);
    }


    // 2️⃣ Fetch all dafim for that tractate
    const { data: dafim, error: dafimErr } = await supabase
        .from("dafim_progress")
        .select("row_id, daf_number, learned, learned_at, scheduled_today")
        .eq("tractate", tractateRow.tractate)
        .order("daf_number", { ascending: true });

    if (dafimErr) {
        throw new Error(dafimErr.message);
    }

    return {
        tractate: tractateRow,
        dafim,
    };
}

export default async function TractatePage(props) {
    // ✅ unwrap params Promise
    const params = await props.params;
    const sortIndex = params.tractate;

    const { tractate, dafim } = await getDafimBySortIndex(sortIndex);






    return (
        <main className="mx-auto max-w-5xl p-4">
            {/* Top bar */}
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">

                    <h1 className="text-2xl font-bold">{tractate.tractate}</h1>

                </div>

                <Badge variant={tractate.remaining_dafim === 0 ? "default" : "outline"}>
                    {tractate.remaining_dafim === 0 ? "Completed" : "In progress"}
                </Badge>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-2xl font-bold">Total dafim</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-lg font-medium">{tractate.total_dafim}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Learned</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{tractate.learned_dafim}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Remaining</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{tractate.remaining_dafim}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">% Learned</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {Number(tractate.pct_learned ?? 0).toFixed(2)}%
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Separator className="my-6" />

            {/* Dafim list */}
            <div className="space-y-3">


                <Card className="overflow-hidden">
                    <CardContent className="p-0">
                        {dafim.map((d, i) => (
                            <div
                                key={`${d.daf_number}-${i}`}
                                className={d.learned ? "bg-green-100" : ""}
                            >

                                <div className="flex items-center justify-between px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-20 font-semibold">Daf {d.daf_number}</div>

                                        {d.learned ? (
                                            <Badge>Learned</Badge>
                                        ) : (
                                            <Badge variant="outline">Not learned</Badge>
                                        )}

                                        {d.scheduled_today ? (
                                            <Badge variant="secondary">Scheduled today</Badge>
                                        ) : null}
                                    </div>


                                    <div className="flex items-center gap-3">


                                        <DafRow
                                            learned={d.learned}
                                            row_id={d.row_id}
                                        />
                                    </div>
                                </div>

                                {i !== dafim.length - 1 ? (
                                    <Separator className="bg-border" />
                                ) : null}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
