"use client";

import { useState, useTransition } from "react";
import { Check, X, Pencil } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea, Input } from "@/components/ui/input";
import { Badge, ImpactScoreBadge } from "@/components/ui/badge";
import {
  approveStoryAction,
  rejectStoryAction,
  updateStoryContentAction,
} from "@/lib/actions/admin-stories";

export interface ReviewableStory {
  id: string;
  slug: string;
  headline: string;
  dek: string | null;
  whatHappened: string | null;
  whyItMatters: string | null;
  egyptImpact: string | null;
  businessImpact: string | null;
  bottomLine: string | null;
  status: string;
  sourceCount: number;
  egyptImpactScore: number | null;
  rejectionReason: string | null;
}

export function StoryReviewCard({ story }: { story: ReviewableStory }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [fields, setFields] = useState({
    headline: story.headline,
    dek: story.dek ?? "",
    whatHappened: story.whatHappened ?? "",
    whyItMatters: story.whyItMatters ?? "",
    egyptImpact: story.egyptImpact ?? "",
    businessImpact: story.businessImpact ?? "",
    bottomLine: story.bottomLine ?? "",
  });

  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {editing ? (
              <Input
                value={fields.headline}
                onChange={(e) => setFields((f) => ({ ...f, headline: e.target.value }))}
                className="mb-2 font-display text-base font-semibold"
              />
            ) : (
              <h3 className="font-display text-base font-semibold text-text-primary">
                {story.headline}
              </h3>
            )}
            <div className="mt-1 flex items-center gap-2 text-xs text-text-muted">
              <Badge tone="neutral">{story.status.replace(/_/g, " ")}</Badge>
              <span>{story.sourceCount} sources</span>
            </div>
          </div>
          {story.egyptImpactScore != null ? (
            <ImpactScoreBadge score={story.egyptImpactScore} size="sm" />
          ) : null}
        </div>

        {story.rejectionReason ? (
          <p className="mt-2 rounded-md bg-risk-100 p-2 text-xs text-risk-700">
            {story.rejectionReason}
          </p>
        ) : null}

        {editing ? (
          <div className="mt-3 space-y-2">
            {(
              [
                ["dek", "Dek"],
                ["whatHappened", "What happened"],
                ["whyItMatters", "Why it matters"],
                ["egyptImpact", "Egypt impact"],
                ["businessImpact", "Business impact"],
                ["bottomLine", "Bottom line"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="text-xs font-medium text-text-secondary">{label}</label>
                <Textarea
                  rows={key === "dek" || key === "bottomLine" ? 2 : 3}
                  value={fields[key]}
                  onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 line-clamp-3 text-sm text-text-secondary">{story.whatHappened}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {story.status === "PENDING_REVIEW" ? (
            <>
              <Button
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    if (editing) {
                      await updateStoryContentAction(story.id, fields);
                    }
                    await approveStoryAction(story.id);
                  })
                }
              >
                <Check className="h-4 w-4" />
                Approve &amp; publish
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={pending}
                onClick={() =>
                  startTransition(() =>
                    rejectStoryAction(story.id, "Rejected during admin review.")
                  )
                }
              >
                <X className="h-4 w-4" />
                Reject
              </Button>
            </>
          ) : null}
          <Button
            size="sm"
            variant="secondary"
            disabled={pending}
            onClick={() => {
              if (editing) {
                startTransition(() => updateStoryContentAction(story.id, fields));
              }
              setEditing((e) => !e);
            }}
          >
            <Pencil className="h-4 w-4" />
            {editing ? "Save edits" : "Edit"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
