import { Label } from "@/components/ui/label";

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export const selectClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-base sm:h-8 sm:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
