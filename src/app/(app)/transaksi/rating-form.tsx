"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/data";

// UC-10 beriRating(): 1-5 bintang + ulasan opsional.
export function RatingForm({ action }: { action: (s: FormState, fd: FormData) => Promise<FormState> }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-2 border-t pt-2">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm font-medium">Beri rating penjual</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="flex size-11 cursor-pointer items-center justify-center rounded-lg border hover:bg-muted active:bg-muted sm:size-9 has-checked:border-yellow-500 has-checked:bg-yellow-100 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
            <input type="radio" name="nilai" value={n} required className="sr-only" />
            {n}★
          </label>
        ))}
      </fieldset>
      <Textarea name="ulasan" placeholder="Ulasan (opsional)" maxLength={500} rows={2} />
      <FormMessage state={state} />
      <SubmitButton className="justify-self-start">Kirim Rating</SubmitButton>
    </form>
  );
}
