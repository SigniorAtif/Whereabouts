"use client";

// Putting the app on the home screen: registers the service worker and offers the
// install, through Chrome's own prompt where there is one, or with the steps to do
// it by hand (iPhone has no prompt).
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { IconAddBox, IconClose, IconShare } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/Sheet";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
declare global {
  interface Window {
    __installPrompt?: InstallPromptEvent | null;
  }
}

const CHANGED = "whereabouts:install";
const DISMISSED = "wijg:install-dismissed";

/** Inline in <head> order: Chrome can fire the event before React is running. */
export const CATCH_INSTALL_PROMPT = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__installPrompt=e;dispatchEvent(new Event("${CHANGED}"))});addEventListener("appinstalled",function(){window.__installPrompt=null;dispatchEvent(new Event("${CHANGED}"))})`;

export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`).catch(() => undefined);
  }, []);
  return null;
}

type Way = "installed" | "prompt" | "ios" | "menu";
function way(): Way {
  if (window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone) return "installed";
  if (window.__installPrompt) return "prompt";
  // iPads say they are Macs, but Macs have no touch.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "menu";
}

function useWay(): Way | null {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(CHANGED, cb);
      return () => window.removeEventListener(CHANGED, cb);
    },
    way,
    () => null,
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sunken text-sub font-bold">{n}</span>
      <span className="flex flex-wrap items-center gap-x-1.5">{children}</span>
    </li>
  );
}

function useInstall() {
  const [steps, setSteps] = useState(false);
  const how = useWay();
  const install = async () => {
    const e = window.__installPrompt;
    if (!e) return setSteps(true);
    // The event works once; Chrome sends a new one if they change their mind.
    window.__installPrompt = null;
    try {
      await e.prompt();
    } catch {
      setSteps(true);
    }
    window.dispatchEvent(new Event(CHANGED));
  };
  const sheet = (
    <Sheet open={steps} onClose={() => setSteps(false)} title="Add to home screen">
      <ol className="flex flex-col gap-4">
        {how === "ios" ? (
          <>
            <Step n={1}>
              Tap <IconShare size={20} /> <b>Share</b> in your browser&apos;s bar.
            </Step>
            <Step n={2}>
              Choose <IconAddBox size={20} /> <b>Add to Home Screen</b>.
            </Step>
            <Step n={3}>Open Whereabouts from its icon and sign in once more.</Step>
          </>
        ) : (
          <>
            <Step n={1}>Open your browser&apos;s menu.</Step>
            <Step n={2}>
              Choose <b>Install app</b> or <b>Add to Home screen</b>.
            </Step>
          </>
        )}
      </ol>
      <p className="mt-5 text-sub text-muted">Not there? You may be inside another app&apos;s browser. Open this page in Safari or Chrome first.</p>
    </Sheet>
  );
  return { how, install, sheet };
}

/** Offered once on Now; phones only. Dismissing it keeps the row on You. */
export function InstallCard() {
  const { how, install, sheet } = useInstall();
  const [gone, setGone] = useState(false);
  if (how === null || how === "installed" || gone || localStorage.getItem(DISMISSED)) return null;
  return (
    <div className="flex items-center gap-2 rounded-3xl bg-sunken py-2 pr-2 pl-4 md:hidden">
      <span className="min-w-0 flex-1 text-sub">
        <b className="block">Get the app</b>
        <span className="text-muted">Opens from your home screen, works offline.</span>
      </span>
      <Button onClick={install} className="min-h-11 px-4 text-sub">
        Install
      </Button>
      <button
        type="button"
        aria-label="Not now"
        onClick={() => {
          localStorage.setItem(DISMISSED, "1");
          setGone(true);
        }}
        className="grid size-11 place-items-center rounded-full text-muted"
      >
        <IconClose size={20} />
      </button>
      {sheet}
    </div>
  );
}

/** For places that lay out their own button; renders nothing once installed. */
export function InstallAction({ children }: { children: (install: () => void) => ReactNode }) {
  const { how, install, sheet } = useInstall();
  if (how === null || how === "installed") return null;
  return (
    <>
      {children(() => void install())}
      {sheet}
    </>
  );
}
