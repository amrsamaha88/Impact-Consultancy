import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { SourceForm } from "@/components/admin/source-form";

export const metadata: Metadata = { title: "Admin — Add source" };

export default function NewSourcePage() {
  return (
    <div>
      <PageHeader title="Add source" subtitle="Register a new source in the directory." />
      <div className="mx-auto max-w-2xl p-4 sm:p-6">
        <Card>
          <CardContent>
            <SourceForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
