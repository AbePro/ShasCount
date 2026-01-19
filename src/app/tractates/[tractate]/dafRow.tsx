"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toggleDafLearned } from "@/app/actions/dafActions";

type DafRowProps = {
    row_id: string;
    learned: boolean;
};

export default function DafRow({ row_id, learned }: DafRowProps) {
    const router = useRouter(); // ✅ define router
    async function handleToggle() {
        await toggleDafLearned(row_id);
        router.refresh();


    }

    return (
        <Button onClick={handleToggle}>
            {learned ? "Unlearn" : "Mark learned"}
        </Button>
    );
}
