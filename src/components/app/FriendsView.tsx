"use client";

import { useState } from "react";
import { Button, ErrorText, inputClass } from "@/components/ui/Button";
import { IconCheck, IconClose, IconCopy, IconPlus, IconShare } from "@/components/ui/icons";
import { Avatar, Handle, PersonRow, SectionTitle } from "@/components/ui/Person";
import { Sheet } from "@/components/ui/Sheet";
import { Fill, Reveal, SkeletonRows } from "@/components/ui/Skeleton";
import { formatHandle, parseHandle } from "@/lib/handle";
import { statusText } from "@/lib/status-text";
import { useApp } from "@/lib/store/context";
import type { Group } from "@/lib/store/types";
import { useUi } from "@/lib/ui-context";
import { useAction } from "@/lib/use-action";

export function ShareId() {
  const { data } = useApp();
  const [copied, setCopied] = useState(false);
  const me = data.me;
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const share = async () => {
    if (!me) return;
    const text = `Add me on Whereabouts: ${formatHandle(me)}`;
    if (navigator.share) await navigator.share({ text, url: window.location.origin }).catch(() => undefined);
    else await copy(`${text} ${window.location.origin}`);
  };
  return (
    <section className="rounded-3xl bg-accent p-5 text-on-fill">
      <h2 className="text-sub font-semibold">Your ID</h2>
      <p className="text-hero font-extrabold tracking-[-0.02em] break-words">
        <Fill ready={!!me} w="12rem">
          {me && (
            <>
              {me.name}
              <span className="font-semibold opacity-70">#{me.tag}</span>
            </>
          )}
        </Fill>
      </p>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={share} disabled={!me} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-on-fill font-semibold text-[#fcfdfc] active:scale-[0.98]">
          <IconShare size={20} /> Share
        </button>
        <button
          type="button"
          onClick={() => me && copy(formatHandle(me))}
          disabled={!me}
          aria-live="polite"
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-on-fill/12 font-semibold active:scale-[0.98]"
        >
          {copied ? <IconCheck size={20} /> : <IconCopy size={20} />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}

function AddFriend() {
  const { store, reload } = useApp();
  const [value, setValue] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const { busy, error, run } = useAction();
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(null);
        void run(async () => {
          const parsed = parseHandle(value);
          if (!parsed) throw new Error("IDs look like Name#TAG, for example Java Guru#OOPJ.");
          const r = await store.sendRequest(parsed.name, parsed.tag);
          setSent(
            r === "accepted"
              ? `You and ${parsed.name} are now friends.`
              : r === "already-friends"
                ? `You and ${parsed.name} are already friends.`
                : `Request sent to ${formatHandle(parsed)}.`,
          );
          setValue("");
          await reload();
        });
      }}
    >
      <label htmlFor="add" className="text-body font-bold">
        Add a friend
      </label>
      <div className="flex gap-2">
        <input
          id="add"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Name#TAG"
          autoCapitalize="words"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          className={`${inputClass} min-w-0 flex-1`}
        />
        <Button type="submit" disabled={busy || !value.trim()}>
          {busy ? "Adding…" : "Add"}
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
      {sent && (
        <p role="status" className="rounded-2xl bg-free-soft px-4 py-3 text-sub text-free-fg">
          {sent}
        </p>
      )}
    </form>
  );
}

function Requests({ direction }: { direction: "in" | "out" }) {
  const { data, store, reload } = useApp();
  const { busy, error, run } = useAction();
  const list = data.requests.filter((r) => r.direction === direction);
  if (list.length === 0) return null;
  const act = (fn: () => Promise<void>) =>
    void run(async () => {
      await fn();
      await reload();
    });
  return (
    <section>
      <SectionTitle>{direction === "in" ? "Wants to add you" : "Waiting for them"}</SectionTitle>
      {list.map((r) => (
        <PersonRow
          key={r.id}
          person={r.other}
          title={r.other.name}
          sub={`#${r.other.tag}`}
          end={
            direction === "in" ? (
              <span className="flex gap-1.5">
                <Button kind="quiet" className="size-11 min-h-11 px-0" aria-label={`Decline ${r.other.name}`} disabled={busy} onClick={() => act(() => store.respond(r.id, false))}>
                  <IconClose size={20} />
                </Button>
                <Button className="min-h-11 px-3.5 text-sub" disabled={busy} onClick={() => act(() => store.respond(r.id, true))}>
                  Accept
                </Button>
              </span>
            ) : (
              <Button kind="quiet" className="min-h-11 px-4 text-sub" disabled={busy} onClick={() => act(() => store.cancelRequest(r.id))}>
                Cancel
              </Button>
            )
          }
        />
      ))}
      <ErrorText>{error}</ErrorText>
    </section>
  );
}

function GroupEditor({ group, onDone }: { group: Group | null; onDone: () => void }) {
  const { data, store, reload } = useApp();
  const [name, setName] = useState(group?.name ?? "");
  const [ids, setIds] = useState<Set<string>>(new Set(group?.memberIds ?? []));
  const { busy, error, run } = useAction();
  const finish = (fn: () => Promise<unknown>) =>
    void run(async () => {
      await fn();
      await reload();
      onDone();
    });
  return (
    <div className="flex flex-col gap-4">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name, like CS42 lot" aria-label="Group name" maxLength={40} className={inputClass} />
      <div>
        {data.friends.map((f) => {
          const on = ids.has(f.id);
          return (
            <button
              key={f.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() =>
                setIds((s) => {
                  const n = new Set(s);
                  if (on) n.delete(f.id);
                  else n.add(f.id);
                  return n;
                })
              }
              className="flex min-h-14 w-full items-center gap-3 text-left"
            >
              <Avatar person={f} size={40} />
              <span className="flex-1 truncate font-semibold">{f.name}</span>
              <span className={`grid size-7 place-items-center rounded-full ${on ? "bg-fg text-canvas" : "border-2 border-edge-2"}`}>{on && <IconCheck size={18} />}</span>
            </button>
          );
        })}
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-2">
        {group && (
          <Button kind="danger" disabled={busy} onClick={() => finish(() => store.deleteGroup(group.id))}>
            Delete
          </Button>
        )}
        <Button
          className="flex-1"
          disabled={busy || !name.trim()}
          onClick={() => finish(() => (group ? store.updateGroup(group.id, { name, memberIds: [...ids] }) : store.createGroup(name, [...ids])))}
        >
          {busy ? "Saving…" : group ? "Save" : "Create group"}
        </Button>
      </div>
    </div>
  );
}

function Groups() {
  const { data } = useApp();
  const [open, setOpen] = useState(false);
  // Kept after closing so the sheet doesn't empty while it slides away.
  const [editing, setEditing] = useState<{ group: Group | null; key: number }>({ group: null, key: 0 });
  if (data.friends.length === 0) return null;
  const edit = (group: Group | null) => {
    setEditing((e) => ({ group, key: e.key + 1 }));
    setOpen(true);
  };
  return (
    <section>
      <SectionTitle
        end={
          <Button kind="quiet" className="min-h-11 px-4 text-sub" onClick={() => edit(null)}>
            <IconPlus size={18} /> New
          </Button>
        }
      >
        Groups
      </SectionTitle>
      {data.groups.length === 0 && <p className="text-sub text-muted">Make one to see only those people on Now, Week and Map.</p>}
      {data.groups.map((g) => {
        const members = g.memberIds.flatMap((id) => data.friends.find((f) => f.id === id) ?? []);
        return (
          <button key={g.id} type="button" onClick={() => edit(g)} className="flex min-h-16 w-full items-center gap-3 text-left">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{g.name}</span>
              <span className="block truncate text-sub text-muted">{members.map((m) => m.name).join(", ") || "Nobody yet"}</span>
            </span>
            <span className="flex -space-x-2">
              {members.slice(0, 4).map((m) => (
                <span key={m.id} className="rounded-full border-2 border-canvas">
                  <Avatar person={m} size={28} />
                </span>
              ))}
            </span>
          </button>
        );
      })}
      <Sheet open={open} onClose={() => setOpen(false)} title={editing.group ? "Edit group" : "New group"}>
        {editing.key > 0 && <GroupEditor key={editing.key} group={editing.group} onDone={() => setOpen(false)} />}
      </Sheet>
    </section>
  );
}

function FriendList() {
  const { people, statusOf, data } = useApp();
  const { openPerson } = useUi();
  const friends = people.filter((p) => !p.isMe);
  if (data.me && friends.length === 0) return null;
  return (
    <section>
      <SectionTitle>
        Friends {friends.length > 0 && <span className="font-normal text-muted">{friends.length}</span>}
      </SectionTitle>
      <Reveal ready={!!data.me} skeleton={<SkeletonRows n={5} />}>
        {friends.map((p) => (
          <PersonRow key={p.id} person={p} title={<Handle name={p.name} tag={p.tag} />} sub={statusText(statusOf(p)).head} onClick={() => openPerson(p.id)} />
        ))}
      </Reveal>
    </section>
  );
}

export default function FriendsView() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <Requests direction="in" />
      <AddFriend />
      <ShareId />
      <Requests direction="out" />
      <FriendList />
      <Groups />
    </div>
  );
}
