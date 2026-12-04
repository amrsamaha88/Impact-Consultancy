"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleUserActiveAction, setUserRoleAction } from "@/lib/actions/admin-users";

export function UserRowActions({
  userId,
  isActive,
  role,
  isSelf,
}: {
  userId: string;
  isActive: boolean;
  role: "USER" | "ADMIN";
  isSelf: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <select
        defaultValue={role}
        disabled={pending || isSelf}
        onChange={(e) =>
          startTransition(() => setUserRoleAction(userId, e.target.value as "USER" | "ADMIN"))
        }
        className="h-8 rounded-md border border-border bg-paper-raised px-2 text-xs"
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
      </select>
      <Button
        size="sm"
        variant={isActive ? "danger" : "secondary"}
        disabled={pending || isSelf}
        onClick={() => startTransition(() => toggleUserActiveAction(userId, !isActive))}
      >
        {isActive ? "Deactivate" : "Activate"}
      </Button>
    </div>
  );
}
