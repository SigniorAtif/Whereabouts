"use client";

import { useMemo, useState, type ReactNode } from "react";
import { DayList, DaySkeleton } from "@/components/app/DayList";
import { Button, ErrorText, inputClass } from "@/components/ui/Button";
import { IconCheck, IconCopy } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/Segmented";
import { rollFromEmail } from "@/lib/kiit";
import { useApp } from "@/lib/store/context";
import { SAMPLE_TIMETABLE } from "@/lib/store/demo-seed";
import { LLM_PROMPT, parsePasted } from "@/lib/timetable/paste";
import { DAYS, type Slot, type Timetable } from "@/lib/timetable/types";
import { forgetKaya, hasRememberedKaya, recallKaya, rememberKaya } from "@/lib/vault";

type Tab = "kaya" | "paste";

/** The import, a day at a time, in the same list the Week tab uses. */
function Preview({ slots }: { slots: Slot[] }) {
  const [day, setDay] = useState(() => Math.min(5, ...slots.map((s) => s.day)));
  return (
    <div className="flex flex-col gap-3">
      <Segmented label="Day" value={day} onChange={setDay} options={DAYS.slice(0, 6).map((d, i) => ({ value: i, label: d }))} />
      <DayList slots={slots} day={day} at={null} />
    </div>
  );
}

export function ImportPanel({ onSaved }: { onSaved: () => void }) {
  const { store, reload, data } = useApp();
  const [tab, setTab] = useState<Tab>("kaya");
  const [roll, setRoll] = useState(() => rollFromEmail(data.email));
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [saved, setSaved] = useState(hasRememberedKaya);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<Timetable | null>(null);

  const parsed = useMemo(() => (pasted.trim() ? parsePasted(pasted) : null), [pasted]);

  const runKaya = async (creds?: { username: string; password: string }) => {
    setBusy(true);
    setError(null);
    try {
      const body = creds ?? { username: roll.trim(), password };
      const res = await fetch("/api/kaya", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed.");
      if (remember && !creds) await rememberKaya(body.username, body.password);
      setPassword("");
      setResult({ term: data.term, source: "kaya", slots: data.slots, updatedAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  };

  const save = async (t: Timetable) => {
    setBusy(true);
    try {
      await store.saveTimetable(t);
      await reload();
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  if (busy && !result)
    return (
      <div className="flex flex-col gap-4" role="status">
        <div>
          <h2 className="text-title font-bold">Reading Kaya…</h2>
          <p className="text-sub text-muted">Your week shows up here.</p>
        </div>
        <Segmented label="Day" value={null} onChange={() => undefined} options={DAYS.slice(0, 6).map((d, i) => ({ value: i, label: d }))} />
        <DaySkeleton n={4} />
      </div>
    );

  if (result) {
    return (
      <div className="rise flex flex-col gap-4">
        <div>
          <h2 className="text-title font-bold">Does this look right?</h2>
          <p className="text-sub text-muted">
            {result.term ?? "Your timetable"}, {result.slots.length} periods
          </p>
        </div>
        <Preview slots={result.slots} />
        <ErrorText>{error}</ErrorText>
        <div className="flex gap-2">
          <Button kind="quiet" onClick={() => setResult(null)}>
            Back
          </Button>
          <Button className="flex-1" disabled={busy} onClick={() => save(result)}>
            {busy ? "Saving…" : "Save it"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label="Import from"
        value={tab}
        onChange={(t) => {
          setTab(t);
          setError(null);
        }}
        options={[
          { value: "kaya", label: "Kaya" },
          { value: "paste", label: "Screenshot" },
        ]}
      />

      {tab === "kaya" ? (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void runKaya();
          }}
        >
          {saved && (
            <div className="flex flex-col gap-2 rounded-3xl bg-sunken p-4">
              <p className="text-sub">Your Kaya login is saved on this device.</p>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={busy}
                  onClick={async () => {
                    const c = await recallKaya();
                    if (c) void runKaya(c);
                    else setSaved(false);
                  }}
                >
                  Refresh
                </Button>
                <Button
                  kind="bare"
                  onClick={() => {
                    forgetKaya();
                    setSaved(false);
                  }}
                >
                  Forget
                </Button>
              </div>
            </div>
          )}
          <label className="flex flex-col gap-1.5 text-sub font-semibold">
            Roll number
            <input className={`${inputClass} font-normal`} inputMode="numeric" autoComplete="username" value={roll} onChange={(e) => setRoll(e.target.value)} required />
          </label>
          <label className="flex flex-col gap-1.5 text-sub font-semibold">
            Kaya password
            <input className={`${inputClass} font-normal`} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sub">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-6 accent-(--fg)" />
            Remember on this device, encrypted
          </label>
          <ErrorText>{error}</ErrorText>
          <Button type="submit" className="min-h-14" disabled={busy}>
            Import from Kaya
          </Button>
          <p className="text-sub text-muted">
            Your login is used once to read your timetable, then forgotten. Only the timetable is saved. Teachers&apos; phone numbers on
            that page are never read.
          </p>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <ol className="flex flex-col gap-3">
            <PasteStep n={1}>Screenshot your timetable.</PasteStep>
            <PasteStep n={2}>
              Give it to ChatGPT, Gemini or Claude with this prompt.
              <Button
                kind="quiet"
                className="mt-2 w-full"
                onClick={async () => {
                  await navigator.clipboard.writeText(LLM_PROMPT);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <IconCheck size={20} /> : <IconCopy size={20} />} {copied ? "Copied" : "Copy the prompt"}
              </Button>
            </PasteStep>
            <PasteStep n={3}>Paste the whole reply here.</PasteStep>
          </ol>
          <textarea
            className={`${inputClass} h-32 resize-none py-3`}
            aria-label="The AI's reply"
            placeholder="Paste the reply"
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
          />
          {parsed && (
            <div className="text-sub">
              {parsed.slots.length > 0 && <b className="text-free-fg">{parsed.slots.length} periods read. </b>}
              {parsed.errors.slice(0, 3).map((e) => (
                <p key={e} className="text-muted">
                  {e}
                </p>
              ))}
            </div>
          )}
          <ErrorText>{error}</ErrorText>
          <Button
            className="min-h-14"
            disabled={!parsed || parsed.slots.length === 0}
            onClick={() => parsed && setResult({ source: "paste", slots: parsed.slots, updatedAt: new Date().toISOString() })}
          >
            Check it
          </Button>
        </div>
      )}

      {store.mode === "demo" && (
        <Button kind="quiet" onClick={() => setResult({ ...SAMPLE_TIMETABLE(), updatedAt: new Date().toISOString() })}>
          Demo: use a sample timetable
        </Button>
      )}
    </div>
  );
}

function PasteStep({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-sub font-bold">{n}</span>
      <div className="min-w-0 flex-1 pt-1">{children}</div>
    </li>
  );
}
