import type { FormState } from "@/lib/data";

export function FormMessage({ state }: { state: FormState }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p role={state.error ? "alert" : "status"} className={state.error ? "text-sm text-destructive" : "text-sm text-green-700"}>
      {state.error ?? state.ok}
    </p>
  );
}
