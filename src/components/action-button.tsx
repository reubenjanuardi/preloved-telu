"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/data";

// Tombol satu-klik untuk server action, opsional dengan konfirmasi.
export function ActionButton({
  action,
  confirm,
  children,
  ...props
}: { action: () => Promise<FormState>; confirm?: string } & Omit<React.ComponentProps<typeof Button>, "action">) {
  const [pending, start] = useTransition();
  return (
    <Button
      {...props}
      disabled={pending}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const r = await action();
          if (r?.error) toast.error(r.error);
          else if (r?.ok) toast.success(r.ok);
        });
      }}
    >
      {pending ? "Memproses..." : children}
    </Button>
  );
}
