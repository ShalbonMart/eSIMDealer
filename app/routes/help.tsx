/**
 * Help page (v33): one-page visual guide so customers can add their
 * eSIM and set up Wi-Fi Calling themselves — iPhone + Android steps
 * with phone-screen illustrations, the emergency (E911) address list
 * (30 US addresses by area code, tap to copy), and troubleshooting.
 * Fully bilingual via the site language toggle (EN / বাংলা).
 */
import type { Route } from "./+types/help";
import * as React from "react";
import {
  Check, ChevronRight, Copy, LifeBuoy, MessageCircle, MessagesSquare, Search, Smartphone, Wifi, Wrench,
} from "lucide-react";
import { useLang, type Lang } from "~/lib/i18n";
import { WIFI_ADDRESSES, WIFI_STATES, type WifiAddress } from "~/lib/wifi-addresses";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "eSIM Setup Help — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Step-by-step guide to add your eSIM on iPhone and Android, turn on Wi-Fi Calling, and find your emergency calling address.",
    },
  ];
}

/* ── Phone-screen illustration ────────────────────────────────────── */
interface MockRow {
  label: string;
  highlight?: boolean;
  toggle?: boolean;
}

function PhoneMock({ title, rows, qr = false }: { title: string; rows: MockRow[]; qr?: boolean }) {
  return (
    <div className="mx-auto w-44 shrink-0 rounded-[1.9rem] bg-[#0a2a52] p-1.5 shadow-xl shadow-blue-900/25">
      <div className="overflow-hidden rounded-[1.6rem] bg-[#f4f8fd]">
        {/* status bar */}
        <div className="relative flex items-center justify-between px-4 pb-1 pt-2 text-[9px] font-bold text-[#0a2a52]">
          <span>9:41</span>
          <span className="absolute left-1/2 top-1.5 h-3.5 w-14 -translate-x-1/2 rounded-full bg-[#0a2a52]" />
          <span className="flex items-end gap-[2px]" aria-hidden="true">
            <span className="h-1 w-[3px] rounded bg-[#0a2a52]" />
            <span className="h-1.5 w-[3px] rounded bg-[#0a2a52]" />
            <span className="h-2 w-[3px] rounded bg-[#0a2a52]" />
            <span className="ml-1 h-2 w-4 rounded-[3px] border border-[#0a2a52]" />
          </span>
        </div>
        <p className="px-4 pb-2 pt-1 text-[13px] font-extrabold text-[#0a2a52]">{title}</p>
        {qr && (
          <div className="mx-4 mb-2 grid place-items-center rounded-2xl bg-[#0a2a52] py-4">
            <span className="grid h-16 w-16 place-items-center rounded-lg border-2 border-dashed border-white/70">
              <span className="grid grid-cols-3 gap-[3px]" aria-hidden="true">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-[2px] ${[0, 2, 4, 6, 8].includes(i) ? "bg-white" : "bg-white/30"}`}
                  />
                ))}
              </span>
            </span>
          </div>
        )}
        <div className="space-y-1.5 px-3 pb-4">
          {rows.map((row) => (
            <div
              key={row.label}
              className={
                row.highlight
                  ? "flex items-center justify-between gap-2 rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-3 py-2.5 text-[11px] font-extrabold text-white shadow-md shadow-blue-500/40 ring-2 ring-[#ffd34d]"
                  : "flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 text-[11px] font-bold text-[#33567d] ring-1 ring-[#dbe7f5]"
              }
            >
              <span className="truncate">{row.label}</span>
              {row.toggle ? (
                <span className={`flex h-4.5 w-8 shrink-0 items-center rounded-full px-0.5 ${row.highlight ? "justify-end bg-white/35" : "justify-end bg-[#16a34a]"}`}>
                  <span className="h-3.5 w-3.5 rounded-full bg-white shadow" />
                </span>
              ) : (
                <ChevronRight className={`h-3.5 w-3.5 shrink-0 ${row.highlight ? "text-white" : "text-[#9db8d4]"}`} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Bilingual content ────────────────────────────────────────────── */
interface Step {
  title: string;
  text: string;
  mockTitle: string;
  rows: MockRow[];
  qr?: boolean;
}

const CONTENT: Record<
  Lang,
  {
    chip: string;
    h1: string;
    sub: string;
    jumpIphone: string;
    jumpAndroid: string;
    jumpWifi: string;
    jumpAddresses: string;
    jumpProblems: string;
    iphoneTitle: string;
    androidTitle: string;
    iphoneSteps: Step[];
    androidSteps: Step[];
    eidTitle: string;
    eidText: string;
    wifiTitle: string;
    wifiIntro: string;
    wifiIphoneTitle: string;
    wifiIphoneSteps: string[];
    wifiAndroidTitle: string;
    wifiAndroidSteps: string[];
    wifiNote: string;
    checkTitle: string;
    checkItems: string[];
    addrTitle: string;
    addrIntro: string;
    addrSearch: string;
    addrAllStates: string;
    addrCopyFull: string;
    addrCopy: string;
    addrCopied: string;
    addrNone: string;
    problemsTitle: string;
    guides: { title: string; steps: { text: string; badge?: "ON" | "OFF" }[]; footer?: string }[];
    problems: { q: string; a: string }[];
    ctaTitle: string;
    ctaText: string;
    ctaButton: string;
  }
> = {
  en: {
    chip: "eSIM Setup Guide",
    h1: "Add your eSIM & set up Wi-Fi Calling",
    sub: "Everything on one page — follow the pictures step by step and finish the setup yourself in a few minutes.",
    jumpIphone: "iPhone",
    jumpAndroid: "Android",
    jumpWifi: "Wi-Fi Calling",
    jumpAddresses: "Emergency addresses",
    jumpProblems: "Problems?",
    iphoneTitle: "Add eSIM on iPhone",
    androidTitle: "Add eSIM on Android",
    iphoneSteps: [
      {
        title: "Settings → Cellular",
        text: "Open Settings and tap Cellular (called Mobile Data on some models).",
        mockTitle: "Settings",
        rows: [
          { label: "Airplane Mode" },
          { label: "Wi-Fi" },
          { label: "Bluetooth" },
          { label: "Cellular", highlight: true },
        ],
      },
      {
        title: "Tap “Add eSIM”",
        text: "Scroll down and tap Add eSIM (Add Cellular Plan on older iOS).",
        mockTitle: "Cellular",
        rows: [{ label: "Primary" }, { label: "Add eSIM", highlight: true }],
      },
      {
        title: "Scan the QR code",
        text: "Choose Use QR Code and point the camera at the QR code we sent you. Stay connected to Wi-Fi.",
        mockTitle: "Add eSIM",
        qr: true,
        rows: [{ label: "Use QR Code", highlight: true }],
      },
      {
        title: "Label & set default",
        text: "Name the new line (for example T-Mobile), choose it as your default line for calls and mobile data, then tap Continue / Done.",
        mockTitle: "Default Line",
        rows: [
          { label: "T-Mobile", highlight: true },
          { label: "Mobile Data: T-Mobile" },
        ],
      },
    ],
    androidSteps: [
      {
        title: "Settings → Network & Internet",
        text: "Open Settings and tap Network & Internet (on Samsung: Connections).",
        mockTitle: "Settings",
        rows: [
          { label: "Network & Internet", highlight: true },
          { label: "Connected devices" },
          { label: "Apps" },
          { label: "Battery" },
        ],
      },
      {
        title: "SIMs → Add eSIM",
        text: "Tap SIMs (SIM manager on Samsung), then Add eSIM / + Add mobile plan.",
        mockTitle: "SIMs",
        rows: [{ label: "SIM 1" }, { label: "Add eSIM", highlight: true }],
      },
      {
        title: "Download a SIM instead",
        text: "Choose Download a SIM instead and scan the QR code we sent you. Stay connected to Wi-Fi.",
        mockTitle: "Add eSIM",
        qr: true,
        rows: [{ label: "Download a SIM instead", highlight: true }],
      },
      {
        title: "Turn it on",
        text: "Turn on the new eSIM and set it as the preferred SIM for mobile data and calls.",
        mockTitle: "SIMs",
        rows: [
          { label: "T-Mobile eSIM", highlight: true, toggle: true },
          { label: "Mobile data: T-Mobile" },
        ],
      },
    ],
    eidTitle: "Activated by IMEI / EID? No QR needed",
    eidText:
      "If we activated your eSIM using your IMEI and EID, the plan appears on your phone by itself. On iPhone you'll see a “Cellular Plan Ready” notification — or go to Settings → Cellular, tap the carrier plan and press Continue. On Android it appears under SIMs — just turn it on.",
    wifiTitle: "Turn on Wi-Fi Calling",
    wifiIntro:
      "Wi-Fi Calling lets you make and receive calls over Wi-Fi with your US number — very useful where there is no US network signal. When you turn it on, the carrier asks for an emergency (E911) address in the USA. Pick an address from the list below — choose the one that matches your number's area code.",
    wifiIphoneTitle: "iPhone",
    wifiIphoneSteps: [
      "Open Settings → Phone",
      "Tap Wi-Fi Calling",
      "Turn ON “Wi-Fi Calling on This iPhone”",
      "Enter the emergency address from the list below and tap Save",
    ],
    wifiAndroidTitle: "Android",
    wifiAndroidSteps: [
      "Open the Phone app → ⋮ → Settings → Calls",
      "Tap Wi-Fi calling and turn it ON",
      "(Or: Settings → Network & Internet → SIMs → your eSIM → Wi-Fi calling)",
      "Enter the emergency address from the list below if asked",
    ],
    wifiNote:
      "The emergency address is where emergency services would be sent if you dial 911 over Wi-Fi Calling. If you travel inside the USA, keep it updated to where you are staying.",
    checkTitle: "Setup complete? Check these 4 things",
    checkItems: [
      "The new eSIM line is turned ON",
      "The eSIM is your default line for calls AND mobile data",
      "Data Roaming is ON for the eSIM line",
      "Wi-Fi Calling is ON with an emergency address saved",
    ],
    addrTitle: "Emergency / Wi-Fi Calling addresses",
    addrIntro:
      "5 ready addresses for every US state (255 total). Pick your state or search, then copy each field into the Wi-Fi Calling form — Address 1, Address 2, City, State, ZIP.",
    addrSearch: "Search city, ZIP or area code…",
    addrAllStates: "All states",
    addrCopyFull: "Copy full address",
    addrCopy: "Copy",
    addrCopied: "Copied!",
    addrNone: "No address matches your search.",
    problemsTitle: "Something not working?",
    guides: [
      {
        title: "iPhone eSIM Troubleshooting",
        steps: [
          { text: "RCS (Settings → Messages → RCS Messaging)", badge: "OFF" },
          { text: "iMessage (Settings → Messages)", badge: "OFF" },
          { text: "Wi-Fi Calling (Settings → Phone → Wi-Fi Calling)", badge: "OFF" },
          { text: "eSIM/SIM line (Settings → Cellular → your eSIM)", badge: "OFF" },
          { text: "Restart your iPhone" },
          { text: "Connect to another phone's Hotspot (Wi-Fi)" },
          { text: "eSIM/SIM line", badge: "ON" },
          { text: "Wi-Fi Calling", badge: "ON" },
          { text: "RCS", badge: "ON" },
          { text: "iMessage", badge: "ON" },
        ],
        footer: "✅ Wait a few minutes, then test iMessage, RCS, calling & texting.",
      },
      {
        title: "Pixel RCS Problem Fix",
        steps: [
          { text: "Uninstall the Google Messages app from the Play Store, then update/install it again." },
          { text: "Download & install SuperVPN." },
          { text: "Connect the VPN and open the Google Messages app." },
          { text: "Go to RCS Chats and turn RCS on." },
          { text: "Wait a little — RCS should become active. ✅" },
        ],
        footer: "⚠️ Once RCS is on, turn the VPN off and try using Messages again.",
      },
      {
        title: "RCS still not turning on? Try this",
        steps: [
          { text: "Turn the VPN on first." },
          { text: "Clear the Messages app data (Settings → Apps → Messages → Storage → Clear Data)." },
          { text: "Turn off your phone's Location." },
          { text: "Open the Messages app and try turning on RCS Chats." },
        ],
      },
    ],
    problems: [
      {
        q: "No signal after adding the eSIM",
        a: "Restart the phone. If still nothing, turn Airplane Mode on for 10 seconds, then off. Make sure the new eSIM line is turned ON in Settings.",
      },
      {
        q: "Mobile data is not working",
        a: "Turn ON Data Roaming for the eSIM line (iPhone: Settings → Cellular → your eSIM → Data Roaming; Android: SIMs → your eSIM → Roaming). The APN should be fast.t-mobile.com for T-Mobile.",
      },
      {
        q: "QR code says “already used” / can't add",
        a: "A QR code works only once. Never delete the eSIM from your phone — if you already deleted it or the QR fails, message us on WhatsApp.",
      },
      {
        q: "Calls work but no data (or the opposite)",
        a: "Set the eSIM as the default line for BOTH calls and mobile data, and turn Wi-Fi Calling on (guide above).",
      },
    ],
    ctaTitle: "Still stuck?",
    ctaText: "Send us a screenshot of where you are stuck — we will guide you on WhatsApp.",
    ctaButton: "Chat on WhatsApp",
  },
  bn: {
    chip: "eSIM সেটআপ গাইড",
    h1: "eSIM যোগ করুন ও Wi-Fi Calling সেটআপ করুন",
    sub: "সবকিছু এক পেজেই — ছবি দেখে ধাপে ধাপে অনুসরণ করুন, কয়েক মিনিটেই নিজেই সেটআপ শেষ করে ফেলুন।",
    jumpIphone: "iPhone",
    jumpAndroid: "Android",
    jumpWifi: "Wi-Fi Calling",
    jumpAddresses: "ইমার্জেন্সি অ্যাড্রেস",
    jumpProblems: "সমস্যা?",
    iphoneTitle: "iPhone-এ eSIM যোগ করুন",
    androidTitle: "Android-এ eSIM যোগ করুন",
    iphoneSteps: [
      {
        title: "Settings → Cellular",
        text: "Settings খুলে Cellular-এ ট্যাপ করুন (কিছু মডেলে Mobile Data নামে থাকে)।",
        mockTitle: "Settings",
        rows: [
          { label: "Airplane Mode" },
          { label: "Wi-Fi" },
          { label: "Bluetooth" },
          { label: "Cellular", highlight: true },
        ],
      },
      {
        title: "“Add eSIM”-এ ট্যাপ করুন",
        text: "নিচে স্ক্রল করে Add eSIM-এ ট্যাপ করুন (পুরনো iOS-এ Add Cellular Plan)।",
        mockTitle: "Cellular",
        rows: [{ label: "Primary" }, { label: "Add eSIM", highlight: true }],
      },
      {
        title: "QR কোড স্ক্যান করুন",
        text: "Use QR Code বেছে নিন এবং আমরা যে QR কোড পাঠিয়েছি সেটিতে ক্যামেরা ধরুন। Wi-Fi-তে কানেক্ট থাকুন।",
        mockTitle: "Add eSIM",
        qr: true,
        rows: [{ label: "Use QR Code", highlight: true }],
      },
      {
        title: "নাম দিন ও ডিফল্ট করুন",
        text: "নতুন লাইনটির নাম দিন (যেমন T-Mobile), কল ও মোবাইল ডেটার জন্য এটিকে ডিফল্ট লাইন বেছে নিন, তারপর Continue / Done চাপুন।",
        mockTitle: "Default Line",
        rows: [
          { label: "T-Mobile", highlight: true },
          { label: "Mobile Data: T-Mobile" },
        ],
      },
    ],
    androidSteps: [
      {
        title: "Settings → Network & Internet",
        text: "Settings খুলে Network & Internet-এ ট্যাপ করুন (Samsung-এ Connections)।",
        mockTitle: "Settings",
        rows: [
          { label: "Network & Internet", highlight: true },
          { label: "Connected devices" },
          { label: "Apps" },
          { label: "Battery" },
        ],
      },
      {
        title: "SIMs → Add eSIM",
        text: "SIMs-এ ট্যাপ করুন (Samsung-এ SIM manager), তারপর Add eSIM / + Add mobile plan।",
        mockTitle: "SIMs",
        rows: [{ label: "SIM 1" }, { label: "Add eSIM", highlight: true }],
      },
      {
        title: "Download a SIM instead",
        text: "Download a SIM instead বেছে নিন এবং আমরা যে QR কোড পাঠিয়েছি সেটি স্ক্যান করুন। Wi-Fi-তে কানেক্ট থাকুন।",
        mockTitle: "Add eSIM",
        qr: true,
        rows: [{ label: "Download a SIM instead", highlight: true }],
      },
      {
        title: "চালু করুন",
        text: "নতুন eSIM-টি চালু করুন এবং মোবাইল ডেটা ও কলের জন্য এটিকে preferred SIM করে দিন।",
        mockTitle: "SIMs",
        rows: [
          { label: "T-Mobile eSIM", highlight: true, toggle: true },
          { label: "Mobile data: T-Mobile" },
        ],
      },
    ],
    eidTitle: "IMEI / EID দিয়ে অ্যাক্টিভেশন? QR লাগবে না",
    eidText:
      "আমরা যদি আপনার IMEI ও EID দিয়ে eSIM অ্যাক্টিভেট করে থাকি, তাহলে প্ল্যানটি নিজে থেকেই ফোনে চলে আসবে। iPhone-এ “Cellular Plan Ready” নোটিফিকেশন আসবে — অথবা Settings → Cellular-এ গিয়ে ক্যারিয়ার প্ল্যানে ট্যাপ করে Continue চাপুন। Android-এ SIMs-এর নিচে দেখা যাবে — শুধু চালু করে দিন।",
    wifiTitle: "Wi-Fi Calling চালু করুন",
    wifiIntro:
      "Wi-Fi Calling দিয়ে আপনার US নম্বর থেকে Wi-Fi-এর মাধ্যমে কল করা ও রিসিভ করা যায় — যেখানে US নেটওয়ার্কের সিগন্যাল নেই সেখানে এটি খুবই কাজের। চালু করার সময় ক্যারিয়ার USA-র একটি ইমার্জেন্সি (E911) অ্যাড্রেস চাইবে। নিচের লিস্ট থেকে একটি অ্যাড্রেস বেছে নিন — আপনার নম্বরের এরিয়া কোডের সাথে মিলিয়ে নিন।",
    wifiIphoneTitle: "iPhone",
    wifiIphoneSteps: [
      "Settings → Phone খুলুন",
      "Wi-Fi Calling-এ ট্যাপ করুন",
      "“Wi-Fi Calling on This iPhone” চালু (ON) করুন",
      "নিচের লিস্ট থেকে ইমার্জেন্সি অ্যাড্রেসটি দিয়ে Save চাপুন",
    ],
    wifiAndroidTitle: "Android",
    wifiAndroidSteps: [
      "Phone অ্যাপ → ⋮ → Settings → Calls খুলুন",
      "Wi-Fi calling-এ ট্যাপ করে চালু (ON) করুন",
      "(অথবা: Settings → Network & Internet → SIMs → আপনার eSIM → Wi-Fi calling)",
      "চাইলে নিচের লিস্ট থেকে ইমার্জেন্সি অ্যাড্রেসটি দিন",
    ],
    wifiNote:
      "ইমার্জেন্সি অ্যাড্রেস হলো সেই ঠিকানা যেখানে Wi-Fi Calling দিয়ে 911 ডায়াল করলে ইমার্জেন্সি সার্ভিস পাঠানো হবে। USA-র ভিতরে ভ্রমণ করলে যেখানে থাকছেন সেই ঠিকানা আপডেট করে রাখুন।",
    checkTitle: "সেটআপ শেষ? এই ৪টি জিনিস মিলিয়ে নিন",
    checkItems: [
      "নতুন eSIM লাইনটি চালু (ON) আছে",
      "কল ও মোবাইল ডেটা — দুটোর জন্যই eSIM ডিফল্ট লাইন করা আছে",
      "eSIM লাইনের জন্য Data Roaming চালু (ON) আছে",
      "ইমার্জেন্সি অ্যাড্রেস সেভ করে Wi-Fi Calling চালু (ON) আছে",
    ],
    addrTitle: "ইমার্জেন্সি / Wi-Fi Calling অ্যাড্রেস",
    addrIntro:
      "USA-র প্রতিটি state-এর জন্য ৫টি করে তৈরি অ্যাড্রেস (মোট ২৫৫টি)। আপনার state বেছে নিন বা search করুন, তারপর প্রতিটি field কপি করে Wi-Fi Calling ফর্মে বসান — Address 1, Address 2, City, State, ZIP।",
    addrSearch: "শহর, ZIP বা এরিয়া কোড খুঁজুন…",
    addrAllStates: "সব state",
    addrCopyFull: "পুরো অ্যাড্রেস কপি করুন",
    addrCopy: "কপি",
    addrCopied: "কপি হয়েছে!",
    addrNone: "আপনার খোঁজার সাথে মিলে এমন অ্যাড্রেস নেই।",
    problemsTitle: "কিছু কাজ করছে না?",
    guides: [
      {
        title: "iPhone eSIM Troubleshooting",
        steps: [
          { text: "RCS (Settings → Messages → RCS Messaging)", badge: "OFF" },
          { text: "iMessage (Settings → Messages)", badge: "OFF" },
          { text: "Wi-Fi Calling (Settings → Phone → Wi-Fi Calling)", badge: "OFF" },
          { text: "eSIM/SIM Line (Settings → Cellular → আপনার eSIM)", badge: "OFF" },
          { text: "iPhone Restart করুন" },
          { text: "অন্য ফোনের Hotspot-এ Connect করুন" },
          { text: "eSIM/SIM Line", badge: "ON" },
          { text: "Wi-Fi Calling", badge: "ON" },
          { text: "RCS", badge: "ON" },
          { text: "iMessage", badge: "ON" },
        ],
        footer: "✅ কয়েক মিনিট অপেক্ষা করে iMessage, RCS, Calling & Texting পরীক্ষা করুন।",
      },
      {
        title: "Pixel RCS Problem Fix",
        steps: [
          { text: "Play Store থেকে Google Messages অ্যাপটি Uninstall করে আবার Update/Install করুন।" },
          { text: "এরপর SuperVPN Download & Install করুন।" },
          { text: "VPN Connect করে Google Messages অ্যাপটি Open করুন।" },
          { text: "RCS Chats এ গিয়ে RCS চালু করুন।" },
          { text: "কিছুক্ষণ অপেক্ষা করুন — RCS Active হয়ে যাওয়ার কথা। ✅" },
        ],
        footer: "⚠️ RCS চালু হয়ে গেলে VPN বন্ধ করে আবার Messages ব্যবহার করে দেখুন।",
      },
      {
        title: "RCS তবু চালু হচ্ছে না? এটা চেষ্টা করুন",
        steps: [
          { text: "প্রথমে VPN অন করুন।" },
          { text: "Messages অ্যাপের App Data / Clear Data করে দিন (Settings → Apps → Messages → Storage → Clear Data)।" },
          { text: "ফোনের Location বন্ধ করুন।" },
          { text: "Messages অ্যাপ খুলুন এবং RCS Chat চালু করার চেষ্টা করুন।" },
        ],
      },
    ],
    problems: [
      {
        q: "eSIM যোগ করার পর সিগন্যাল নেই",
        a: "ফোন রিস্টার্ট করুন। তবু না হলে Airplane Mode ১০ সেকেন্ড চালু করে বন্ধ করুন। Settings-এ নতুন eSIM লাইনটি চালু (ON) আছে কিনা দেখুন।",
      },
      {
        q: "মোবাইল ডেটা কাজ করছে না",
        a: "eSIM লাইনের জন্য Data Roaming চালু করুন (iPhone: Settings → Cellular → আপনার eSIM → Data Roaming; Android: SIMs → আপনার eSIM → Roaming)। T-Mobile-এর APN হবে fast.t-mobile.com।",
      },
      {
        q: "QR কোডে “already used” দেখাচ্ছে / যোগ হচ্ছে না",
        a: "একটি QR কোড শুধু একবারই কাজ করে। ফোন থেকে eSIM কখনো ডিলিট করবেন না — ডিলিট করে ফেললে বা QR কাজ না করলে WhatsApp-এ আমাদের মেসেজ দিন।",
      },
      {
        q: "কল হয় কিন্তু ডেটা হয় না (বা উল্টোটা)",
        a: "কল ও মোবাইল ডেটা — দুটোর জন্যই eSIM-কে ডিফল্ট লাইন করুন এবং Wi-Fi Calling চালু করুন (উপরের গাইড দেখুন)।",
      },
    ],
    ctaTitle: "তবু আটকে আছেন?",
    ctaText: "যেখানে আটকে আছেন তার স্ক্রিনশট পাঠান — WhatsApp-এ আমরা গাইড করে দেব।",
    ctaButton: "WhatsApp-এ চ্যাট করুন",
  },
};

function StepCards({ steps }: { steps: Step[] }) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {steps.map((step, i) => (
        <div
          key={step.title}
          className="rounded-[1.75rem] bg-white/95 p-5 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]"
        >
          <PhoneMock title={step.mockTitle} rows={step.rows} qr={step.qr} />
          <p className="mt-4 flex items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-sm font-extrabold text-white shadow-md shadow-blue-500/30">
              {i + 1}
            </span>
            <span className="text-[15px] font-extrabold text-[#0a2a52] dark:text-white">{step.title}</span>
          </p>
          <p className="mt-2 text-sm font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
            {step.text}
          </p>
        </div>
      ))}
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="mt-10 scroll-mt-6 text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white"
    >
      {children}
    </h2>
  );
}


function AddressCard({
  a,
  c,
  copied,
  onCopy,
}: {
  a: WifiAddress;
  c: (typeof CONTENT)["en"];
  copied: string | null;
  onCopy: (key: string, text: string) => Promise<void>;
}) {
  const id = a.line1 + a.zip;
  const fields: { label: string; value: string }[] = [
    { label: "Address 1", value: a.line1 },
    { label: "Address 2", value: a.line2 },
    { label: "City", value: a.city },
    { label: "State", value: a.state },
    { label: "ZIP", value: a.zip },
  ];
  const full = [a.line1, a.line2, `${a.city}, ${a.state} ${a.zip}`].filter(Boolean).join(", ");
  const fullCopied = copied === id + ":full";
  return (
    <div className="rounded-2xl bg-white/95 p-4 shadow-md shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
      <div className="space-y-1">
        {fields.map((f) => {
          const key = id + ":" + f.label;
          const isCopied = copied === key;
          return (
            <div key={f.label} className="flex items-center gap-2">
              <span className="w-[4.6rem] shrink-0 text-[11px] font-extrabold uppercase tracking-wide text-[#7d93af] dark:text-[#7d9cbd]">
                {f.label}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-bold text-[#0a2a52] dark:text-white">
                {f.value || "—"}
              </span>
              {f.value && (
                <button
                  type="button"
                  onClick={() => void onCopy(key, f.value)}
                  aria-label={`${c.addrCopy} ${f.label}`}
                  className={
                    isCopied
                      ? "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#16a34a] text-white shadow-md shadow-green-500/30 transition"
                      : "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#e8f2fe] text-[#0b6ae0] ring-1 ring-[#c9def5] transition hover:bg-[#d8eafd] dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]"
                  }
                >
                  {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => void onCopy(id + ":full", full)}
        className={
          fullCopied
            ? "mt-3 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#16a34a] text-xs font-extrabold text-white shadow-md shadow-green-500/30 transition"
            : "mt-3 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#e8f2fe] text-xs font-extrabold text-[#0b6ae0] ring-1 ring-[#c9def5] transition hover:bg-[#d8eafd] dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]"
        }
      >
        {fullCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {fullCopied ? c.addrCopied : c.addrCopyFull}
      </button>
    </div>
  );
}

export default function HelpPage() {
  const { lang } = useLang();
  const c = CONTENT[lang];
  const [query, setQuery] = React.useState("");
  const [stateFilter, setStateFilter] = React.useState("");
  const [copied, setCopied] = React.useState<string | null>(null);

  const filtered = WIFI_ADDRESSES.filter((a) => {
    if (stateFilter && a.state !== stateFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.area.includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.state.toLowerCase() === q ||
      a.stateName.toLowerCase().includes(q) ||
      a.zip.includes(q) ||
      a.line1.toLowerCase().includes(q)
    );
  });
  const grouped = WIFI_STATES.map((st) => ({
    ...st,
    rows: filtered.filter((a) => a.state === st.state),
  })).filter((g) => g.rows.length > 0);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const jumpPill =
    "rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/30 backdrop-blur-sm transition hover:bg-white/25";

  return (
    <div className="pb-10 pt-4">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2f8ff7] via-[#0b6ae0] to-[#084f9e] p-6 shadow-xl shadow-blue-900/20 sm:p-10">
        <span className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-[#16a34a]/20" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white ring-1 ring-white/35 backdrop-blur-sm">
            <LifeBuoy className="h-3.5 w-3.5" /> {c.chip}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {c.h1}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] font-medium leading-relaxed text-[#dbeafe]">{c.sub}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href="#iphone" className={jumpPill}>{c.jumpIphone}</a>
            <a href="#android" className={jumpPill}>{c.jumpAndroid}</a>
            <a href="#wifi-calling" className={jumpPill}>{c.jumpWifi}</a>
            <a href="#addresses" className={jumpPill}>{c.jumpAddresses}</a>
            <a href="#problems" className={jumpPill}>{c.jumpProblems}</a>
          </div>
        </div>
      </section>

      {/* ── iPhone / Android steps ───────────────────────────────── */}
      <SectionTitle id="iphone">{c.iphoneTitle}</SectionTitle>
      <StepCards steps={c.iphoneSteps} />

      <SectionTitle id="android">{c.androidTitle}</SectionTitle>
      <StepCards steps={c.androidSteps} />

      <div className="mt-6 rounded-[1.75rem] bg-[#eafaf0] p-5 ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a] sm:p-6">
        <p className="text-base font-extrabold text-[#0a2a52] dark:text-white">{c.eidTitle}</p>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#33567d] dark:text-[#cfe4fb]">
          {c.eidText}
        </p>
      </div>

      {/* ── Wi-Fi Calling ────────────────────────────────────────── */}
      <SectionTitle id="wifi-calling">
        <span className="inline-flex items-center gap-2">
          <Wifi className="h-6 w-6 text-[#0b6ae0] dark:text-[#5ea9fb]" /> {c.wifiTitle}
        </span>
      </SectionTitle>
      <p className="mt-3 max-w-3xl text-[15px] font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
        {c.wifiIntro}
      </p>
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {[
          {
            title: c.wifiIphoneTitle,
            steps: c.wifiIphoneSteps,
            mockTitle: "Wi-Fi Calling",
            rows: [
              { label: "Wi-Fi Calling on This iPhone", highlight: true, toggle: true },
              { label: "Emergency Address" },
            ] as MockRow[],
          },
          {
            title: c.wifiAndroidTitle,
            steps: c.wifiAndroidSteps,
            mockTitle: "Wi-Fi calling",
            rows: [
              { label: "Wi-Fi calling", highlight: true, toggle: true },
              { label: "Emergency address" },
            ] as MockRow[],
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]"
          >
            <PhoneMock title={card.mockTitle} rows={card.rows} />
            <p className="mt-4 text-lg font-extrabold text-[#0a2a52] dark:text-white">{card.title}</p>
            <ol className="mt-3 space-y-2.5">
              {card.steps.map((s, i) => (
                <li key={s} className="flex items-start gap-2.5 text-sm font-medium text-[#33567d] dark:text-[#cfe4fb]">
                  <span className="mt-0.5 grid h-5.5 w-5.5 shrink-0 place-items-center rounded-full bg-[#e8f2fe] text-[11px] font-extrabold text-[#0b6ae0] ring-1 ring-[#c9def5] dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-2xl bg-[#fff7e8] px-5 py-4 text-sm font-semibold leading-relaxed text-[#8a5a12] ring-1 ring-[#f3dfae] dark:bg-[#33270e] dark:text-[#f3d9a4] dark:ring-[#5c4718]">
        {c.wifiNote}
      </p>
      <div className="mt-5 rounded-[1.75rem] bg-[#eafaf0] p-6 ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]">
        <p className="text-lg font-extrabold text-[#0a2a52] dark:text-white">{c.checkTitle}</p>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {c.checkItems.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm font-semibold text-[#33567d] dark:text-[#cfe4fb]">
              <span className="mt-0.5 grid h-5.5 w-5.5 shrink-0 place-items-center rounded-full bg-[#16a34a] text-white shadow-md shadow-green-500/30">
                <Check className="h-3.5 w-3.5" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* ── Addresses ────────────────────────────────────────────── */}
      <SectionTitle id="addresses">{c.addrTitle}</SectionTitle>
      <p className="mt-3 max-w-3xl text-[15px] font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
        {c.addrIntro}
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          aria-label={c.addrAllStates}
          className="min-h-12 shrink-0 rounded-full bg-white/95 px-5 py-3 text-sm font-bold text-[#0a2a52] shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] outline-none focus:ring-2 focus:ring-[#2f8ff7] dark:bg-[#0c2542] dark:text-white dark:ring-[#1d4066]"
        >
          <option value="">{c.addrAllStates}</option>
          {WIFI_STATES.map((st) => (
            <option key={st.state} value={st.state}>
              {st.stateName} ({st.state})
            </option>
          ))}
        </select>
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#7d93af]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.addrSearch}
            inputMode="search"
            className="min-h-12 w-full rounded-full bg-white/95 py-3 pl-11 pr-4 text-sm font-semibold text-[#0a2a52] shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] outline-none placeholder:text-[#9db8d4] focus:ring-2 focus:ring-[#2f8ff7] dark:bg-[#0c2542] dark:text-white dark:ring-[#1d4066]"
          />
        </div>
      </div>

      {grouped.map((group) => (
        <div key={group.state} className="mt-7">
          <h3 className="flex items-center gap-2.5 text-lg font-extrabold text-[#0a2a52] dark:text-white">
            <span className="grid h-9 min-w-11 place-items-center rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-2 text-sm font-extrabold text-white shadow-md shadow-blue-500/30">
              {group.state}
            </span>
            {group.stateName}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.rows.map((a) => (
              <AddressCard key={a.line1 + a.zip} a={a} c={c} copied={copied} onCopy={copyText} />
            ))}
          </div>
        </div>
      ))}
      {filtered.length === 0 && (
        <p className="mt-5 text-sm font-semibold text-[#5b7292] dark:text-[#9db8d4]">{c.addrNone}</p>
      )}

      {/* ── Troubleshooting ──────────────────────────────────────── */}
      <SectionTitle id="problems">{c.problemsTitle}</SectionTitle>
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {c.guides.map((guide, gi) => {
          const GuideIcon = gi === 0 ? Smartphone : gi === 1 ? MessagesSquare : Wrench;
          return (
            <div
              key={guide.title}
              className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]"
            >
              <p className="flex items-center gap-2.5 text-lg font-extrabold text-[#0a2a52] dark:text-white">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30">
                  <GuideIcon className="h-4.5 w-4.5" />
                </span>
                {guide.title}
              </p>
              <ol className="mt-4 space-y-2.5">
                {guide.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm font-medium text-[#33567d] dark:text-[#cfe4fb]">
                    <span className="mt-0.5 grid h-5.5 w-5.5 shrink-0 place-items-center rounded-full bg-[#e8f2fe] text-[11px] font-extrabold text-[#0b6ae0] ring-1 ring-[#c9def5] dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">{step.text}</span>
                    {step.badge && (
                      <span
                        className={
                          step.badge === "ON"
                            ? "shrink-0 rounded-full bg-[#eafaf0] px-2.5 py-0.5 text-[11px] font-extrabold text-[#16a34a] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]"
                            : "shrink-0 rounded-full bg-[#fff1f1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#b91c1c] ring-1 ring-[#f6d5d5] dark:bg-[#3a1620] dark:text-[#fca5a5] dark:ring-[#5c2a2a]"
                        }
                      >
                        {step.badge}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              {guide.footer && (
                <p className="mt-4 rounded-xl bg-[#f2f7fe] px-4 py-3 text-[13px] font-bold leading-relaxed text-[#33567d] dark:bg-[#0a2038] dark:text-[#cfe4fb]">
                  {guide.footer}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {c.problems.map((p) => (
          <div
            key={p.q}
            className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]"
          >
            <p className="text-[15px] font-extrabold text-[#0a2a52] dark:text-white">{p.q}</p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">{p.a}</p>
          </div>
        ))}
      </div>

      {/* ── WhatsApp CTA ─────────────────────────────────────────── */}
      <section className="mt-8 rounded-[2rem] bg-gradient-to-br from-[#2bcf5f] to-[#16a34a] p-6 text-center shadow-xl shadow-green-900/20 sm:p-8">
        <p className="text-2xl font-extrabold tracking-tight text-white">{c.ctaTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-relaxed text-[#dcfce7]">{c.ctaText}</p>
        <a
          href="https://wa.me/8801337407497?text=Hello!%20I%20need%20help%20setting%20up%20my%20eSIM."
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-extrabold text-[#15803d] shadow-lg transition hover:brightness-105 active:scale-[0.99]"
        >
          <MessageCircle className="h-5 w-5" /> {c.ctaButton}
        </a>
      </section>
    </div>
  );
}
