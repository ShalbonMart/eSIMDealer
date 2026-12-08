import { Button, Input, Modal } from "@heroui/react";
import {
  CalendarClock, Check, ChevronLeft, Clock, Copy, Download, Eye, File,
  FileAudio, FileImage, FileText, FileVideo, Info, Link2, Mail, MailOpen,
  Paperclip, RefreshCw, ShieldCheck, Shuffle, Trash2, Zap,
} from "lucide-react";
import * as React from "react";
import {
  addressFor, generateLocalPart, generateUSAName, isValidCustomName,
  loadRecentInboxes, parseRouteParam, privateLinkFor, recordRecentInbox,
  removeRecentInbox, type RecentInbox, type TempMessage,
} from "~/lib/tempmail";
import { PRIMARY_TEMPMAIL_DOMAIN } from "~/lib/domains";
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

const EMAIL_FLUID_CSS = [
  "html,body{margin:0;padding:0}",
  "*{max-width:100%!important;box-sizing:border-box}",
  "img{height:auto!important}",
  "video,iframe{max-width:100%!important}",
  "video{height:auto!important}",
  "table{table-layout:auto!important}",
  "body{word-wrap:break-word;overflow-wrap:break-word;font-family:sans-serif}",
  "pre{white-space:pre-wrap;word-wrap:break-word}",
].join("");

function buildEmailSrcDoc(html: string): string {
  const head = `<meta name="viewport" content="width=device-width, initial-scale=1"><style>${EMAIL_FLUID_CSS}</style>`;
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => `${m}${head}`);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => `${m}<head>${head}</head>`);
  return `<!doctype html><html><head>${head}</head><body>${html}</body></html>`;
}

/* ── main app ─────────────────────────────────────────────────────────── */

export function TempMailApp({ routeName }: { routeName?: string }) {
  const [localPart, setLocalPart] = React.useState<string>(() => {
    if (routeName) {
      const parsed = parseRouteParam(routeName);
      if (parsed) return parsed.localPart;
    }
    return generateUSAName();
  });
  const address = addressFor(localPart, PRIMARY_TEMPMAIL_DOMAIN);

  const [messages, setMessages] = React.useState<TempMessage[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [fullMessage, setFullMessage] = React.useState<TempMessage | null>(null);
  const [loadingMessage, setLoadingMessage] = React.useState(false);
  const [readIds, setReadIds] = React.useState<Set<string>>(new Set());
  const [checked, setChecked] = React.useState<Set<string>>(new Set());
  const [busy, setBusy] = React.useState(false);

  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const [linkCopied, setLinkCopied] = React.useState(false);
  const [changeOpen, setChangeOpen] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [customName, setCustomName] = React.useState("");
  const [customError, setCustomError] = React.useState("");
  const [recents, setRecents] = React.useState<RecentInbox[]>([]);

  const addressRef = React.useRef(address);
  addressRef.current = address;

  /* Record + load recents whenever the address changes. */
  React.useEffect(() => {
    setRecents(recordRecentInbox(address));
    setReadIds(loadReadIds(address));
    setChecked(new Set());
    setSelectedId(null);
    setFullMessage(null);
  }, [address]);

  const fetchList = React.useCallback(async (addr: string, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/tempmail/inbox?address=${encodeURIComponent(addr)}`, {
        headers: { Accept: "application/json" },
      });
      const data = (await res.json()) as { messages?: TempMessage[] };
      if (addressRef.current === addr) {
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      }
    } catch {
      /* keep the last list on a transient failure */
    } finally {
      if (addressRef.current === addr && !silent) setLoading(false);
    }
  }, []);

  /* Initial load + 5s auto-refresh polling. No sounds, ever. */
  React.useEffect(() => {
    void fetchList(address);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void fetchList(address, true);
    }, 5000);
    return () => clearInterval(timer);
  }, [address, fetchList]);

  const openMessage = async (id: string) => {
    setSelectedId(id);
    setFullMessage(null);
    const nextRead = new Set(readIds);
    nextRead.add(id);
    setReadIds(nextRead);
    saveReadIds(address, nextRead);
    setLoadingMessage(true);
    try {
      const res = await fetch(
        `/api/tempmail/inbox?address=${encodeURIComponent(address)}&id=${encodeURIComponent(id)}`,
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
      setChecked(new Set());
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
    const link = `${window.location.origin}${privateLinkFor(localPart)}`;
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

  const allChecked = messages.length > 0 && checked.size === messages.length;
  const toggleCheck = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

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
            <div className="mt-1 flex items-center gap-2">
              <h1 className="truncate text-[clamp(1.15rem,3.5vw,1.9rem)] font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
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

          <div className="flex items-start gap-3 rounded-2xl bg-[#eafaf0] px-4 py-3 ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#22b14c]">
              <Clock className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="flex items-center gap-1.5 font-extrabold text-[#12963c] dark:text-[#4ade80]">
                Auto Delete: 7 Days
                <Info className="h-4 w-4 text-[#5b7292]" />
              </p>
              <p className="text-sm text-[#33567d] dark:text-[#9db8d4]">
                This email will be deleted in 7 days.
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons — exact reference colours */}
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={openChange}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-4 py-3.5 font-bold text-white shadow-md shadow-blue-500/30 transition hover:brightness-105 active:scale-[0.99]"
          >
            <RefreshCw className="h-5 w-5" /> Change Email
          </button>
          <button
            type="button"
            onClick={onCopyEmail}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#4db2ff] to-[#2196f3] px-4 py-3.5 font-bold text-white shadow-md shadow-sky-500/30 transition hover:brightness-105 active:scale-[0.99]"
          >
            <Copy className="h-5 w-5" /> {copiedEmail ? "Copied!" : "Copy Email"}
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#2bc45a] to-[#16a34a] px-4 py-3.5 font-bold text-white shadow-md shadow-green-500/30 transition hover:brightness-105 active:scale-[0.99]"
            >
              <Link2 className="h-5 w-5" /> Save Link
              {linkCopied && <Check className="h-5 w-5" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDeleteConfirmOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff6b61] to-[#f43f3f] px-4 py-3.5 font-bold text-white shadow-md shadow-red-500/30 transition hover:brightness-105 active:scale-[0.99]"
          >
            <Trash2 className="h-5 w-5" /> Delete Email
          </button>
        </div>
      </section>

      {/* ── Inbox card ───────────────────────────────────────────── */}
      <section className="mt-5 overflow-hidden rounded-[1.75rem] bg-white/95 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3eefc] px-5 py-4 dark:border-[#1d4066] sm:px-7">
          <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
            <Mail className="h-5.5 w-5.5 text-[#33567d] dark:text-[#9db8d4]" />
            INBOX ({messages.length})
            <button
              type="button"
              onClick={() => void fetchList(address)}
              aria-label="Refresh inbox"
              className="grid h-8 w-8 place-items-center rounded-full text-[#5b7292] transition hover:bg-[#eef5fd] hover:text-[#0b6ae0] dark:hover:bg-[#123258]"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>
          </h2>
          <div className="flex items-center gap-3">
            {checked.size > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void deleteMessages([...checked])}
                className="flex items-center gap-1.5 rounded-full bg-[#f43f3f] px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" /> Delete Selected ({checked.size})
              </button>
            )}
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#33567d] dark:text-[#cfe4fb]">
              <input
                type="checkbox"
                checked={allChecked}
                onChange={(e) =>
                  setChecked(e.target.checked ? new Set(messages.map((m) => m.id)) : new Set())
                }
                className="h-5 w-5 rounded accent-[#0b6ae0]"
              />
              Select All
            </label>
            <button
              type="button"
              disabled={busy || messages.length === 0}
              onClick={() => void deleteMessages(messages.map((m) => m.id))}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold text-[#33567d] ring-1 ring-[#d5e5f6] transition hover:bg-[#eef5fd] disabled:opacity-50 dark:text-[#cfe4fb] dark:ring-[#1d4066] dark:hover:bg-[#123258]"
            >
              <Trash2 className="h-4 w-4" /> Clear All
            </button>
          </div>
        </div>

        {loading && messages.length === 0 ? (
          <div className="px-6 py-16 text-center text-[#5b7292] dark:text-[#9db8d4]">
            <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#0b6ae0]" />
            <p className="mt-3 font-semibold">Loading your inbox…</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="relative mx-auto grid h-24 w-28 place-items-center">
              <span className="absolute inset-x-2 bottom-0 h-16 rounded-[1.4rem] bg-gradient-to-b from-[#4db2ff] to-[#0b6ae0] shadow-lg shadow-blue-500/30" />
              <MailOpen className="relative h-12 w-12 text-white" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold text-[#0a2a52] dark:text-white">
              No Emails Yet!
            </h3>
            <p className="mt-1 text-[#5b7292] dark:text-[#9db8d4]">
              Your inbox is empty. Check back later for new emails.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[380px_1fr]">
            {/* Message list */}
            <ul className="max-h-[560px] divide-y divide-[#eef5fd] overflow-y-auto dark:divide-[#14304f]">
              {messages.map((m) => {
                const sender = parseSender(m.from);
                const isRead = readIds.has(m.id);
                return (
                  <li key={m.id}>
                    <div
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3.5 text-left transition hover:bg-[#f2f8fe] dark:hover:bg-[#0e2a4a]",
                        selectedId === m.id && "bg-[#e9f3fe] dark:bg-[#123258]",
                      )}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select message: ${m.subject}`}
                        checked={checked.has(m.id)}
                        onChange={() => toggleCheck(m.id)}
                        className="mt-2.5 h-4.5 w-4.5 shrink-0 accent-[#0b6ae0]"
                      />
                      <button
                        type="button"
                        onClick={() => void openMessage(m.id)}
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] text-sm font-extrabold text-white">
                          {senderInitials(sender.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className={cn("truncate text-sm text-[#0a2a52] dark:text-white", isRead ? "font-semibold" : "font-extrabold")}>
                              {sender.name}
                            </span>
                            <span className="shrink-0 text-xs text-[#5b7292] dark:text-[#9db8d4]">
                              {formatRelativeTime(m.date)}
                            </span>
                          </span>
                          <span className={cn("mt-0.5 flex items-center gap-1.5 truncate text-sm text-[#33567d] dark:text-[#cfe4fb]", isRead ? "font-medium" : "font-bold")}>
                            {m.subject}
                            {m.hasAttachments && <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#5b7292]" />}
                          </span>
                          <span className="mt-0.5 block truncate text-[13px] text-[#5b7292] dark:text-[#9db8d4]">
                            {m.snippet}
                          </span>
                        </span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Reader */}
            <div className="border-t border-[#e3eefc] dark:border-[#1d4066] lg:border-l lg:border-t-0">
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
                <article className="px-5 py-5 sm:px-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-extrabold text-[#0a2a52] dark:text-white">
                      {fullMessage.subject}
                    </h3>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void deleteMessages([fullMessage.id])}
                      aria-label="Delete this message"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#f43f3f] ring-1 ring-[#f6d5d5] transition hover:bg-[#fff1f1] disabled:opacity-50 dark:ring-[#5c2a2a] dark:hover:bg-[#3a1620]"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-sm text-[#5b7292] dark:text-[#9db8d4]">
                    From <span className="font-semibold text-[#33567d] dark:text-[#cfe4fb]">{fullMessage.from}</span>
                    {" · "}
                    {new Date(fullMessage.date).toLocaleString()}
                  </p>

                  {fullMessage.attachments && fullMessage.attachments.length > 0 && (
                    <div className="mt-4 rounded-2xl bg-[#f2f8fe] p-4 ring-1 ring-[#e3eefc] dark:bg-[#0e2a4a] dark:ring-[#1d4066]">
                      <p className="flex items-center gap-2 text-sm font-extrabold text-[#0a2a52] dark:text-white">
                        <Paperclip className="h-4 w-4" /> Attachments ({fullMessage.attachments.length})
                      </p>
                      <div className="mt-3 space-y-3">
                        {fullMessage.attachments.map((att, i) => {
                          const Icon = att.contentType.startsWith("image/")
                            ? FileImage
                            : att.contentType.startsWith("video/")
                              ? FileVideo
                              : att.contentType.startsWith("audio/")
                                ? FileAudio
                                : att.contentType === "application/pdf" || att.contentType.startsWith("text/")
                                  ? FileText
                                  : File;
                          return (
                            <div key={i} className="rounded-xl bg-white p-3 ring-1 ring-[#e3eefc] dark:bg-[#0c2542] dark:ring-[#1d4066]">
                              <div className="flex flex-wrap items-center gap-3">
                                <Icon className="h-6 w-6 shrink-0 text-[#0b6ae0]" />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-bold text-[#0a2a52] dark:text-white">{att.filename}</p>
                                  <p className="text-xs text-[#5b7292] dark:text-[#9db8d4]">
                                    {att.contentType} · {formatBytes(att.size)}
                                  </p>
                                </div>
                                {att.stored && att.url ? (
                                  <span className="flex gap-2">
                                    <a
                                      href={att.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-1 rounded-full bg-[#eef5fd] px-3 py-1.5 text-xs font-bold text-[#0b6ae0] ring-1 ring-[#d5e5f6] transition hover:bg-[#dcecfb] dark:bg-[#123258] dark:ring-[#1d4066]"
                                    >
                                      <Eye className="h-3.5 w-3.5" /> View
                                    </a>
                                    <a
                                      href={`${att.url}&download=1`}
                                      className="flex items-center gap-1 rounded-full bg-[#0b6ae0] px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-105"
                                    >
                                      <Download className="h-3.5 w-3.5" /> Download
                                    </a>
                                  </span>
                                ) : (
                                  <span className="text-xs font-semibold text-[#b45309]">
                                    Too large to store — metadata only
                                  </span>
                                )}
                              </div>
                              {att.stored && att.url && att.contentType.startsWith("image/") && (
                                <img
                                  src={att.url}
                                  alt={att.filename}
                                  className="mt-3 max-h-72 rounded-lg object-contain ring-1 ring-[#e3eefc]"
                                />
                              )}
                              {att.stored && att.url && att.contentType.startsWith("video/") && (
                                <video src={att.url} controls className="mt-3 max-h-72 w-full rounded-lg" />
                              )}
                              {att.stored && att.url && att.contentType.startsWith("audio/") && (
                                <audio src={att.url} controls className="mt-3 w-full" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-[#e3eefc] dark:ring-[#1d4066]">
                    {fullMessage.html ? (
                      <iframe
                        title="Email content"
                        sandbox="allow-popups allow-popups-to-escape-sandbox"
                        srcDoc={buildEmailSrcDoc(fullMessage.html)}
                        className="h-[420px] w-full bg-white"
                      />
                    ) : (
                      <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap bg-white p-4 text-sm text-[#203d5f] dark:bg-[#0a2038] dark:text-[#cfe4fb]">
                        {fullMessage.body}
                      </pre>
                    )}
                  </div>
                </article>
              ) : (
                <div className="px-6 py-14 text-center text-[#5b7292]">
                  <p className="font-semibold">This message could not be loaded.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ── Recent inboxes ───────────────────────────────────────── */}
      {recents.length > 1 && (
        <section className="mt-5 rounded-[1.75rem] bg-white/80 px-5 py-4 shadow-lg shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:px-7">
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#33567d] dark:text-[#9db8d4]">
            Recent inboxes
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {recents.map((r) => (
              <span
                key={r.address}
                className={cn(
                  "flex items-center gap-1.5 rounded-full py-1.5 pl-3.5 pr-1.5 text-sm font-semibold ring-1",
                  r.address === address
                    ? "bg-[#0b6ae0] text-white ring-[#0b6ae0]"
                    : "bg-[#eef5fd] text-[#0a2a52] ring-[#d5e5f6] dark:bg-[#123258] dark:text-[#cfe4fb] dark:ring-[#1d4066]",
                )}
              >
                <button type="button" onClick={() => switchTo(r.localPart)}>
                  {r.address}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${r.address}`}
                  onClick={() => setRecents(removeRecentInbox(r.address))}
                  className="grid h-6 w-6 place-items-center rounded-full hover:bg-black/10"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ── Feature strip ────────────────────────────────────────── */}
      <section className="mt-5 flex flex-wrap items-stretch gap-x-2 gap-y-4 rounded-[1.75rem] bg-white/90 px-6 py-5 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
        {[
          { icon: Zap, color: "text-[#0b6ae0]", title: "Instant Email", sub: "Get started in seconds" },
          { icon: ShieldCheck, color: "text-[#16a34a]", title: "Secure & Private", sub: "Your privacy matters" },
          { icon: Link2, color: "text-[#0b6ae0]", title: "Save Important Links", sub: "Keep useful links anytime" },
          { icon: CalendarClock, color: "text-[#0b6ae0]", title: "Auto Delete in 7 Days", sub: "No data storage" },
        ].map(({ icon: Icon, color, title, sub }, i) => (
          <div
            key={title}
            className={cn(
              "flex flex-1 min-w-44 items-center gap-3",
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
        <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#eafaf0] to-[#e3f0fd] px-5 py-3 dark:from-[#0e3524] dark:to-[#123258]">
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
            <Modal.Dialog className="sm:max-w-[480px]">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Change Email</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <p className="text-sm text-muted-foreground">
                  Type your own name, or shuffle a fresh one. The domain is always{" "}
                  <strong>@{PRIMARY_TEMPMAIL_DOMAIN}</strong>.
                </p>
                <div className="mt-4 flex items-stretch gap-2">
                  <Input
                    aria-label="Custom name"
                    value={customName}
                    onChange={(e) => {
                      setCustomName(e.target.value.toLowerCase());
                      setCustomError("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && applyCustomName()}
                    placeholder="yourname"
                    className="flex-1"
                  />
                  <span className="flex items-center rounded-xl bg-[#eef5fd] px-3 text-sm font-bold text-[#33567d] ring-1 ring-[#d5e5f6] dark:bg-[#123258] dark:ring-[#1d4066]">
                    @{PRIMARY_TEMPMAIL_DOMAIN}
                  </span>
                </div>
                {customError && <p className="mt-2 text-sm font-semibold text-[#dc2626]">{customError}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onPress={() => {
                      setCustomName(generateUSAName());
                      setCustomError("");
                    }}
                  >
                    <Shuffle className="h-4 w-4" /> New USA name
                  </Button>
                  <Button
                    variant="secondary"
                    onPress={() => {
                      setCustomName(generateLocalPart());
                      setCustomError("");
                    }}
                  >
                    <Shuffle className="h-4 w-4" /> New random code
                  </Button>
                </div>
                <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground">
                  <ChevronLeft className="hidden" />
                  Tip: an address you used before can be reopened any time by typing the same name
                  here — mail is stored by address, not by browser.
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
            <Modal.Dialog className="sm:max-w-[420px]">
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
