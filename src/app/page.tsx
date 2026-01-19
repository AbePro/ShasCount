import Link from "next/link";
import { supabaseServer } from "@/lib/supabaseServer";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

async function getTractates() {
  const supabase = supabaseServer();

  // Get unique tractates
  const { data, error } = await supabase
    .from("tractate_progress")
    .select("*")


  console.log("TRACTATES DATA:", data);


  if (error) throw new Error(error.message);
  return data;

  // unique in JS (Supabase doesn't do distinct well via the client)

}

export default async function HomePage() {
  const tractates = await getTractates();

  console.log("TRACTATES DATA number  2:", tractates);


  return (
    <main className="mx-auto max-w-6xl p-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        <div>
          <h2 className="mb-4 text-lg font-semibold">Shas</h2>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Scheduled to finish shas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Static for now</div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Current mesechta</h2>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Scheduled to finish current messechta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Static for now</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tractates grid */}
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold">Tractates</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tractates.map((t) => (
            <Link
              key={t.sort_index}
              href={`/tractates/${t.sort_index}`}
              className="block"
            >
              <Card className="transition hover:shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{t.tractate}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    %
                    {t.
                      pct_learned
                    }
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </main>

  );
}

