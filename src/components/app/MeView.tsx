"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { HandleForm } from "@/components/app/HandleForm";
import { InstallAction } from "@/components/app/Install";
import { LegalLinks } from "@/components/app/Legal";
import { Button, ErrorText } from "@/components/ui/Button";
import { IconChevron, IconDownload } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/Person";
import { Sheet } from "@/components/ui/Sheet";
import { Fill } from "@/components/ui/Skeleton";
import { ImportPanel } from "@/components/timetable/ImportPanel";
import { useApp } from "@/lib/store/context";
import { useAction } from "@/lib/use-action";
import { forgetKaya, hasRememberedKaya } from "@/lib/vault";

function Row({ title, sub, end, danger, onClick, disabled }: { title: string; sub?: ReactNode; end?: ReactNode; danger?: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-sunken/50 active:bg-sunken">
      <span className="min-w-0 flex-1">
        <span className={`block font-semibold ${danger ? "text-danger" : ""}`}>{title}</span>
        {sub && <span className="block text-sub text-muted">{sub}</span>}
      </span>
      <span className="text-muted">{end}</span>
    </button>
  );
}

const Card = ({ children }: { children: ReactNode }) => <section className="divide-y divide-edge overflow-hidden rounded-3xl bg-surface empty:hidden">{children}</section>;

export default function MeView() {
  const { data, store } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState<"import" | "rename" | "delete" | null>(null);
  // hasRememberedKaya reads localStorage, so it waits for the data to be in.
  const [forgot, setForgot] = useState(false);
  const { busy, error, run } = useAction();
  const me = data.me;
  const tt = data.timetable;
  const chevron = <IconChevron size={20} />;
  const close = () => setOpen(null);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <section className="flex items-center gap-4 py-2">
        {me ? <Avatar person={{ ...me, isMe: true }} size={64} /> : <span className="skel shrink-0 !rounded-full" style={{ width: 64, height: 64 }} />}
        <div className="min-w-0 text-title font-extrabold">
          <Fill ready={!!me} w="9rem">
            {me && (
              <>
                {me.name}
                <span className="font-normal text-muted">#{me.tag}</span>
              </>
            )}
          </Fill>
          {data.email && <span className="block truncate text-sub font-normal text-muted">{data.email}</span>}
        </div>
      </section>

      <Card>
        <Row
          title={me && !tt ? "Add your timetable" : "Update timetable"}
          disabled={!me}
          onClick={() => setOpen("import")}
          end={chevron}
          sub={
            <Fill ready={!!me} w="12rem">
              {tt
                ? `${tt.slots.length} periods, saved ${new Date(tt.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                : "From Kaya or a screenshot"}
            </Fill>
          }
        />
        <Row title="Change name or tag" disabled={!me} onClick={() => setOpen("rename")} end={chevron} />
        <InstallAction>
          {(install) => <Row title="Add to home screen" sub="Opens like an app, even with no signal" onClick={install} end={<IconDownload size={20} />} />}
        </InstallAction>
      </Card>

      <Card>
        {me && !forgot && hasRememberedKaya() && (
          <Row
            title="Forget Kaya login"
            sub="Saved on this device only, encrypted"
            onClick={() => {
              forgetKaya();
              setForgot(true);
            }}
          />
        )}
        {store.mode === "demo" && (
          <Row
            title="Reset the demo"
            sub="You're looking at made-up friends"
            onClick={() =>
              void run(async () => {
                localStorage.removeItem("wijg:demo:v1");
                await store.signOut();
                router.replace("/");
              })
            }
          />
        )}
        <Row
          title="Sign out"
          disabled={busy}
          onClick={() =>
            void run(async () => {
              await store.signOut();
              router.replace("/");
            })
          }
        />
        <Row title="Delete account" danger onClick={() => setOpen("delete")} />
      </Card>
      {open !== "delete" && <ErrorText>{error}</ErrorText>}
      <LegalLinks className="justify-center" />

      <Sheet open={open === "import"} onClose={close} title="Your timetable">
        {open === "import" && (
          <ImportPanel
            onSaved={() => {
              setForgot(false);
              close();
            }}
          />
        )}
      </Sheet>
      <Sheet open={open === "rename"} onClose={close} title="Name and tag">
        {open === "rename" && <HandleForm initial={me} submitLabel="Save" onDone={close} />}
      </Sheet>
      <Sheet open={open === "delete"} onClose={close} title="Delete your account?">
        <div className="flex flex-col gap-4">
          <p className="text-muted">Your account, timetable, friends and groups go for good. Friends stop seeing you straight away.</p>
          <ErrorText>{error}</ErrorText>
          <Button kind="quiet" onClick={close}>
            Keep my account
          </Button>
          <Button
            kind="danger"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await store.deleteAccount();
                forgetKaya();
                router.replace("/");
              })
            }
          >
            {busy ? "Deleting…" : "Delete everything"}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
