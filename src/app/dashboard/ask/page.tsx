import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { AskChat } from "@/components/ask/ask-chat";

export const metadata: Metadata = { title: "Ask Impact AI" };

export default async function AskPage() {
  const user = await requireUser("/dashboard/ask");
  const history = await prisma.askQuery.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    take: 10,
  });

  const initialHistory = history.flatMap((q) => [
    { role: "user" as const, text: q.question },
    {
      role: "assistant" as const,
      text: q.answer,
      citations: Array.isArray(q.citationsJson)
        ? (q.citationsJson as Array<{ index: number; headline: string; url: string }>)
        : undefined,
    },
  ]);

  return <AskChat initialHistory={initialHistory} />;
}
