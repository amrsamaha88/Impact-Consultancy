"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  toggleCompanyMonitoredAction,
  togglePersonMonitoredAction,
} from "@/lib/actions/admin-directory";

export function ToggleCompanyButton({ id, isMonitored }: { id: string; isMonitored: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={pending}
      onClick={() => startTransition(() => toggleCompanyMonitoredAction(id, !isMonitored))}
    >
      {isMonitored ? "Unmonitor" : "Monitor"}
    </Button>
  );
}

export function TogglePersonButton({ id, isMonitored }: { id: string; isMonitored: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={pending}
      onClick={() => startTransition(() => togglePersonMonitoredAction(id, !isMonitored))}
    >
      {isMonitored ? "Unmonitor" : "Monitor"}
    </Button>
  );
}
