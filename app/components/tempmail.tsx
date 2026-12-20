import { Button, Input, Modal } from "@heroui/react";
import {
  Check, ChevronLeft, Copy, Dices, Download, Eye, File,
  FileAudio, FileImage, FileText, FileVideo, Globe, History, Inbox, Link2, Lock, Mail, MailOpen,
  Paperclip, PenLine, RefreshCw, ShieldCheck, Trash2, X, Zap,
} from "lucide-react";
import * as React from "react";
import { useAuth } from "~/components/auth";
import { Mascot } from "~/components/mascot";
import {
  addressFor, generateLocalPart, generateUSAName, isValidCustomName,
  loadRecentInboxes, parseRouteParam, privateLinkFor, recordRecentInbox,
  removeRecentInbox, type RecentInbox, type TempAttachment, type TempMessage,
} from "~/lib/tempmail";
import { PRIMARY_TEMPMAIL_DOMAIN } from "~/lib/domains";
import { localPartFromStorage, persistCurrentLocalPart } from "~/lib/current-address";
import { cn } from "~/lib/utils";

/* ── helpers ──────────────────────────────────────────────────────────── */

const readIdsKey = (addr: string) => `esimdealer-tempmail-read:${addr}`;

function loadReadIds(addr: string): Set<string> {
  try {
    const raw = localStorage.getItem(readIdsKey(addr));
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch { /* ignore */ }
  return new Set();
}

function saveReadIds(addr: string, ids: Set<string>) {
  try {
    localStorage.setItem(readIdsKey(addr), JSON.stringify([...ids].slice(-200)));
  } catch { /* ignore */ }
}

function parseSender(from: string): { name: string; email: string } {
  const m = from.match(/^(.*?)\s*<([^>]+)>$/);
  if (m) {
    const name = m[1].replace(/^"|"$/g, "").trim();
    return { name: name || m[2], email: m[2] };
  }
  return { name: from, email: from };
}

function senderInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.match(/[a-zA-Z0-9]/)?.[0] ?? "?";
  const second = words[1]?.match(/[a-zA-Z0-9]/)?.[0] ?? "";
  return (first + second).toUpperCase();
}

function formatRelativeTime(value: string): string {
  const t = new Date(value).getTime();
  if (!Number.isFinite(t)) return "";
  const diff = Date.now() - t;
  if (diff < 45_000) return "just now";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

function formatBytes(size: number): string {
  if (!size) return "0 B";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/* WhatsApp/Messenger cache link previews per exact URL — a failed first
   fetch sticks as "no preview". Appending a fresh ?v=<timestamp> to every
   copied link makes each share a new URL, so the OG banner always loads. */
function withCacheBust(link: string): string {
  return `${link}${link.includes("?") ? "&" : "?"}v=${Date.now()}`;
}

const EMAIL_FLUID_CSS = [
  "html,body{margin:0!important;padding:0!important;min-width:0!important}",
  "*{max-width:100%!important;min-width:0!important;box-sizing:border-box}",
  "img,video,iframe{max-width:100%!important;height:auto!important}",
  "table{border-collapse:collapse!important;table-layout:auto!important;max-width:100%!important;min-width:0!important}",
  "td,th{max-width:100%!important;min-width:0!important;word-break:break-word}",
  '[width="600"],[width="640"],[width="650"],[width="680"],[width="700"],[width="800"]{width:100%!important}',
  "body{word-wrap:break-word;overflow-wrap:break-word;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;padding:14px 12px!important;line-height:1.55;color:#203d5f}",
  "pre{white-space:pre-wrap;word-wrap:break-word}",
].join("");

function buildEmailSrcDoc(html: string): string {
  const head = `<meta name="viewport" content="width=device-width, initial-scale=1"><style>${EMAIL_FLUID_CSS}</style>`;
  // Inject at the END of <head> so these fluid rules win cascade ties
  // against the email's own <style> blocks (fixed-width marketing layouts).
  if (/<\/head\s*>/i.test(html)) return html.replace(/<\/head\s*>/i, (m) => `${head}${m}`);
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => `${m}${head}`);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => `${m}<head>${head}</head>`);
  return `<!doctype html><html><head>${head}</head><body>${html}</body></html>`;
}

/* ── Change-modal option icons ──────────────────────────────────────────
 * Each generation option gets its OWN distinct SVG (user request):
 * a simplified US flag for USA names, dice for random codes. */

/** Simplified stars-and-stripes flag (blue canton + dots, red/white stripes). */
function UsaFlagIcon() {
  return (
    <svg viewBox="0 0 36 24" className="h-6 w-8" role="img" aria-label="USA flag">
      <defs>
        <clipPath id="esd-flag-clip">
          <rect x="0" y="0" width="36" height="24" rx="3" />
        </clipPath>
      </defs>
      <g clipPath="url(#esd-flag-clip)">
        <rect width="36" height="24" fill="#ffffff" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect key={i} y={i * (24 / 13)} width="36" height={24 / 13} fill="#b31942" />
        ))}
        <rect width="17" height={(24 / 13) * 7} fill="#0a3161" />
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4].map((col) => (
            <circle
              key={`${row}-${col}`}
              cx={2 + col * 3.4 + (row % 2 ? 1.6 : 0)}
              cy={1.9 + row * 3.1}
              r="0.95"
              fill="#ffffff"
            />
          )),
        )}
      </g>
    </svg>
  );
}

const optionCardClass =
  "flex min-h-11 items-center gap-3 rounded-2xl bg-[#f2f8fe] px-3 py-2.5 text-left ring-1 ring-[#e3eefc] transition hover:bg-[#e9f3fe] hover:ring-[#c9def5] active:scale-[0.99] dark:bg-[#0e2a4a] dark:ring-[#1d4066] dark:hover:bg-[#123258]";
const optionTileClass =
  "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white shadow-sm ring-1 ring-[#e3eefc] dark:bg-[#0a2038] dark:ring-[#1d4066]";

/* ── Reader attachments (v17: compact cards under the body) ─────────────
 * One slim white card per file: a coloured icon tile, the filename with
 * its size under it (left-aligned), and a round download button — the
 * whole card opens the file. PDF cards also render page 1 below the row
 * (PdfPreview) so an eSIM QR is visible without opening the file. Inline
 * (Content-ID) images are NOT listed — they render inside the body at
 * their proper position. Unstored (too-large) files show a note. */

function attachmentIconFor(contentType: string) {
  if (contentType.startsWith("image/")) return FileImage;
  if (contentType.startsWith("video/")) return FileVideo;
  if (contentType.startsWith("audio/")) return FileAudio;
  if (contentType === "application/pdf" || contentType.startsWith("text/")) return FileText;
  return File;
}

function AttachmentButtons({ att, light = false }: { att: TempAttachment; light?: boolean }) {
  if (!att.stored || !att.url) {
    return (
      <span className="shrink-0 rounded-full bg-[#fef3c7] px-3 py-1.5 text-xs font-bold text-[#b45309] dark:bg-[#3a2a10] dark:text-[#fbbf24]">
        Too large to store
      </span>
    );
  }
  return (
    <span className="flex shrink-0 gap-2">
      <a
        href={att.url}
        target="_blank"
        rel="noreferrer"
        className={
          light
            ? "flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0b6ae0] shadow-sm transition hover:bg-white"
            : "flex items-center gap-1 rounded-full bg-[#eef5fd] px-3 py-1.5 text-xs font-bold text-[#0b6ae0] ring-1 ring-[#d5e5f6] transition hover:bg-[#dcecfb] dark:bg-[#123258] dark:ring-[#1d4066]"
        }
      >
        <Eye className="h-3.5 w-3.5" /> View
      </a>
      <a
        href={`${att.url}&download=1`}
        className="flex items-center gap-1 rounded-full bg-[#0b6ae0] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
      >
        <Download className="h-3.5 w-3.5" /> Download
      </a>
    </span>
  );
}

/* ── PDF first-page preview ─────────────────────────────────────────────
 * eSIM delivery mail often carries the QR code ONLY inside an attached
 * PDF (the body image is a src-less placeholder). Render page 1 of the
 * PDF to a canvas so the QR is visible — and scannable — right in the
 * reader. pdf.js loads lazily, only when a PDF attachment is shown; any
 * failure quietly falls back to the plain file row. */
function PdfPreview({ att }: { att: TempAttachment }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const res = await fetch(att.url);
        if (!res.ok) throw new Error("attachment fetch failed");
        const bytes = await res.arrayBuffer();
        if (cancelled) return;
        const pdf = await pdfjs.getDocument({ data: bytes }).promise;
        const page = await pdf.getPage(1);
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(2, 560 / base.width) });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        renderTask = page.render({ canvasContext: ctx, viewport });
        await renderTask.promise;
        if (!cancelled) setReady(true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [att.url]);

  if (failed) return null;
  return (
    <div className="px-2.5 pb-2.5">
      {!ready && (
        <p className="flex items-center gap-2 py-3 text-xs font-semibold text-[#7d93af]">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Loading preview…
        </p>
      )}
      <canvas
        ref={canvasRef}
        className={cn(
          "w-full rounded-xl bg-white ring-1 ring-[#e3eefc] dark:ring-[#1d4066]",
          !ready && "hidden",
        )}
      />
    </div>
  );
}

/** Tile colours per attachment kind — red for PDF, like the reference. */
function attachmentTileClass(contentType: string): string {
  if (contentType === "application/pdf") return "bg-[#ef4444] text-white";
  if (contentType.startsWith("video/")) return "bg-[#8b5cf6] text-white";
  if (contentType.startsWith("audio/")) return "bg-[#f59e0b] text-white";
  if (contentType.startsWith("image/")) return "bg-[#16a34a] text-white";
  return "bg-[#0b6ae0] text-white";
}

function AttachmentCard({ att }: { att: TempAttachment }) {
  const Icon = attachmentIconFor(att.contentType);
  const isImage = att.contentType.startsWith("image/");
  const isMedia =
    att.contentType.startsWith("video/") || att.contentType.startsWith("audio/");
  const isPdf = att.contentType === "application/pdf";
  const usable = att.stored && att.url;

  return (
    <div className="relative rounded-2xl bg-white shadow-sm ring-1 ring-[#e3eefc] transition hover:shadow dark:bg-[#0c2542] dark:ring-[#1d4066]">
      <div className="flex items-center gap-3 p-2.5">
        {usable && isImage ? (
          <img
            src={att.url}
            alt={att.filename}
            loading="lazy"
            className="h-10 w-10 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span
            className={cn(
              "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
              attachmentTileClass(att.contentType),
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-bold leading-tight text-[#0a2a52] dark:text-white">
            {att.filename}
          </span>
          <span className="block text-xs leading-tight text-[#7d93af] dark:text-[#7d9cbd]">
            {formatBytes(att.size)}
          </span>
        </span>
        {usable ? (
          <a
            href={`${att.url}&download=1`}
            aria-label={`Download ${att.filename}`}
            title="Download"
            className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef5fd] text-[#33567d] transition hover:bg-[#dcecfb] dark:bg-[#123258] dark:text-[#cfe4fb]"
          >
            <Download className="h-4 w-4" />
          </a>
        ) : (
          <span className="shrink-0 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-bold text-[#b45309] dark:bg-[#3a2a10] dark:text-[#fbbf24]">
            Too large
          </span>
        )}
      </div>
      {usable && (
        <a
          href={att.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${att.filename}`}
          className="absolute inset-0 rounded-2xl"
        />
      )}
      {usable && isMedia &&
        (att.contentType.startsWith("video/") ? (
          <div className="px-2.5 pb-2.5">
            <video src={att.url} controls className="max-h-64 w-full rounded-xl bg-black" />
          </div>
        ) : (
          <div className="px-2.5 pb-2.5">
            <audio src={att.url} controls className="w-full" />
          </div>
        ))}
      {usable && isPdf && <PdfPreview att={att} />}
    </div>
  );
}

function ReaderAttachments({ attachments }: { attachments: TempAttachment[] }) {
  // Inline images (carrying a Content-ID) render inside the mail body at
  // their proper position — listing them again here would duplicate them.
  const inlineRendered = attachments.filter(
    (a) => a.stored && a.url && a.contentId && a.contentType.startsWith("image/"),
  );
  const rest = attachments.filter((a) => !inlineRendered.includes(a));

  if (rest.length === 0) return null;

  return (
    <section className="mt-4">
      <p className="flex items-center gap-1.5 text-sm font-bold text-[#0a2a52] dark:text-white">
        <Paperclip className="h-4 w-4 text-[#0b6ae0]" />
        Attachments
        <span className="text-xs font-semibold text-[#7d93af] dark:text-[#7d9cbd]">
          ({rest.length})
        </span>
      </p>
      <div className="mt-2 space-y-2">
        {rest.map((att, i) => (
          <AttachmentCard key={i} att={att} />
        ))}
      </div>
    </section>
  );
}

/* ── main app ─────────────────────────────────────────────────────────── */

export function TempMailApp({
  routeName,
  initialLocalPart,
}: {
  routeName?: string;
  /** Address restored server-side from the persistence cookie (loader). */
  initialLocalPart?: string;
}) {
  const [localPart, setLocalPart] = React.useState<string>(() => {
    // 1) An explicit private link (/i/:token) always wins.
    if (routeName) {
      const parsed = parseRouteParam(routeName);
      if (parsed) return parsed.localPart;
    }
    // 2) The address restored by the loader (cookie) — identical on the
    //    server and during hydration, so a refresh keeps the SAME address.
    if (initialLocalPart && isValidCustomName(initialLocalPart)) return initialLocalPart;
    // 3) Client-only fallback (no loader data): localStorage mirror.
    if (typeof window !== "undefined") {
      const stored = localPartFromStorage();
      if (stored) return stored;
    }
    // 4) True first visit with no persistence anywhere.
    return generateUSAName();
  });

  /* Persist EVERY address change (generate / change / delete / link)
     to the cookie + localStorage mirror, so refreshes restore it. */
  React.useEffect(() => {
    persistCurrentLocalPart(localPart);
  }, [localPart]);
  const address = addressFor(localPart, PRIMARY_TEMPMAIL_DOMAIN);

  const [messages, setMessages] = React.useState<TempMessage[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [fullMessage, setFullMessage] = React.useState<TempMessage | null>(null);
  const [loadingMessage, setLoadingMessage] = React.useState(false);
  const [readIds, setReadIds] = React.useState<Set<string>>(new Set());
  const [busy, setBusy] = React.useState(false);

  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const [linkCopied, setLinkCopied] = React.useState(false);
  const [changeOpen, setChangeOpen] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [customName, setCustomName] = React.useState("");
  const [customError, setCustomError] = React.useState("");
  const [recents, setRecents] = React.useState<RecentInbox[]>([]);
  const [copiedRecent, setCopiedRecent] = React.useState<string | null>(null);

  /* ── Accounts: invisible plumbing only ──────────────────────────
     The account system stays (v3), but it never shows on this page:
     no panels, no banners — account access lives in the header menu.
     While logged in, opened addresses auto-claim to the account, and
     the account's saved list appears inside the Change Email modal,
     next to the browser recents. */
  const { user, saved, claimAddress, unclaimAddress, setPublicAccess, refreshSaved } = useAuth();
  const [claimedByOther, setClaimedByOther] = React.useState(false);
  const [unsaveBusy, setUnsaveBusy] = React.useState<string | null>(null);
  const [bulkText, setBulkText] = React.useState("");
  const [savedSearch, setSavedSearch] = React.useState("");
  const [msgSearch, setMsgSearch] = React.useState("");
  const [bulkBusy, setBulkBusy] = React.useState(false);
  const [bulkResult, setBulkResult] = React.useState("");
  const bulkTokens = bulkText.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
  const bulkDetected = bulkTokens.length;
  const bulkUnique = new Set(bulkTokens.map((x) => (x.includes("@") ? x : `${x}@esimdealer.net`))).size;
  const submitBulk = async () => {
    if (!bulkText.trim()) return;
    setBulkBusy(true); setBulkResult("");
    try {
      const res = await fetch("/api/addresses", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bulk: bulkText }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string; claimed?: number; alreadyMine?: number; duplicates?: number; claimedByOtherCount?: number; invalidCount?: number; claimedByOther?: string[]; invalid?: string[]; addresses?: unknown[] };
      if (!res.ok) { setBulkResult(`Error: ${data.error ?? `Request failed (${res.status}). Try again.`}`); return; }
      const parts = [`${data.claimed ?? 0} claimed private`, `${data.alreadyMine ?? 0} already yours`];
      if (data.duplicates) parts.push(`${data.duplicates} duplicates skipped`);
      if (data.claimedByOtherCount) parts.push(`${data.claimedByOtherCount} already claimed by another account${data.claimedByOther?.length ? `: ${data.claimedByOther.join(", ")}` : ""}`);
      if (data.invalidCount) parts.push(`${data.invalidCount} invalid${data.invalid?.length ? `: ${data.invalid.join(", ")}` : ""}`);
      if (Array.isArray(data.addresses)) parts.push(`Saved total now: ${data.addresses.length}`);
      setBulkResult(`Done — ${parts.join(" · ")}`);
      setBulkText("");
      void refreshSaved();
    } catch (e) { setBulkResult(`Error: ${e instanceof Error ? e.message : "Network error. Try again."}`); } finally { setBulkBusy(false); }
  };

  /* ── Share / public access (v20) ────────────────────────────────
     A visitor who arrives with ?k=<token> gets read-only access to a
     claimed inbox. Separately, each saved address carries a Public
     Access ON/OFF toggle in the Change Email modal's saved list —
     ON makes its ordinary link readable by anyone (read-only). */
  const [shareKey] = React.useState<string>(() =>
    typeof window !== "undefined"
      ? (new URLSearchParams(window.location.search).get("k") ?? "")
      : "",
  );
  const readOnlyShare = Boolean(shareKey) && !user;
  const [publicBusy, setPublicBusy] = React.useState<string | null>(null);
  const [copiedPublicFor, setCopiedPublicFor] = React.useState<string | null>(null);

  const addressRef = React.useRef(address);
  addressRef.current = address;

  /* Record + load recents whenever the address changes. */
  React.useEffect(() => {
    setRecents(recordRecentInbox(address));
    setReadIds(loadReadIds(address));
    setSelectedId(null);
    setFullMessage(null);
    setClaimedByOther(false);
  }, [address]);

  const fetchList = React.useCallback(async (addr: string, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(
        `/api/tempmail/inbox?address=${encodeURIComponent(addr)}${shareKey ? `&k=${encodeURIComponent(shareKey)}` : ""}`,
        {
          headers: { Accept: "application/json" },
        },
      );
      const data = (await res.json()) as { messages?: TempMessage[]; claimed?: boolean };
      if (addressRef.current === addr) {
        if (res.status === 403 || data.claimed) {
          // Saved to someone else's account — its inbox is private.
          setClaimedByOther(true);
          setMessages([]);
          return;
        }
        if (res.ok) {
          setClaimedByOther(false);
          setMessages(Array.isArray(data.messages) ? data.messages : []);
        }
      }
    } catch {
      /* keep the last list on a transient failure */
    } finally {
      if (addressRef.current === addr && !silent) setLoading(false);
    }
  }, [shareKey]);

  /* Initial load + 5s auto-refresh polling. No sounds, ever. */
  React.useEffect(() => {
    void fetchList(address);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void fetchList(address, true);
    }, 2500);
    const onWake = () => { if (document.visibilityState === "visible") void fetchList(address, true); };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", onWake); window.removeEventListener("focus", onWake); };
  }, [address, fetchList]);

  /* When a logged-in user lands on / generates / changes to an
     address, claim it to their account automatically so it is saved
     securely and becomes owner-only. Invisible — no UI on this page. */
  const claimAttemptedFor = React.useRef<string>("");
  React.useEffect(() => {
    if (!user) return;
    const key = `${user.id}:${address}`;
    if (claimAttemptedFor.current === key) return;
    claimAttemptedFor.current = key;
    void claimAddress(address).then((result) => {
      if (result === "claimed-by-other") setClaimedByOther(true);
      else if (result === "saved" || result === "already-mine") setClaimedByOther(false);
    });
  }, [user, address, claimAddress]);

  /* "My Addresses" in the header menu links to /#my-addresses: open
     the Change Email modal, where the account's saved list now lives. */
  React.useEffect(() => {
    if (window.location.hash === "#my-addresses") {
      setChangeOpen(true);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, [user, saved.length]);

  const openMessage = async (id: string) => {
    setSelectedId(id);
    // On phones the reader replaces the list — scroll the inbox card to the
    // top so the message opens in view, not below the whole list.
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        document
          .getElementById("esd-inbox")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    setFullMessage(null);
    const nextRead = new Set(readIds);
    nextRead.add(id);
    setReadIds(nextRead);
    saveReadIds(address, nextRead);
    setLoadingMessage(true);
    try {
      const res = await fetch(
        `/api/tempmail/inbox?address=${encodeURIComponent(address)}&id=${encodeURIComponent(id)}${shareKey ? `&k=${encodeURIComponent(shareKey)}` : ""}`,
        { headers: { Accept: "application/json" } },
      );
      const data = (await res.json()) as { message?: TempMessage | null };
      setFullMessage(data.message ?? null);
    } catch {
      setFullMessage(null);
    } finally {
      setLoadingMessage(false);
    }
  };

  const deleteMessages = async (ids: string[]) => {
    if (!ids.length || busy) return;
    setBusy(true);
    try {
      for (const id of ids) {
        await fetch(
          `/api/tempmail/inbox?address=${encodeURIComponent(address)}&id=${encodeURIComponent(id)}`,
          { method: "DELETE" },
        );
      }
      if (selectedId && ids.includes(selectedId)) {
        setSelectedId(null);
        setFullMessage(null);
      }
      await fetchList(address, true);
    } finally {
      setBusy(false);
    }
  };

  const switchTo = (name: string) => {
    const n = name.trim().toLowerCase();
    if (isValidCustomName(n)) setLocalPart(n);
  };

  const onCopyEmail = async () => {
    if (await copyText(address)) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const onSaveLink = async () => {
    const link = withCacheBust(`${window.location.origin}${privateLinkFor(localPart)}`);
    if (await copyText(link)) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    }
  };

  const onDeleteEmail = async () => {
    setDeleteConfirmOpen(false);
    await deleteMessages(messages.map((m) => m.id));
    let next = generateUSAName();
    if (next === localPart) next = generateLocalPart();
    setLocalPart(next);
  };

  const openChange = () => {
    setCustomName(localPart);
    setCustomError("");
    setChangeOpen(true);
  };

  const applyCustomName = () => {
    const n = customName.trim().toLowerCase();
    if (!isValidCustomName(n)) {
      setCustomError(
        "Use 1–30 characters: letters and numbers, with . _ % + - inside. Must start and end with a letter or number.",
      );
      return;
    }
    setChangeOpen(false);
    switchTo(n);
  };

  const unreadCount = messages.filter((m) => !readIds.has(m.id)).length;

  /* Merge rule for the Change Email modal: an address saved to the
     account is listed once — under "Saved to your account" — and is
     not duplicated in the browser recents list. */
  const savedSet = new Set(saved.map((s) => s.address));
  const visibleRecents = user ? recents.filter((r) => !savedSet.has(r.address)) : recents;

  return (
    <div className="pb-6 pt-4">
      {/* ── Address card ─────────────────────────────────────────── */}
      <section className="rounded-[1.75rem] bg-white/95 p-5 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-7">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="relative hidden shrink-0 sm:block">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-[#e3eefc] dark:bg-[#123258]">
              <Mail className="h-11 w-11 text-[#0b6ae0]" strokeWidth={1.8} />
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 grid h-8 w-8 place-items-center rounded-full bg-[#22b14c] ring-4 ring-white dark:ring-[#0c2542]">
              <ShieldCheck className="h-5 w-5 text-white" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5b7292] dark:text-[#9db8d4] sm:text-xs">
              Your Temporary Email Address
            </p>
            <div className="mt-1 flex items-start gap-2">
              <h1 className="min-w-0 break-all text-[clamp(1.05rem,5.2vw,1.9rem)] font-extrabold leading-tight tracking-tight text-[#0a2a52] dark:text-white">
                {address}
              </h1>
              <button
                type="button"
                onClick={onCopyEmail}
                aria-label="Copy email address"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eef5fd] text-[#0b6ae0] ring-1 ring-[#d5e5f6] transition hover:bg-[#dcecfb] dark:bg-[#123258] dark:ring-[#1d4066]"
              >
                {copiedEmail ? <Check className="h-5 w-5 text-[#16a34a]" /> : <Copy className="h-5 w-5" />}
              </button>
            </div>
          </div>

        </div>

        {/* Action buttons — exact reference colours; 2×2 grid on phones */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={openChange}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-2 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-500/30 transition hover:brightness-105 active:scale-[0.99] sm:gap-2 sm:px-4 sm:text-base"
          >
            <RefreshCw className="h-5 w-5 shrink-0" /> Change Email
          </button>
          <button
            type="button"
            onClick={onCopyEmail}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#4db2ff] to-[#2196f3] px-2 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-500/30 transition hover:brightness-105 active:scale-[0.99] sm:gap-2 sm:px-4 sm:text-base"
          >
            <Copy className="h-5 w-5 shrink-0" /> {copiedEmail ? "Copied!" : "Copy Email"}
          </button>
          <div className="relative">
            {linkCopied && (
              <span className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0a2a52] px-3 py-2 text-sm font-bold text-white shadow-lg after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-8 after:border-transparent after:border-t-[#0a2a52]">
                Link Copied!
              </span>
            )}
            <button
              type="button"
              onClick={onSaveLink}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#2bc45a] to-[#16a34a] px-2 py-3.5 text-sm font-bold text-white shadow-md shadow-green-500/30 transition hover:brightness-105 active:scale-[0.99] sm:gap-2 sm:px-4 sm:text-base"
            >
              <Link2 className="h-5 w-5 shrink-0" /> Save Link
              {linkCopied && <Check className="h-5 w-5 shrink-0" />}
            </button>
          </div>
          {!readOnlyShare && (
          <button
            type="button"
            onClick={() => setDeleteConfirmOpen(true)}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#ff6b61] to-[#f43f3f] px-2 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/30 transition hover:brightness-105 active:scale-[0.99] sm:gap-2 sm:px-4 sm:text-base"
          >
            <Trash2 className="h-5 w-5 shrink-0" /> Delete Email
          </button>
          )}
        </div>
      </section>

      {/* ── Inbox card ───────────────────────────────────────────── */}
      <section id="esd-inbox" className="mt-5 scroll-mt-4 overflow-hidden rounded-[1.75rem] bg-white/95 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
        <div className="flex flex-nowrap items-center gap-2 border-b border-[#e3eefc] px-4 py-3.5 dark:border-[#1d4066] sm:px-7 sm:py-4">
          <h2 className="flex min-w-0 items-center gap-2 whitespace-nowrap text-[15px] font-extrabold tracking-tight text-[#0a2a52] dark:text-white sm:text-lg">
            <Mail className="h-5 w-5 shrink-0 text-[#33567d] dark:text-[#9db8d4] sm:h-5.5 sm:w-5.5" />
            <span className="truncate">INBOX ({messages.length})</span>
            <button
              type="button"
              onClick={() => void fetchList(address)}
              aria-label="Refresh inbox"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#5b7292] transition hover:bg-[#eef5fd] hover:text-[#0b6ae0] dark:hover:bg-[#123258]"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>
          </h2>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            {unreadCount > 0 && (
              <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-[#e9f3fe] px-2 py-1 text-[11px] font-extrabold text-[#0b6ae0] ring-1 ring-[#d5e5f6] dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0b6ae0] dark:bg-[#5ea9fb]" />
                {unreadCount} unread
              </span>
            )}
            {/* Mobile: while a message is open, Back lives here in the
                header as a small icon-only button (owner's request) —
                everything stays on ONE line. */}
            {selectedId !== null && (
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setFullMessage(null);
                }}
                aria-label="Back to inbox"
                title="Back to inbox"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#0b6ae0] ring-1 ring-[#d5e5f6] transition hover:bg-[#eef5fd] dark:ring-[#1d4066] dark:hover:bg-[#123258] lg:hidden"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {claimedByOther ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#eafaf0] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]">
              <Lock className="h-8 w-8 text-[#16a34a]" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold text-[#0a2a52] dark:text-white">
              This address is private
            </h3>
            <p className="mx-auto mt-1 max-w-md text-[#5b7292] dark:text-[#9db8d4]">
              <strong className="break-all">{address}</strong> is saved to an account, so only its
              owner can read this inbox.
            </p>
            {!user ? (
              <a
                href={`/login?next=${encodeURIComponent(privateLinkFor(localPart))}`}
                className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/30 transition hover:brightness-105"
              >
                <Lock className="h-4 w-4" /> Log in to view this inbox
              </a>
            ) : (
              <p className="mx-auto mt-3 max-w-md text-sm text-[#7d93af] dark:text-[#7d9cbd]">
                You are logged in with a different account. Log out from the menu and log in as
                the owner, or tap “Change Email” to use a different address.
              </p>
            )}
          </div>
        ) : loading && messages.length === 0 ? (
          <div className="px-6 py-16 text-center text-[#5b7292] dark:text-[#9db8d4]">
            <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#0b6ae0]" />
            <p className="mt-3 font-semibold">Loading your inbox…</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="px-6 py-14 text-center">
            {/* Milo the envelope mascot (v5) — empty-inbox delight only */}
            <Mascot mood="happy" className="h-28 w-28 sm:h-32 sm:w-32" />
            <h3 className="mt-4 text-xl font-extrabold text-[#0a2a52] dark:text-white">
              No Emails Yet!
            </h3>
            <p className="mt-1 text-[#5b7292] dark:text-[#9db8d4]">
              Your inbox is empty. Check back later for new emails.
            </p>
            <p className="mt-1 text-sm text-[#7d93af] dark:text-[#7d9cbd]">
              New mail appears here on its own — this inbox refreshes automatically.
            </p>
          </div>
        ) : (
          <>
          <div className="relative z-0 border-b border-[#eef5fd] bg-white px-4 py-3 dark:border-[#14304f] dark:bg-[#0c2542] sm:px-5">
            <input value={msgSearch} onChange={(e) => setMsgSearch(e.target.value)}
              placeholder="Search mail by sender or subject…" aria-label="Search mail"
              className="h-11 w-full rounded-xl border border-[#d5e5f6] bg-white px-3 text-sm text-[#0a2a52] caret-[#0b6ae0] placeholder:text-[#7d93af] outline-none focus:border-[#0b6ae0] dark:border-[#1d4066] dark:bg-[#0c2542] dark:text-white dark:caret-white dark:placeholder:text-[#7d9cbd]" />
          </div>
          <div className="grid lg:grid-cols-[380px_1fr]">
            {/* Message list — on phones an open message replaces the list
                (the reader has its own Back button); side-by-side on lg. */}
            <ul
              className={cn(
                "max-h-[560px] divide-y divide-[#eef5fd] overflow-y-auto dark:divide-[#14304f]",
                selectedId !== null && "hidden lg:block",
              )}
            >
              {messages.filter((m) => { const q = msgSearch.trim().toLowerCase(); return !q || m.from.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q) || (m.snippet ?? "").toLowerCase().includes(q); }).map((m) => {
                const sender = parseSender(m.from);
                const isRead = readIds.has(m.id);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => void openMessage(m.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-[#f2f8fe] dark:hover:bg-[#0e2a4a] sm:px-5",
                        selectedId === m.id &&
                          "bg-[#e9f3fe] shadow-[inset_3px_0_0_0_#0b6ae0] dark:bg-[#123258]",
                      )}
                    >
                        <span
                          className={cn(
                            "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] text-sm font-extrabold text-white shadow-sm shadow-blue-500/25",
                            !isRead && "ring-2 ring-[#0b6ae0]/30 ring-offset-2 ring-offset-white dark:ring-offset-[#0c2542]",
                          )}
                        >
                          {senderInitials(sender.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5">
                              {!isRead && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-[#0b6ae0]" aria-label="Unread" />
                              )}
                              <span className={cn("truncate text-sm text-[#0a2a52] dark:text-white", isRead ? "font-semibold" : "font-extrabold")}>
                                {sender.name}
                              </span>
                            </span>
                            <span className="shrink-0 text-xs text-[#5b7292] dark:text-[#9db8d4]">
                              {formatRelativeTime(m.date)}
                            </span>
                          </span>
                          <span className={cn("mt-0.5 flex items-center gap-1.5 text-sm text-[#33567d] dark:text-[#cfe4fb]", isRead ? "font-medium" : "font-bold")}>
                            <span className="truncate">{m.subject}</span>
                            {m.hasAttachments && (
                              <span className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-[#5b7292] dark:text-[#9db8d4]">
                                <Paperclip className="h-3.5 w-3.5" />
                                {(m.attachmentCount ?? 0) > 1 ? m.attachmentCount : null}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-[13px] leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
                            {m.snippet}
                          </span>
                        </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Reader */}
            <div className="min-w-0 border-t border-[#e3eefc] dark:border-[#1d4066] lg:border-l lg:border-t-0">
              {selectedId === null ? (
                <div className="grid h-full min-h-64 place-items-center px-6 py-14 text-center text-[#5b7292] dark:text-[#9db8d4]">
                  <div>
                    <MailOpen className="mx-auto h-10 w-10 text-[#a9cbf2]" />
                    <p className="mt-3 font-semibold">Select an email to read it here.</p>
                  </div>
                </div>
              ) : loadingMessage ? (
                <div className="px-6 py-14 text-center text-[#5b7292]">
                  <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#0b6ae0]" />
                  <p className="mt-3 font-semibold">Loading message…</p>
                </div>
              ) : fullMessage ? (
                <article className="px-5 py-5 sm:px-7 sm:py-6">
                  <h3 className="text-xl font-extrabold leading-snug tracking-tight text-[#0a2a52] [overflow-wrap:anywhere] dark:text-white sm:text-2xl">
                    {fullMessage.subject}
                  </h3>

                  {/* Sender header card */}
                  {(() => {
                    const sender = parseSender(fullMessage.from);
                    return (
                      <div className="mt-3.5 flex items-center gap-2.5 rounded-xl bg-[#f2f8fe] px-3 py-2.5 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] text-xs font-extrabold text-white shadow-sm shadow-blue-500/25">
                          {senderInitials(sender.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-extrabold text-[#0a2a52] dark:text-white">
                            {sender.name}
                          </p>
                          <p className="truncate text-xs text-[#5b7292] dark:text-[#9db8d4]">
                            {sender.email}
                          </p>
                          <p className="truncate text-[11px] text-[#7d93af] dark:text-[#7d9cbd]">
                            To <span className="font-semibold">{address}</span>
                            {" · "}
                            {new Date(fullMessage.date).toLocaleString(undefined, {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        {!readOnlyShare && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void deleteMessages([fullMessage.id])}
                          aria-label="Delete this message"
                          title="Delete this message"
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#f43f3f] shadow-sm ring-1 ring-[#f6d5d5] transition hover:bg-[#fff1f1] disabled:opacity-50 dark:bg-[#0c2542] dark:ring-[#5c2a2a] dark:hover:bg-[#3a1620]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* Body */}
                  <div className="mt-5 overflow-hidden rounded-3xl shadow-sm ring-1 ring-[#e3eefc] dark:ring-[#1d4066]">
                    {fullMessage.html ? (
                      <iframe
                        title="Email content"
                        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                        srcDoc={buildEmailSrcDoc(fullMessage.html)}
                        className="h-[440px] w-full bg-white"
                      />
                    ) : (
                      <pre className="max-h-[440px] overflow-auto whitespace-pre-wrap bg-white p-5 text-[15px] leading-relaxed text-[#203d5f] dark:bg-[#0a2038] dark:text-[#cfe4fb] sm:p-6">
                        {fullMessage.body}
                      </pre>
                    )}
                  </div>

                  {/* Attachments sit UNDER the body, Gmail-style (v16). */}
                  {fullMessage.attachments && fullMessage.attachments.length > 0 && (
                    <ReaderAttachments attachments={fullMessage.attachments} />
                  )}
                </article>
              ) : (
                <div className="px-6 py-14 text-center text-[#5b7292]">
                  <p className="font-semibold">This message could not be loaded.</p>
                </div>
              )}
            </div>
          </div>
          </>
        )}
      </section>

      {/* ── Feature strip ────────────────────────────────────────── */}
      <section className="mt-5 flex flex-wrap items-stretch gap-x-2 gap-y-4 rounded-[1.75rem] bg-white/90 px-6 py-5 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
        {[
          { icon: Zap, color: "text-[#0b6ae0]", title: "Instant Email", sub: "Get started in seconds" },
          { icon: ShieldCheck, color: "text-[#16a34a]", title: "Secure & Private", sub: "Your privacy matters" },
          { icon: Link2, color: "text-[#0b6ae0]", title: "Save Important Links", sub: "Keep useful links anytime" },
          { icon: Inbox, color: "text-[#16a34a]", title: "Mail Stays Saved", sub: "Until you delete it" },
        ].map(({ icon: Icon, color, title, sub }, i) => (
          <div
            key={title}
            className={cn(
              "flex min-w-[150px] flex-1 items-center gap-3",
              i > 0 && "sm:border-l sm:border-[#e3eefc] sm:pl-5 dark:sm:border-[#1d4066]",
            )}
          >
            <Icon className={cn("h-9 w-9 shrink-0", color)} strokeWidth={1.9} />
            <div>
              <p className="font-extrabold text-[#0a2a52] dark:text-white">{title}</p>
              <p className="text-sm text-[#5b7292] dark:text-[#9db8d4]">{sub}</p>
            </div>
          </div>
        ))}
        <div className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#eafaf0] to-[#e3f0fd] px-5 py-3 dark:from-[#0e3524] dark:to-[#123258] sm:w-auto sm:justify-start">
          <Zap className="h-8 w-8 text-[#f59e0b]" fill="#f59e0b" />
          <div>
            <p className="text-lg font-extrabold leading-tight">
              <span className="text-[#0b6ae0] dark:text-[#5ea9fb]">eSIM</span>
              <span className="text-[#16a34a]">Dealer</span>
              <span className="text-[#0a2a52] dark:text-white">.net</span>
            </p>
            <p className="text-sm font-semibold text-[#33567d] dark:text-[#9db8d4]">
              Fast • Secure • Reliable
            </p>
          </div>
        </div>
      </section>

      {/* ── Change Email modal ───────────────────────────────────── */}
      <Modal isOpen={changeOpen} onOpenChange={setChangeOpen}>
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog className="max-w-[calc(100vw-1.5rem)] sm:max-w-[480px]">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Change Email</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <p className="text-sm text-muted-foreground">
                  Type your own name, or shuffle a fresh one. The domain is always{" "}
                  <strong>@{PRIMARY_TEMPMAIL_DOMAIN}</strong>.
                </p>
                <p className="mt-4 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
                  <PenLine className="h-4 w-4 text-[#0b6ae0]" /> Custom name
                </p>
                <div className="mt-1.5 flex items-stretch gap-2">
                  <Input
                    aria-label="Custom name"
                    value={customName}
                    onChange={(e) => {
                      setCustomName(e.target.value.toLowerCase());
                      setCustomError("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && applyCustomName()}
                    placeholder="yourname"
                    className="min-w-0 flex-1 text-[#0a2a52] caret-[#0b6ae0] dark:text-white dark:caret-white"
                  />
                  <span className="flex shrink-0 items-center rounded-xl bg-[#eef5fd] px-2.5 text-[13px] font-bold text-[#33567d] ring-1 ring-[#d5e5f6] dark:bg-[#123258] dark:ring-[#1d4066] sm:px-3 sm:text-sm">
                    @{PRIMARY_TEMPMAIL_DOMAIN}
                  </span>
                </div>
                {customError && <p className="mt-2 text-sm font-semibold text-[#dc2626]">{customError}</p>}
                <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomName(generateUSAName());
                      setCustomError("");
                    }}
                    className={optionCardClass}
                  >
                    <span className={optionTileClass}>
                      <UsaFlagIcon />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold text-[#0a2a52] dark:text-white">
                        New USA name
                      </span>
                      <span className="block text-xs text-[#5b7292] dark:text-[#9db8d4]">
                        American-style username
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomName(generateLocalPart());
                      setCustomError("");
                    }}
                    className={optionCardClass}
                  >
                    <span className={optionTileClass}>
                      <Dices className="h-5.5 w-5.5 text-[#0b6ae0]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold text-[#0a2a52] dark:text-white">
                        New random code
                      </span>
                      <span className="block text-xs text-[#5b7292] dark:text-[#9db8d4]">
                        Random letters &amp; numbers
                      </span>
                    </span>
                  </button>
                </div>

                {/* Recent addresses — kept in this browser (localStorage),
                    tap to switch back, copy, or remove. */}
                {visibleRecents.length > 0 && (
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
                      <History className="h-4 w-4 text-[#16a34a]" /> Recent addresses
                      <span className="rounded-full bg-[#eafaf0] px-2 py-0.5 text-[11px] font-extrabold text-[#12963c] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:text-[#4ade80] dark:ring-[#1d5c3a]">
                        {visibleRecents.length}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Saved in this browser only — tap an address to switch back to its inbox.
                    </p>
                    <ul className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-0.5">
                      {visibleRecents.map((r) => {
                        const isCurrent = r.address === address;
                        return (
                          <li
                            key={r.address}
                            className={cn(
                              "flex items-center gap-1.5 rounded-2xl p-1.5 ring-1 transition",
                              isCurrent
                                ? "bg-[#eafaf0] ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]"
                                : "bg-[#f2f8fe] ring-[#e3eefc] hover:bg-[#e9f3fe] hover:ring-[#c9def5] dark:bg-[#0e2a4a] dark:ring-[#1d4066] dark:hover:bg-[#123258]",
                            )}
                          >
                            <button
                              type="button"
                              disabled={isCurrent}
                              onClick={() => {
                                switchTo(r.localPart);
                                setChangeOpen(false);
                              }}
                              className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1 text-left disabled:cursor-default"
                              aria-label={isCurrent ? `Current address ${r.address}` : `Switch to ${r.address}`}
                            >
                              <span
                                className={cn(
                                  "grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-sm",
                                  isCurrent
                                    ? "bg-gradient-to-br from-[#2bc45a] to-[#16a34a] shadow-green-500/25"
                                    : "bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] shadow-blue-500/25",
                                )}
                              >
                                <Mail className="h-4.5 w-4.5" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-bold text-[#0a2a52] dark:text-white">
                                  {r.address}
                                </span>
                                <span className="block text-xs text-[#5b7292] dark:text-[#9db8d4]">
                                  {isCurrent ? "Open now" : "Tap to switch"}
                                </span>
                              </span>
                              {isCurrent && (
                                <span className="ml-auto shrink-0 rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                                  Current
                                </span>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (await copyText(r.address)) {
                                  setCopiedRecent(r.address);
                                  setTimeout(() => setCopiedRecent(null), 1800);
                                }
                              }}
                              aria-label={`Copy ${r.address}`}
                              title="Copy address"
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#0b6ae0] transition hover:bg-white hover:shadow-sm dark:hover:bg-[#0c2542]"
                            >
                              {copiedRecent === r.address ? (
                                <Check className="h-4.5 w-4.5 text-[#16a34a]" />
                              ) : (
                                <Copy className="h-4.5 w-4.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setRecents(removeRecentInbox(r.address))}
                              aria-label={`Remove ${r.address} from recents`}
                              title="Remove from recents"
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#5b7292] transition hover:bg-white hover:text-[#f43f3f] hover:shadow-sm dark:text-[#9db8d4] dark:hover:bg-[#0c2542]"
                            >
                              <X className="h-4.5 w-4.5" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Saved to your account — logged-in users only. The
                    account's saved list lives here in the modal; there is
                    deliberately no saved-addresses panel on the page. */}
                {user && (
                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
                      <Lock className="h-4 w-4 text-[#16a34a]" /> Saved to your account
                      <span className="rounded-full bg-[#eafaf0] px-2 py-0.5 text-[11px] font-extrabold text-[#12963c] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:text-[#4ade80] dark:ring-[#1d5c3a]">
                        {saved.length}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Saved to {user.email} — only you can open these inboxes, on any device.
                      Addresses you open while logged in are saved automatically.
                    </p>
                    <div className="mt-3 rounded-2xl bg-[#f2f8fe] p-3 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]">
                      <p className="text-sm font-bold text-[#0a2a52] dark:text-white">Bulk add my addresses</p>
                      <p className="mt-0.5 text-xs text-[#5b7292] dark:text-[#9db8d4]">Paste your addresses (one per line, or comma separated) or upload a .txt / .csv file. They become private to your account — nobody else can read them.</p>
                      <textarea value={bulkText} onChange={(e) => setBulkText(e.target.value)} rows={4}
                        placeholder={"name1@esimdealer.net\nname2@esimdealer.net"}
                        className="mt-2 w-full rounded-xl border border-[#d5e5f6] bg-white px-3 py-2 text-sm text-[#0a2a52] caret-[#0b6ae0] placeholder:text-[#7d93af] outline-none focus:border-[#0b6ae0] dark:border-[#1d4066] dark:bg-[#0c2542] dark:text-white dark:caret-white dark:placeholder:text-[#7d9cbd]" />
                      <p role="status" className="mt-1.5 text-sm font-bold text-[#0b6ae0] dark:text-[#5ea9fb]">
                        {bulkDetected > 0 ? `${bulkDetected} addresses detected${bulkUnique !== bulkDetected ? ` (${bulkUnique} unique)` : ""}` : "No addresses yet — paste or upload your list."}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <label className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-white px-3 text-sm font-bold text-[#0b6ae0] ring-1 ring-[#d5e5f6] dark:bg-[#0c2542] dark:ring-[#1d4066]">
                          Upload .txt / .csv
                          <input type="file" accept=".txt,.csv,text/plain,text/csv" className="hidden"
                            onChange={async (e) => { const f = e.target.files?.[0]; if (f) setBulkText(await f.text()); e.target.value = ""; }} />
                        </label>
                        <button type="button" disabled={bulkBusy || !bulkText.trim()} onClick={() => void submitBulk()}
                          className="h-10 rounded-xl bg-[#65a30d] px-4 text-sm font-bold text-white transition hover:brightness-105 disabled:opacity-50">
                          {bulkBusy ? `Claiming ${bulkDetected}…` : bulkDetected > 0 ? `Claim all ${bulkDetected} as mine` : "Claim all as mine"}
                        </button>
                      </div>
                      {bulkResult && <p role="status" className="mt-2 break-words rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-[#0a2a52] ring-1 ring-[#bfe9cd] dark:bg-[#0c2542] dark:text-white dark:ring-[#1d5c3a]">{bulkResult}</p>}
                    </div>
                    <input value={savedSearch} onChange={(e) => setSavedSearch(e.target.value)}
                      placeholder="Search my addresses…" aria-label="Search my addresses"
                      className="mt-3 h-11 w-full rounded-xl border border-[#d5e5f6] bg-white px-3 text-sm text-[#0a2a52] caret-[#0b6ae0] placeholder:text-[#7d93af] outline-none focus:border-[#0b6ae0] dark:border-[#1d4066] dark:bg-[#0c2542] dark:text-white dark:caret-white dark:placeholder:text-[#7d9cbd]" />
                    {saved.length === 0 ? (
                      <p className="mt-2.5 rounded-2xl bg-[#f2f8fe] px-4 py-3 text-sm font-semibold text-[#33567d] ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:text-[#cfe4fb] dark:ring-[#1d4066]">
                        No saved addresses yet — the address above is being saved to your account now.
                      </p>
                    ) : (
                      <ul className="mt-2.5 max-h-48 space-y-2 overflow-y-auto pr-0.5">
                        {saved.filter((item) => item.address.toLowerCase().includes(savedSearch.trim().toLowerCase())).map((item) => {
                          const isCurrent = item.address === address;
                          const local = item.address.split("@")[0];
                          return (
                            <li
                              key={item.address}
                              className={cn(
                                "flex items-center gap-1.5 rounded-2xl p-1.5 ring-1 transition",
                                isCurrent
                                  ? "bg-[#eafaf0] ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]"
                                  : "bg-[#f2f8fe] ring-[#e3eefc] hover:bg-[#e9f3fe] hover:ring-[#c9def5] dark:bg-[#0e2a4a] dark:ring-[#1d4066] dark:hover:bg-[#123258]",
                              )}
                            >
                              <button
                                type="button"
                                disabled={isCurrent}
                                onClick={() => {
                                  switchTo(local);
                                  setChangeOpen(false);
                                }}
                                className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1 text-left disabled:cursor-default"
                                aria-label={isCurrent ? `Current address ${item.address}` : `Switch to ${item.address}`}
                              >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2bc45a] to-[#16a34a] text-white shadow-sm shadow-green-500/25">
                                  <Lock className="h-4.5 w-4.5" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-bold text-[#0a2a52] dark:text-white">
                                    {item.address}
                                  </span>
                                  <span className="block truncate text-xs text-[#5b7292] dark:text-[#9db8d4]">
                                    {isCurrent
                                      ? "Open now"
                                      : `Saved ${new Date(item.createdAt).toLocaleDateString(undefined, {
                                          year: "numeric",
                                          month: "short",
                                          day: "numeric",
                                        })}`}
                                  </span>
                                </span>
                                {isCurrent && (
                                  <span className="ml-auto shrink-0 rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                                    Current
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (await copyText(item.address)) {
                                    setCopiedRecent(item.address);
                                    setTimeout(() => setCopiedRecent(null), 1800);
                                  }
                                }}
                                aria-label={`Copy ${item.address}`}
                                title="Copy address"
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#0b6ae0] transition hover:bg-white hover:shadow-sm dark:hover:bg-[#0c2542]"
                              >
                                {copiedRecent === item.address ? (
                                  <Check className="h-4.5 w-4.5 text-[#16a34a]" />
                                ) : (
                                  <Copy className="h-4.5 w-4.5" />
                                )}
                              </button>
                              {/* Public Access toggle (v20; compact icon
                                  button since v21) — sits beside Delete like
                                  the Copy button: a globe in a 40px circle.
                                  OFF = muted outline; ON = solid green.
                                  Turning ON also copies the public link. */}
                              <button
                                type="button"
                                disabled={publicBusy === item.address}
                                onClick={async () => {
                                  const next = !item.public;
                                  setPublicBusy(item.address);
                                  const ok = await setPublicAccess(item.address, next);
                                  setPublicBusy(null);
                                  if (ok && next) {
                                    const link = withCacheBust(`${window.location.origin}${privateLinkFor(local)}`);
                                    if (await copyText(link)) {
                                      setCopiedPublicFor(item.address);
                                      setTimeout(() => setCopiedPublicFor(null), 1800);
                                    }
                                  }
                                }}
                                aria-label={
                                  item.public
                                    ? `Public access is ON for ${item.address}. Tap to turn it OFF`
                                    : `Public access is OFF for ${item.address}. Tap to turn it ON and copy the public link`
                                }
                                title={
                                  item.public
                                    ? "Public Access ON — anyone with the link can read this inbox. Tap to turn OFF."
                                    : "Public Access OFF — tap to turn ON and copy the public link."
                                }
                                className={cn(
                                  "grid h-10 w-10 shrink-0 place-items-center rounded-full transition disabled:opacity-50",
                                  item.public
                                    ? "bg-[#16a34a] text-white shadow-sm shadow-green-500/25 hover:brightness-105"
                                    : "text-[#5b7292] ring-1 ring-[#d5e5f6] hover:bg-white hover:text-[#0b6ae0] dark:text-[#9db8d4] dark:ring-[#1d4066] dark:hover:bg-[#0c2542]",
                                )}
                              >
                                {copiedPublicFor === item.address ? (
                                  <Check className="h-4.5 w-4.5" />
                                ) : (
                                  <Globe className="h-4.5 w-4.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={unsaveBusy === item.address}
                                onClick={async () => {
                                  setUnsaveBusy(item.address);
                                  await unclaimAddress(item.address);
                                  setUnsaveBusy(null);
                                }}
                                aria-label={`Remove ${item.address} from my account`}
                                title="Unsave — the address becomes public again"
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#5b7292] transition hover:bg-white hover:text-[#f43f3f] hover:shadow-sm disabled:opacity-50 dark:text-[#9db8d4] dark:hover:bg-[#0c2542]"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}

                {!user && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Want your addresses on every device? Log in or sign up from the menu —
                    addresses you open while logged in are saved privately to your account.
                  </p>
                )}

                <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground">
                  <ChevronLeft className="hidden" />
                  Tip: an address you used before can be reopened any time — pick it under
                  Recent addresses, or type the same name again. Mail is stored by address.
                </p>
              </Modal.Body>
              <Modal.Footer className="justify-end gap-3">
                <Button variant="secondary" onPress={() => setChangeOpen(false)}>
                  Cancel
                </Button>
                <Button onPress={applyCustomName}>Use this address</Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      {/* ── Delete Email confirm modal ───────────────────────────── */}
      <Modal isOpen={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog className="max-w-[calc(100vw-1.5rem)] sm:max-w-[420px]">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Delete this email address?</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <p className="text-sm text-muted-foreground">
                  All messages in <strong>{address}</strong> will be deleted and a fresh address
                  will be generated. This cannot be undone.
                </p>
              </Modal.Body>
              <Modal.Footer className="justify-end gap-3">
                <Button variant="secondary" onPress={() => setDeleteConfirmOpen(false)}>
                  Keep it
                </Button>
                <Button
                  className="bg-[#f43f3f] text-white"
                  onPress={() => void onDeleteEmail()}
                >
                  <Trash2 className="h-4 w-4" /> Delete Email
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
