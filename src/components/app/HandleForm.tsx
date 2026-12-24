"use client";

import { useState } from "react";
import { Button, ErrorText, inputClass } from "@/components/ui/Button";
import { IconShuffle } from "@/components/ui/icons";
import { cleanTag, randomTag, validateName, validateTag } from "@/lib/handle";
import { useApp } from "@/lib/store/context";
import type { Profile } from "@/lib/store/types";

export function HandleForm({ initial, submitLabel, onDone }: { initial?: Profile | null; submitLabel: string; onDone: () => void }) {
  const { store, reload } = useApp();
  const [name, setName] = useState(initial?.name ?? "");
  const [tag, setTag] = useState(initial?.tag ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shownTag = tag || "····";

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const t = tag || randomTag();
        const bad = validateName(name) ?? validateTag(t);
        if (bad) return setError(bad);
        setBusy(true);
        setError(null);
        try {
          await store.claimHandle(name, t);
          await reload();
          onDone();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not save.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="rounded-3xl bg-accent px-5 py-6 text-center text-hero font-extrabold tracking-[-0.02em] break-words text-on-fill">
        {name.trim() || "Your name"}
        <span className="font-semibold opacity-70">#{shownTag}</span>
      </p>
      <label className="flex flex-col gap-1.5 text-sub font-semibold">
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} autoComplete="nickname" autoCapitalize="words" enterKeyHint="next" className={`${inputClass} font-normal`} />
      </label>
      <div className="flex items-end gap-2">
        <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sub font-semibold">
          Tag
          <input
            value={tag}
            onChange={(e) => setTag(cleanTag(e.target.value).replace(/[^A-Z0-9]/g, "").slice(0, 4))}
            placeholder="Random"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className={`${inputClass} font-normal`}
          />
        </label>
        <Button kind="quiet" className="px-4" onClick={() => setTag(randomTag())}>
          <IconShuffle size={20} /> Shuffle
        </Button>
      </div>
      <p className="text-sub text-muted">Friends add you with this. The tag is any 4 letters or numbers.</p>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" className="min-h-14" disabled={busy || !name.trim()}>
        {busy ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
