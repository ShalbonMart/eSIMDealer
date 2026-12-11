/**
 * Help shared (v37): content + illustrations + section components for
 * the Help hub (/help) and topic pages (/help/iphone, /help/samsung,
 * /help/wifi-iphone, ...). Content reused from the v33-v36 one-page
 * guide; Samsung guide added. Bilingual EN / বাংলা.
 */
import * as React from "react";
import { Link } from "react-router";
import {
  ArrowLeft, ArrowRight, BatteryFull, Bluetooth, Check, ChevronRight, Copy,
  LayoutGrid, LifeBuoy, MapPin, MessageCircle, MessagesSquare, Phone, Plane,
  Plus, QrCode, Search, Signal, Smartphone, Wifi, Wrench, type LucideIcon,
} from "lucide-react";
import { useLang, type Lang } from "~/lib/i18n";
import { WIFI_ADDRESSES, WIFI_STATES, type WifiAddress } from "~/lib/wifi-addresses";

export type HelpContent = (typeof CONTENT)["en"];
export function useHelp() {
  const { lang } = useLang();
  return { lang, c: CONTENT[lang] as HelpContent };
}

/* ── Phone-screen illustration (real iOS / Android settings look) ── */
interface MockRow {
  label: string;
  sub?: string;
  value?: string;
  icon?: LucideIcon;
  color?: string;
  highlight?: boolean;
  toggle?: boolean;
  check?: boolean;
  blueText?: boolean;
}

function QrPattern() {
  return (
    <span className="grid grid-cols-5 gap-[3px] rounded-md bg-white p-2" aria-hidden="true">
      {Array.from({ length: 25 }).map((_, i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-[1px] ${
            [0, 1, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 21, 23, 24].includes(i)
              ? "bg-[#111827]"
              : "bg-[#d1d5db]"
          }`}
        />
      ))}
    </span>
  );
}

function PhoneMock({
  platform,
  title,
  rows,
  qr = false,
  qrLabel,
}: {
  platform: "ios" | "android" | "samsung";
  title: string;
  rows: MockRow[];
  qr?: boolean;
  qrLabel?: string;
}) {
  const ios = platform === "ios";
  const samsung = platform === "samsung";
  return (
    <div className="relative mx-auto w-56 shrink-0">
      {/* side buttons */}
      <span className="absolute -left-[2px] top-20 h-10 w-[3px] rounded bg-[#1f2937]" aria-hidden="true" />
      <span className="absolute -right-[2px] top-24 h-14 w-[3px] rounded bg-[#1f2937]" aria-hidden="true" />
      <div className="rounded-[2.3rem] bg-[#111827] p-[7px] shadow-2xl shadow-blue-900/30 ring-1 ring-black/40">
        <div className={`overflow-hidden rounded-[1.95rem] ${ios ? "bg-[#f2f2f7]" : "bg-[#fbfcff]"}`}>
          {/* status bar */}
          <div className={`relative flex items-center justify-between px-5 pb-1 pt-2.5 text-[10px] font-bold ${qr ? "bg-black text-white" : "text-[#111827]"}`}>
            <span>9:41</span>
            {ios ? (
              <span className="absolute left-1/2 top-2 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-black" aria-hidden="true" />
            ) : (
              <span className="absolute left-1/2 top-2.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-black ring-2 ring-[#374151]" aria-hidden="true" />
            )}
            <span className="flex items-center gap-1" aria-hidden="true">
              <Signal className="h-3 w-3" />
              <Wifi className="h-3 w-3" />
              <span className={`ml-0.5 flex h-[10px] w-[22px] items-center rounded-[3px] border px-[1.5px] ${qr ? "border-white/70" : "border-[#111827]/60"}`}>
                <span className={`h-[5px] w-[13px] rounded-[1px] ${qr ? "bg-white" : "bg-[#111827]"}`} />
              </span>
            </span>
          </div>

          {qr ? (
            /* camera QR scanner */
            <div className="bg-black px-5 pb-6 pt-3">
              <p className="text-center text-[13px] font-semibold text-white">{title}</p>
              <div className="relative mx-auto mt-5 w-fit">
                <span className="absolute -left-3 -top-3 h-7 w-7 rounded-tl-xl border-l-[3px] border-t-[3px] border-[#ffd60a]" aria-hidden="true" />
                <span className="absolute -right-3 -top-3 h-7 w-7 rounded-tr-xl border-r-[3px] border-t-[3px] border-[#ffd60a]" aria-hidden="true" />
                <span className="absolute -bottom-3 -left-3 h-7 w-7 rounded-bl-xl border-b-[3px] border-l-[3px] border-[#ffd60a]" aria-hidden="true" />
                <span className="absolute -bottom-3 -right-3 h-7 w-7 rounded-br-xl border-b-[3px] border-r-[3px] border-[#ffd60a]" aria-hidden="true" />
                <QrPattern />
              </div>
              {qrLabel && (
                <p className="mx-auto mt-6 w-fit rounded-full bg-[#0a84ff] px-4 py-2 text-center text-[12px] font-bold text-white shadow-lg ring-2 ring-[#ffd60a]">
                  {qrLabel}
                </p>
              )}
            </div>
          ) : ios ? (
            /* iOS Settings */
            <div className="px-3.5 pb-5">
              <p className="px-1 pb-2.5 pt-1.5 text-[22px] font-extrabold tracking-tight text-black">{title}</p>
              <div className="overflow-hidden rounded-[14px] bg-white">
                {rows.map((row, i) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className={`relative flex min-h-[46px] items-center gap-2.5 px-3 py-2 ${
                        row.highlight ? "z-10 bg-[#e8f2fe] ring-2 ring-inset ring-[#0a84ff]" : ""
                      }`}
                    >
                      {Icon && (
                        <span
                          className="grid h-[29px] w-[29px] shrink-0 place-items-center rounded-[7px] text-white"
                          style={{ backgroundColor: row.color ?? "#8e8e93" }}
                        >
                          <Icon className="h-[17px] w-[17px]" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[13.5px] leading-tight ${row.blueText ? "font-medium text-[#0a84ff]" : "font-medium text-black"}`}>
                          {row.label}
                        </span>
                        {row.sub && <span className="block text-[11px] leading-tight text-[#8e8e93]">{row.sub}</span>}
                      </span>
                      {row.value && <span className="shrink-0 text-[13px] text-[#8e8e93]">{row.value}</span>}
                      {row.check && <Check className="h-4.5 w-4.5 shrink-0 text-[#0a84ff]" strokeWidth={3} />}
                      {row.toggle ? (
                        <span className="flex h-[30px] w-[51px] shrink-0 items-center justify-end rounded-full bg-[#34c759] px-[2px]" aria-hidden="true">
                          <span className="h-[26px] w-[26px] rounded-full bg-white shadow" />
                        </span>
                      ) : (
                        !row.check && <ChevronRight className="h-4 w-4 shrink-0 text-[#c7c7cc]" />
                      )}
                      {i < rows.length - 1 && (
                        <span className={`absolute bottom-0 right-0 h-px bg-[#e5e5ea] ${Icon ? "left-[54px]" : "left-3"}`} aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : samsung ? (
            /* Samsung One UI Settings */
            <div className="bg-[#f7f7f7] px-3.5 pb-5">
              <p className="px-1 pb-2 pt-2 text-center text-[17px] font-bold tracking-tight text-black">{title}</p>
              <div className="mb-2.5 flex items-center gap-2.5 rounded-full bg-[#ececec] px-4 py-2.5 text-[12.5px] font-medium text-[#666]">
                <Search className="h-4 w-4" /> Search
              </div>
              <div className="space-y-2">
                {rows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div key={row.label} className={`flex min-h-[52px] items-center gap-3 rounded-[18px] bg-white px-3.5 py-2 ${row.highlight ? "ring-2 ring-inset ring-[#0381fe]" : ""}`}>
                      {Icon && (
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: row.color ?? "#0381fe" }}>
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium leading-tight text-black">{row.label}</span>
                        {row.sub && <span className="block text-[11.5px] leading-tight text-[#767676]">{row.sub}</span>}
                      </span>
                      {row.value && <span className="shrink-0 text-[12px] text-[#767676]">{row.value}</span>}
                      {row.check && <Check className="h-4.5 w-4.5 shrink-0 text-[#0381fe]" strokeWidth={3} />}
                      {row.toggle ? (
                        <span className="flex h-[28px] w-[48px] shrink-0 items-center justify-end rounded-full bg-[#0381fe] px-[3px]" aria-hidden="true">
                          <span className="h-[22px] w-[22px] rounded-full bg-white shadow" />
                        </span>
                      ) : (!row.check && <ChevronRight className="h-4 w-4 shrink-0 text-[#bdbdbd]" />)}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Android (Pixel) Settings */
            <div className="px-3.5 pb-5">
              <p className="px-1 pb-2 pt-1.5 text-[20px] font-medium tracking-tight text-[#1f1f1f]">{title}</p>
              <div className="mb-2 flex items-center gap-2.5 rounded-full bg-[#e9eef6] px-4 py-2.5 text-[12.5px] font-medium text-[#444746]">
                <Search className="h-4 w-4" /> Search settings
              </div>
              <div>
                {rows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className={`flex min-h-[52px] items-center gap-3.5 rounded-2xl px-2.5 py-2 ${
                        row.highlight ? "bg-[#d3e3fd] ring-2 ring-inset ring-[#0b57d0]" : ""
                      }`}
                    >
                      {Icon && (
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e9eef6] text-[#444746]">
                          <Icon className="h-[19px] w-[19px]" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium leading-tight text-[#1f1f1f]">{row.label}</span>
                        {row.sub && <span className="block text-[11.5px] leading-tight text-[#5f6368]">{row.sub}</span>}
                      </span>
                      {row.value && <span className="shrink-0 text-[12px] text-[#5f6368]">{row.value}</span>}
                      {row.check && <Check className="h-4.5 w-4.5 shrink-0 text-[#0b57d0]" strokeWidth={3} />}
                      {row.toggle && (
                        <span className="flex h-[30px] w-[52px] shrink-0 items-center justify-end rounded-full bg-[#0b57d0] px-[3px]" aria-hidden="true">
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
                            <Check className="h-3.5 w-3.5 text-[#0b57d0]" strokeWidth={3.5} />
                          </span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export interface Step {
  title: string;
  text: string;
  mockTitle: string;
  rows: MockRow[];
  qr?: boolean;
  qrLabel?: string;
}

export const CONTENT: Record<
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
    samsungTitle: string;
    samsungSteps: Step[];
    samsungNote: string;
    hubTitle: string;
    hubSub: string;
    hubSearch: string;
    hubNone: string;
    backHelp: string;
    prevTopic: string;
    nextTopic: string;
    topics: Record<string, { title: string; desc: string }>;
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
          { label: "Airplane Mode", icon: Plane, color: "#ff9500" },
          { label: "Wi-Fi", icon: Wifi, color: "#0a84ff", value: "Home" },
          { label: "Bluetooth", icon: Bluetooth, color: "#0a84ff", value: "On" },
          { label: "Cellular", icon: Signal, color: "#34c759", highlight: true },
        ],
      },
      {
        title: "Tap “Add eSIM”",
        text: "Scroll down and tap Add eSIM (Add Cellular Plan on older iOS).",
        mockTitle: "Cellular",
        rows: [
          { label: "Primary", sub: "On", check: true },
          { label: "Add eSIM", blueText: true, highlight: true },
        ],
      },
      {
        title: "Scan the QR code",
        text: "Choose Use QR Code and point the camera at the QR code we sent you. Stay connected to Wi-Fi.",
        mockTitle: "Add eSIM",
        qr: true,
        qrLabel: "Use QR Code",
        rows: [],
      },
      {
        title: "Label & set default",
        text: "Name the new line (for example T-Mobile), choose it as your default line for calls and mobile data, then tap Continue / Done.",
        mockTitle: "Default Line",
        rows: [
          { label: "T-Mobile", sub: "+1 (503) 555-0100", check: true, highlight: true },
          { label: "Mobile Data", value: "T-Mobile" },
        ],
      },
    ],
    androidSteps: [
      {
        title: "Settings → Network & Internet",
        text: "Open Settings and tap Network & Internet (on Samsung: Connections).",
        mockTitle: "Settings",
        rows: [
          { label: "Network & Internet", sub: "Wi-Fi, mobile, data usage", icon: Wifi, highlight: true },
          { label: "Connected devices", sub: "Bluetooth, pairing", icon: Bluetooth },
          { label: "Apps", sub: "Recent apps, default apps", icon: LayoutGrid },
          { label: "Battery", sub: "82%", icon: BatteryFull },
        ],
      },
      {
        title: "SIMs → Add eSIM",
        text: "Tap SIMs (SIM manager on Samsung), then Add eSIM / + Add mobile plan.",
        mockTitle: "SIMs",
        rows: [
          { label: "SIM 1", sub: "On", icon: Signal },
          { label: "Add eSIM", sub: "Download a new SIM", icon: Plus, highlight: true },
        ],
      },
      {
        title: "Download a SIM instead",
        text: "Choose Download a SIM instead and scan the QR code we sent you. Stay connected to Wi-Fi.",
        mockTitle: "Add eSIM",
        qr: true,
        qrLabel: "Download a SIM instead",
        rows: [],
      },
      {
        title: "Turn it on",
        text: "Turn on the new eSIM and set it as the preferred SIM for mobile data and calls.",
        mockTitle: "SIMs",
        rows: [
          { label: "T-Mobile eSIM", sub: "On · +1 (503) 555-0100", highlight: true, toggle: true },
          { label: "Mobile data", sub: "T-Mobile", icon: Signal },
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
    samsungTitle: "Add eSIM on Samsung",
    samsungSteps: [
      {
        title: "Settings → Connections",
        text: "Open Settings and tap Connections.",
        mockTitle: "Settings",
        rows: [
          { label: "Connections", sub: "Wi-Fi, Bluetooth, SIM manager", icon: Wifi, color: "#0381fe", highlight: true },
          { label: "Connected devices", sub: "Bluetooth, pairing", icon: Bluetooth, color: "#00b7c3" },
          { label: "Apps", sub: "Default apps, app settings", icon: LayoutGrid, color: "#ff8a00" },
          { label: "Battery", sub: "82%", icon: BatteryFull, color: "#34c759" },
        ],
      },
      {
        title: "SIM manager → Add eSIM",
        text: "Tap SIM manager, then tap Add eSIM.",
        mockTitle: "SIM manager",
        rows: [
          { label: "SIM 1", sub: "On", icon: Signal, color: "#0381fe" },
          { label: "Add eSIM", sub: "Scan QR code or enter code", icon: Plus, color: "#7c4dff", highlight: true },
        ],
      },
      {
        title: "Scan QR code",
        text: "Tap Scan QR code and point the camera at the QR code we sent you. Stay connected to Wi-Fi. (No QR? Tap Enter activation code and paste the code we sent.)",
        mockTitle: "Add eSIM",
        qr: true,
        qrLabel: "Scan QR code",
        rows: [],
      },
      {
        title: "Turn on & set primary",
        text: "When the plan downloads, turn the eSIM ON and set it as Primary for calls, messages and mobile data. Also turn ON Data roaming for this SIM (Connections → Mobile networks → Data roaming).",
        mockTitle: "SIM manager",
        rows: [
          { label: "T-Mobile eSIM", sub: "Primary · +1 (503) 555-0100", highlight: true, toggle: true },
          { label: "Mobile data", sub: "T-Mobile eSIM", icon: Signal, color: "#0381fe" },
          { label: "Data roaming", sub: "On", icon: Plane, color: "#ff8a00", toggle: true },
        ],
      },
    ],
    samsungNote: "Samsung Wi-Fi Calling: Phone app → ⋮ → Settings → Wi-Fi Calling, turn it ON and add the emergency address. If you don't see Add eSIM, your Samsung model may not support eSIM — message us on WhatsApp with your model number.",
    hubTitle: "How can we help?",
    hubSub: "Pick your topic — each guide opens on its own page with pictures, so you only see what you need.",
    hubSearch: "Search guides… e.g. iPhone, Wi-Fi, RCS",
    hubNone: "No guide matches your search.",
    backHelp: "All help topics",
    prevTopic: "Previous",
    nextTopic: "Next",
    topics: {
      iphone: { title: "Add eSIM on iPhone", desc: "Scan the QR code and set your default line — 4 picture steps." },
      android: { title: "Add eSIM on Android", desc: "Pixel & other Android phones — download the SIM and turn it on." },
      samsung: { title: "Add eSIM on Samsung", desc: "One UI SIM manager steps — scan QR or enter the activation code." },
      "wifi-iphone": { title: "Wi-Fi Calling on iPhone", desc: "Call over Wi-Fi with your US number + emergency address." },
      "wifi-android": { title: "Wi-Fi Calling on Android", desc: "Turn on Wi-Fi calling on Android & Samsung phones." },
      troubleshooting: { title: "Problems & fixes", desc: "No signal, no data, RCS / iMessage fixes and the setup checklist." },
      addresses: { title: "Emergency addresses", desc: "255 ready US addresses for Wi-Fi Calling — tap to copy each field." },
    },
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
          { label: "Airplane Mode", icon: Plane, color: "#ff9500" },
          { label: "Wi-Fi", icon: Wifi, color: "#0a84ff", value: "Home" },
          { label: "Bluetooth", icon: Bluetooth, color: "#0a84ff", value: "On" },
          { label: "Cellular", icon: Signal, color: "#34c759", highlight: true },
        ],
      },
      {
        title: "“Add eSIM”-এ ট্যাপ করুন",
        text: "নিচে স্ক্রল করে Add eSIM-এ ট্যাপ করুন (পুরনো iOS-এ Add Cellular Plan)।",
        mockTitle: "Cellular",
        rows: [
          { label: "Primary", sub: "On", check: true },
          { label: "Add eSIM", blueText: true, highlight: true },
        ],
      },
      {
        title: "QR কোড স্ক্যান করুন",
        text: "Use QR Code বেছে নিন এবং আমরা যে QR কোড পাঠিয়েছি সেটিতে ক্যামেরা ধরুন। Wi-Fi-তে কানেক্ট থাকুন।",
        mockTitle: "Add eSIM",
        qr: true,
        qrLabel: "Use QR Code",
        rows: [],
      },
      {
        title: "নাম দিন ও ডিফল্ট করুন",
        text: "নতুন লাইনটির নাম দিন (যেমন T-Mobile), কল ও মোবাইল ডেটার জন্য এটিকে ডিফল্ট লাইন বেছে নিন, তারপর Continue / Done চাপুন।",
        mockTitle: "Default Line",
        rows: [
          { label: "T-Mobile", sub: "+1 (503) 555-0100", check: true, highlight: true },
          { label: "Mobile Data", value: "T-Mobile" },
        ],
      },
    ],
    androidSteps: [
      {
        title: "Settings → Network & Internet",
        text: "Settings খুলে Network & Internet-এ ট্যাপ করুন (Samsung-এ Connections)।",
        mockTitle: "Settings",
        rows: [
          { label: "Network & Internet", sub: "Wi-Fi, mobile, data usage", icon: Wifi, highlight: true },
          { label: "Connected devices", sub: "Bluetooth, pairing", icon: Bluetooth },
          { label: "Apps", sub: "Recent apps, default apps", icon: LayoutGrid },
          { label: "Battery", sub: "82%", icon: BatteryFull },
        ],
      },
      {
        title: "SIMs → Add eSIM",
        text: "SIMs-এ ট্যাপ করুন (Samsung-এ SIM manager), তারপর Add eSIM / + Add mobile plan।",
        mockTitle: "SIMs",
        rows: [
          { label: "SIM 1", sub: "On", icon: Signal },
          { label: "Add eSIM", sub: "Download a new SIM", icon: Plus, highlight: true },
        ],
      },
      {
        title: "Download a SIM instead",
        text: "Download a SIM instead বেছে নিন এবং আমরা যে QR কোড পাঠিয়েছি সেটি স্ক্যান করুন। Wi-Fi-তে কানেক্ট থাকুন।",
        mockTitle: "Add eSIM",
        qr: true,
        qrLabel: "Download a SIM instead",
        rows: [],
      },
      {
        title: "চালু করুন",
        text: "নতুন eSIM-টি চালু করুন এবং মোবাইল ডেটা ও কলের জন্য এটিকে preferred SIM করে দিন।",
        mockTitle: "SIMs",
        rows: [
          { label: "T-Mobile eSIM", sub: "On · +1 (503) 555-0100", highlight: true, toggle: true },
          { label: "Mobile data", sub: "T-Mobile", icon: Signal },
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
    samsungTitle: "Samsung-এ eSIM যোগ করুন",
    samsungSteps: [
      {
        title: "Settings → Connections",
        text: "Settings খুলে Connections-এ ট্যাপ করুন।",
        mockTitle: "Settings",
        rows: [
          { label: "Connections", sub: "Wi-Fi, Bluetooth, SIM manager", icon: Wifi, color: "#0381fe", highlight: true },
          { label: "Connected devices", sub: "Bluetooth, pairing", icon: Bluetooth, color: "#00b7c3" },
          { label: "Apps", sub: "Default apps, app settings", icon: LayoutGrid, color: "#ff8a00" },
          { label: "Battery", sub: "82%", icon: BatteryFull, color: "#34c759" },
        ],
      },
      {
        title: "SIM manager → Add eSIM",
        text: "SIM manager-এ ট্যাপ করুন, তারপর Add eSIM চাপুন।",
        mockTitle: "SIM manager",
        rows: [
          { label: "SIM 1", sub: "On", icon: Signal, color: "#0381fe" },
          { label: "Add eSIM", sub: "Scan QR code or enter code", icon: Plus, color: "#7c4dff", highlight: true },
        ],
      },
      {
        title: "QR কোড স্ক্যান করুন",
        text: "Scan QR code চাপুন এবং আমরা যে QR কোড পাঠিয়েছি সেটিতে ক্যামেরা ধরুন। Wi-Fi-তে কানেক্ট থাকুন। (QR নেই? Enter activation code চেপে আমরা যে কোড পাঠিয়েছি সেটি বসান।)",
        mockTitle: "Add eSIM",
        qr: true,
        qrLabel: "Scan QR code",
        rows: [],
      },
      {
        title: "চালু করে Primary করুন",
        text: "প্ল্যান ডাউনলোড হলে eSIM চালু (ON) করুন এবং কল, মেসেজ ও মোবাইল ডেটার জন্য Primary করে দিন। এই SIM-এর জন্য Data roaming-ও চালু করুন (Connections → Mobile networks → Data roaming)।",
        mockTitle: "SIM manager",
        rows: [
          { label: "T-Mobile eSIM", sub: "Primary · +1 (503) 555-0100", highlight: true, toggle: true },
          { label: "Mobile data", sub: "T-Mobile eSIM", icon: Signal, color: "#0381fe" },
          { label: "Data roaming", sub: "On", icon: Plane, color: "#ff8a00", toggle: true },
        ],
      },
    ],
    samsungNote: "Samsung Wi-Fi Calling: Phone অ্যাপ → ⋮ → Settings → Wi-Fi Calling চালু (ON) করে ইমার্জেন্সি অ্যাড্রেস দিন। Add eSIM অপশন না দেখলে আপনার Samsung মডেলে eSIM সাপোর্ট নাও থাকতে পারে — মডেল নম্বরসহ WhatsApp-এ মেসেজ দিন।",
    hubTitle: "কীভাবে সাহায্য করতে পারি?",
    hubSub: "আপনার বিষয়টি বেছে নিন — প্রতিটি গাইড ছবিসহ আলাদা পেজে খুলবে, শুধু যেটা দরকার সেটাই দেখবেন।",
    hubSearch: "গাইড খুঁজুন… যেমন iPhone, Wi-Fi, RCS",
    hubNone: "আপনার খোঁজার সাথে মিলে এমন গাইড নেই।",
    backHelp: "সব হেল্প টপিক",
    prevTopic: "আগেরটি",
    nextTopic: "পরেরটি",
    topics: {
      iphone: { title: "iPhone-এ eSIM যোগ করুন", desc: "QR কোড স্ক্যান করে ডিফল্ট লাইন সেট করুন — ছবিসহ ৪টি ধাপ।" },
      android: { title: "Android-এ eSIM যোগ করুন", desc: "Pixel ও অন্য Android ফোন — SIM ডাউনলোড করে চালু করুন।" },
      samsung: { title: "Samsung-এ eSIM যোগ করুন", desc: "One UI SIM manager-এর ধাপ — QR স্ক্যান বা activation code দিন।" },
      "wifi-iphone": { title: "iPhone-এ Wi-Fi Calling", desc: "US নম্বর দিয়ে Wi-Fi-তে কল করুন + ইমার্জেন্সি অ্যাড্রেস।" },
      "wifi-android": { title: "Android-এ Wi-Fi Calling", desc: "Android ও Samsung ফোনে Wi-Fi calling চালু করুন।" },
      troubleshooting: { title: "সমস্যা ও সমাধান", desc: "সিগন্যাল নেই, ডেটা নেই, RCS / iMessage ফিক্স ও সেটআপ চেকলিস্ট।" },
      addresses: { title: "ইমার্জেন্সি অ্যাড্রেস", desc: "Wi-Fi Calling-এর জন্য ২৫৫টি তৈরি US অ্যাড্রেস — ট্যাপ করে কপি করুন।" },
    },
    ctaTitle: "তবু আটকে আছেন?",
    ctaText: "যেখানে আটকে আছেন তার স্ক্রিনশট পাঠান — WhatsApp-এ আমরা গাইড করে দেব।",
    ctaButton: "WhatsApp-এ চ্যাট করুন",
  },
};

export function StepCards({ steps, platform }: { steps: Step[]; platform: "ios" | "android" | "samsung" }) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {steps.map((step, i) => (
        <div
          key={step.title}
          className="rounded-[1.75rem] bg-white/95 p-5 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]"
        >
          <PhoneMock platform={platform} title={step.mockTitle} rows={step.rows} qr={step.qr} qrLabel={step.qrLabel} />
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

export function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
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


/* ── Topics ─────────────────────────────────────────────────────── */
export const TOPIC_SLUGS = [
  "iphone", "android", "samsung", "wifi-iphone", "wifi-android",
  "troubleshooting", "addresses",
] as const;
export type TopicSlug = (typeof TOPIC_SLUGS)[number];

const TOPIC_ART: Record<TopicSlug, { gradient: string; icon: LucideIcon }> = {
  iphone: { gradient: "from-[#2f8ff7] to-[#0b6ae0]", icon: Smartphone },
  android: { gradient: "from-[#2bcf5f] to-[#128a43]", icon: Smartphone },
  samsung: { gradient: "from-[#7c4dff] to-[#3d2bd6]", icon: Smartphone },
  "wifi-iphone": { gradient: "from-[#00b7c3] to-[#0277bd]", icon: Wifi },
  "wifi-android": { gradient: "from-[#00a98f] to-[#00695c]", icon: Wifi },
  troubleshooting: { gradient: "from-[#ff8a00] to-[#e65100]", icon: Wrench },
  addresses: { gradient: "from-[#ec407a] to-[#ad1457]", icon: MapPin },
};

/** Thumbnail: mini phone mock + gradient, per topic. */
export function TopicThumb({ slug }: { slug: TopicSlug }) {
  const art = TOPIC_ART[slug];
  const Icon = art.icon;
  return (
    <span className={`relative block h-36 overflow-hidden bg-gradient-to-br ${art.gradient}`} aria-hidden="true">
      <span className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-white/15" />
      <span className="absolute -bottom-14 right-10 h-36 w-36 rounded-full bg-black/10" />
      {/* mini phone */}
      <span className="absolute bottom-[-26px] right-5 block w-[74px] rotate-[8deg] rounded-[16px] bg-[#111827] p-[4px] shadow-2xl transition-transform duration-300 group-hover:rotate-[3deg] group-hover:-translate-y-1">
        <span className="block rounded-[13px] bg-white px-2 pb-3 pt-2">
          <span className="mx-auto block h-[5px] w-7 rounded-full bg-black" />
          <span className={`mt-2.5 grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ${art.gradient} text-white`}>
            <Icon className="h-5 w-5" />
          </span>
          <span className="mt-2 block h-1.5 w-full rounded-full bg-[#e5e7eb]" />
          <span className="mt-1.5 block h-1.5 w-2/3 rounded-full bg-[#e5e7eb]" />
          <span className="mt-2.5 flex items-center gap-1 text-[#111827]">
            <QrCode className="h-4 w-4" />
            <span className="h-1.5 flex-1 rounded-full bg-[#dbeafe]" />
          </span>
        </span>
      </span>
      <span className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-2xl bg-white/20 text-white shadow-lg ring-1 ring-white/40 backdrop-blur-sm">
        <Icon className="h-6 w-6" />
      </span>
    </span>
  );
}

export function WhatsAppCta({ c }: { c: HelpContent }) {
  return (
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
  );
}

/** Topic page shell: back link, hero, content, prev/next, CTA. */
export function TopicShell({
  slug,
  children,
}: {
  slug: TopicSlug;
  children: React.ReactNode;
}) {
  const { c } = useHelp();
  const idx = TOPIC_SLUGS.indexOf(slug);
  const prev = idx > 0 ? TOPIC_SLUGS[idx - 1] : null;
  const next = idx < TOPIC_SLUGS.length - 1 ? TOPIC_SLUGS[idx + 1] : null;
  const topic = c.topics[slug];
  return (
    <div className="pb-10 pt-4">
      <Link
        to="/help"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/95 px-4 text-sm font-extrabold text-[#0b6ae0] shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] transition hover:bg-[#eef5fd] dark:bg-[#0c2542] dark:text-[#5ea9fb] dark:ring-[#1d4066]"
      >
        <ArrowLeft className="h-4 w-4" /> {c.backHelp}
      </Link>
      <section className="group relative mt-4 overflow-hidden rounded-[2rem] bg-white/95 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
        <TopicThumb slug={slug} />
        <div className="p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f2fe] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0b6ae0] ring-1 ring-[#c9def5] dark:bg-[#123258] dark:text-[#5ea9fb] dark:ring-[#1d4066]">
            <LifeBuoy className="h-3.5 w-3.5" /> {c.chip}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white sm:text-4xl">
            {topic.title}
          </h1>
          <p className="mt-2 max-w-xl text-[15px] font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
            {topic.desc}
          </p>
        </div>
      </section>
      {children}
      <nav className="mt-8 grid grid-cols-2 gap-3">
        {prev ? (
          <Link to={`/help/${prev}`} className="rounded-[1.5rem] bg-white/95 p-4 shadow-md shadow-blue-900/5 ring-1 ring-white transition hover:-translate-y-0.5 dark:bg-[#0c2542] dark:ring-[#1d4066]">
            <span className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-[#7d93af]"><ArrowLeft className="h-3.5 w-3.5" /> {c.prevTopic}</span>
            <span className="mt-1 block text-sm font-extrabold text-[#0a2a52] dark:text-white">{c.topics[prev].title}</span>
          </Link>
        ) : <span />}
        {next && (
          <Link to={`/help/${next}`} className="rounded-[1.5rem] bg-white/95 p-4 text-right shadow-md shadow-blue-900/5 ring-1 ring-white transition hover:-translate-y-0.5 dark:bg-[#0c2542] dark:ring-[#1d4066]">
            <span className="flex items-center justify-end gap-1 text-xs font-extrabold uppercase tracking-wide text-[#7d93af]">{c.nextTopic} <ArrowRight className="h-3.5 w-3.5" /></span>
            <span className="mt-1 block text-sm font-extrabold text-[#0a2a52] dark:text-white">{c.topics[next].title}</span>
          </Link>
        )}
      </nav>
      <WhatsAppCta c={c} />
    </div>
  );
}

export function EidNote({ c }: { c: HelpContent }) {
  return (
    <div className="mt-6 rounded-[1.75rem] bg-[#eafaf0] p-5 ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a] sm:p-6">
      <p className="text-base font-extrabold text-[#0a2a52] dark:text-white">{c.eidTitle}</p>
      <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#33567d] dark:text-[#cfe4fb]">{c.eidText}</p>
    </div>
  );
}

export function Checklist({ c }: { c: HelpContent }) {
  return (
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
  );
}

export function WifiCard({
  c,
  platform,
}: {
  c: HelpContent;
  platform: "ios" | "android";
}) {
  const card =
    platform === "ios"
      ? {
          title: c.wifiIphoneTitle,
          steps: c.wifiIphoneSteps,
          mockTitle: "Wi-Fi Calling",
          rows: [
            { label: "Wi-Fi Calling on This iPhone", highlight: true, toggle: true },
            { label: "Emergency Address", value: "Add" },
          ] as MockRow[],
        }
      : {
          title: c.wifiAndroidTitle,
          steps: c.wifiAndroidSteps,
          mockTitle: "Wi-Fi calling",
          rows: [
            { label: "Wi-Fi calling", sub: "On", icon: Phone, highlight: true, toggle: true },
            { label: "Emergency address", sub: "Add address", icon: Wifi },
          ] as MockRow[],
        };
  return (
    <div className="mt-5 rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
      <PhoneMock platform={platform} title={card.mockTitle} rows={card.rows} />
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
      <p className="mt-4 rounded-2xl bg-[#fff7e8] px-5 py-4 text-sm font-semibold leading-relaxed text-[#8a5a12] ring-1 ring-[#f3dfae] dark:bg-[#33270e] dark:text-[#f3d9a4] dark:ring-[#5c4718]">
        {c.wifiNote}
      </p>
      <Link
        to="/help/addresses"
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-6 text-sm font-extrabold text-white shadow-lg shadow-blue-500/30 transition hover:brightness-105"
      >
        <MapPin className="h-4.5 w-4.5" /> {c.topics.addresses.title}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function GuidesAndProblems({ c }: { c: HelpContent }) {
  return (
    <>
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {c.guides.map((guide, gi) => {
          const GuideIcon = gi === 0 ? Smartphone : gi === 1 ? MessagesSquare : Wrench;
          return (
            <div key={guide.title} className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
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
                      <span className={step.badge === "ON"
                        ? "shrink-0 rounded-full bg-[#eafaf0] px-2.5 py-0.5 text-[11px] font-extrabold text-[#16a34a] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:ring-[#1d5c3a]"
                        : "shrink-0 rounded-full bg-[#fff1f1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#b91c1c] ring-1 ring-[#f6d5d5] dark:bg-[#3a1620] dark:text-[#fca5a5] dark:ring-[#5c2a2a]"}>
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
          <div key={p.q} className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066]">
            <p className="text-[15px] font-extrabold text-[#0a2a52] dark:text-white">{p.q}</p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">{p.a}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export function AddressesSection({ c }: { c: HelpContent }) {
  const [query, setQuery] = React.useState("");
  const [stateFilter, setStateFilter] = React.useState("");
  const [copied, setCopied] = React.useState<string | null>(null);
  const filtered = WIFI_ADDRESSES.filter((a) => {
    if (stateFilter && a.state !== stateFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.area.includes(q) || a.city.toLowerCase().includes(q) ||
      a.state.toLowerCase() === q || a.stateName.toLowerCase().includes(q) ||
      a.zip.includes(q) || a.line1.toLowerCase().includes(q)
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
    } catch { /* clipboard unavailable */ }
  };
  return (
    <>
      <p className="mt-5 max-w-3xl text-[15px] font-medium leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">{c.addrIntro}</p>
      <div className="sticky top-2 z-20 mt-5 flex flex-col gap-3 rounded-[1.5rem] bg-white/85 p-3 shadow-lg shadow-blue-900/5 ring-1 ring-white backdrop-blur-md dark:bg-[#0c2542]/85 dark:ring-[#1d4066] sm:flex-row">
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          aria-label={c.addrAllStates}
          className="min-h-12 shrink-0 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#0a2a52] shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] outline-none focus:ring-2 focus:ring-[#2f8ff7] dark:bg-[#0a2038] dark:text-white dark:ring-[#1d4066]"
        >
          <option value="">{c.addrAllStates}</option>
          {WIFI_STATES.map((st) => (
            <option key={st.state} value={st.state}>{st.stateName} ({st.state})</option>
          ))}
        </select>
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#7d93af]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.addrSearch}
            inputMode="search"
            className="min-h-12 w-full rounded-full bg-white py-3 pl-11 pr-4 text-sm font-semibold text-[#0a2a52] shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] outline-none placeholder:text-[#9db8d4] focus:ring-2 focus:ring-[#2f8ff7] dark:bg-[#0a2038] dark:text-white dark:ring-[#1d4066]"
          />
        </div>
      </div>
      {grouped.map((group) => (
        <div key={group.state} className="mt-7">
          <h3 className="flex items-center gap-2.5 text-lg font-extrabold text-[#0a2a52] dark:text-white">
            <span className="grid h-9 min-w-11 place-items-center rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-2 text-sm font-extrabold text-white shadow-md shadow-blue-500/30">{group.state}</span>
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
    </>
  );
}
