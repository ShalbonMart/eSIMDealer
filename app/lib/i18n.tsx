/**
 * Site language (v33): English + Bangla. The header toggle switches
 * the whole site chrome and the Shop / Activation / Checkout / Help
 * pages; the choice is remembered in localStorage. Product names and
 * policy pages stay in English for now.
 */
import * as React from "react";

export type Lang = "en" | "bn";

const STRINGS: Record<string, { en: string; bn: string }> = {
  /* Navigation + account */
  "nav.home": { en: "Home", bn: "হোম" },
  "nav.shop": { en: "Shop", bn: "শপ" },
  "nav.activation": { en: "Activation", bn: "অ্যাক্টিভেশন" },
  "nav.help": { en: "Help", bn: "হেল্প" },
  "nav.zip": { en: "ZIP Finder", bn: "ZIP খুঁজুন" },
  "nav.proxy": { en: "Proxy", bn: "প্রক্সি" },
  "nav.blog": { en: "Blog", bn: "ব্লগ" },
  "nav.faq": { en: "FAQ", bn: "জিজ্ঞাসা" },
  "nav.contact": { en: "Contact", bn: "যোগাযোগ" },
  "auth.login": { en: "Log in", bn: "লগ ইন" },
  "auth.signup": { en: "Sign Up", bn: "সাইন আপ" },
  "auth.logout": { en: "Log out", bn: "লগ আউট" },
  "auth.myAddresses": { en: "My Addresses", bn: "আমার অ্যাড্রেস" },
  /* Footer */
  "footer.tag": { en: "Fast • Secure • Reliable", bn: "দ্রুত • নিরাপদ • নির্ভরযোগ্য" },
  "footer.note": {
    en: "Free temporary email for sign-ups and verification codes. Mail stays until you delete it.",
    bn: "সাইন-আপ ও ভেরিফিকেশন কোডের জন্য ফ্রি টেম্পোরারি ইমেইল। আপনি ডিলিট না করা পর্যন্ত মেইল থেকে যায়।",
  },
  "footer.terms": { en: "Terms of Service", bn: "সার্ভিসের শর্তাবলি" },
  "footer.privacy": { en: "Privacy Policy", bn: "গোপনীয়তা নীতি" },
  "footer.refund": { en: "Refund Policy", bn: "রিফান্ড নীতি" },
  /* Shop */
  "shop.chip": { en: "Premium eSIM Store", bn: "প্রিমিয়াম eSIM স্টোর" },
  "shop.title": { en: "Shop", bn: "শপ" },
  "shop.sub": {
    en: "Original T-Mobile, AT&T, Lycamobile and more eSIM plans — order in one tap on WhatsApp and get fast delivery by email.",
    bn: "অরিজিনাল T-Mobile, AT&T, Lycamobile সহ আরও eSIM প্ল্যান — WhatsApp-এ এক ট্যাপে অর্ডার করুন, ইমেইলে দ্রুত ডেলিভারি পান।",
  },
  "shop.instant": { en: "Instant delivery", bn: "ইনস্ট্যান্ট ডেলিভারি" },
  "shop.trusted": { en: "Trusted seller", bn: "বিশ্বস্ত বিক্রেতা" },
  "shop.whatsappSupport": { en: "WhatsApp support", bn: "WhatsApp সাপোর্ট" },
  "shop.order": { en: "Order on WhatsApp", bn: "WhatsApp-এ অর্ডার করুন" },
  "shop.fastReply": {
    en: "Fast reply · Instant delivery after payment",
    bn: "দ্রুত রিপ্লাই · পেমেন্টের পর ইনস্ট্যান্ট ডেলিভারি",
  },
  "shop.notePre": {
    en: "Buying an eSIM activation? Use a free inbox from the",
    bn: "eSIM অ্যাক্টিভেশন কিনছেন?",
  },
  "shop.noteLink": { en: "home page", bn: "হোম পেজের" },
  "shop.notePost": {
    en: "as your activation email — the QR code and details land right in it.",
    bn: "ফ্রি ইনবক্সটি অ্যাক্টিভেশন ইমেইল হিসেবে ব্যবহার করুন — QR কোড ও বিস্তারিত সরাসরি সেখানেই পাবেন।",
  },
  /* Activation */
  "act.chip": { en: "eSIM Activation & Renewal", bn: "eSIM অ্যাক্টিভেশন ও রিনিউ" },
  "act.title": { en: "Activate or renew your eSIM", bn: "আপনার eSIM অ্যাক্টিভেট বা রিনিউ করুন" },
  "act.sub": {
    en: "New activation needs your phone's IMEI and EID. Renewal only needs your number — then confirm the order on the checkout page.",
    bn: "নতুন অ্যাক্টিভেশনে ফোনের IMEI ও EID লাগবে। রিনিউতে শুধু নম্বরই যথেষ্ট — তারপর চেকআউট পেজে অর্ডার কনফার্ম করুন।",
  },
  "act.fast": { en: "Fast activation", bn: "দ্রুত অ্যাক্টিভেশন" },
  "act.newNumbers": { en: "New activation numbers", bn: "নতুন অ্যাক্টিভেশন নম্বর" },
  "act.choose": { en: "Choose your eSIM", bn: "আপনার eSIM বেছে নিন" },
  "act.groupNew": { en: "New activation", bn: "নতুন অ্যাক্টিভেশন" },
  "act.groupRenew": { en: "Renewal (1 more month)", bn: "রিনিউ (আরও ১ মাস)" },
  "act.bannerNew": { en: "New activation", bn: "নতুন অ্যাক্টিভেশন" },
  "act.bannerRenew": { en: "Renewal · 1 more month", bn: "রিনিউ · আরও ১ মাস" },
  "act.firstName": { en: "First name", bn: "নামের প্রথম অংশ" },
  "act.lastName": { en: "Last name", bn: "নামের শেষ অংশ" },
  "act.imei": { en: "IMEI", bn: "IMEI" },
  "act.imeiHint": {
    en: "Dial *#06# on your phone to see the IMEI (15 digits).",
    bn: "IMEI দেখতে ফোনে *#06# ডায়াল করুন (১৫ ডিজিট)।",
  },
  "act.eid": { en: "EID", bn: "EID" },
  "act.eidHint": {
    en: "The 32-digit EID is shown with the IMEI (*#06#) or in Settings → About.",
    bn: "৩২ ডিজিটের EID IMEI-এর সাথেই দেখা যায় (*#06#) অথবা Settings → About-এ।",
  },
  "act.areaCode": { en: "Area code", bn: "এরিয়া কোড" },
  "act.areaHint": { en: "For your new number, e.g. 503.", bn: "আপনার নতুন নম্বরের জন্য, যেমন 503।" },
  "act.zip": { en: "ZIP code", bn: "ZIP কোড" },
  "act.whatsapp": { en: "WhatsApp number", bn: "WhatsApp নম্বর" },
  "act.agree": {
    en: "I agree that my phone supports eSIM. I understand activation is not possible on a phone without eSIM support.",
    bn: "আমি সম্মত যে আমার ফোন eSIM সাপোর্ট করে। আমি বুঝি eSIM সাপোর্ট ছাড়া ফোনে অ্যাক্টিভেশন সম্ভব নয়।",
  },
  "act.number": { en: "Your number", bn: "আপনার নম্বর" },
  "act.numberHint": {
    en: "The eSIM number you want to renew for 1 more month.",
    bn: "যে eSIM নম্বরটি আরও ১ মাস রিনিউ করতে চান।",
  },
  "act.pin": { en: "PIN (optional)", bn: "PIN (ঐচ্ছিক)" },
  "act.email": { en: "Email", bn: "ইমেইল" },
  "act.continue": { en: "Continue to checkout →", bn: "চেকআউটে যান →" },
  "act.noPaymentYet": {
    en: "No payment is taken yet — you confirm the order and pay on the next step.",
    bn: "এখনো কোনো পেমেন্ট নেওয়া হয়নি — পরের ধাপে অর্ডার কনফার্ম করে পেমেন্ট করুন।",
  },
  /* Activation errors */
  "err.product": { en: "Please choose a product.", bn: "অনুগ্রহ করে একটি প্রোডাক্ট বেছে নিন।" },
  "err.first": { en: "Please enter your first name.", bn: "অনুগ্রহ করে নামের প্রথম অংশ দিন।" },
  "err.last": { en: "Please enter your last name.", bn: "অনুগ্রহ করে নামের শেষ অংশ দিন।" },
  "err.imei": {
    en: "Please enter the correct 15-digit IMEI of your phone (dial *#06# to find it).",
    bn: "ফোনের সঠিক ১৫ ডিজিটের IMEI দিন (*#06# ডায়াল করে দেখুন)।",
  },
  "err.eid": {
    en: "Please enter the correct 32-digit EID of your phone (dial *#06# or check Settings → About).",
    bn: "ফোনের সঠিক ৩২ ডিজিটের EID দিন (*#06# ডায়াল করুন অথবা Settings → About দেখুন)।",
  },
  "err.area": {
    en: "Please enter a 3-digit area code for your new number (for example 503).",
    bn: "নতুন নম্বরের জন্য ৩ ডিজিটের এরিয়া কোড দিন (যেমন 503)।",
  },
  "err.zip": { en: "Please enter a 5-digit ZIP code.", bn: "৫ ডিজিটের ZIP কোড দিন।" },
  "err.whatsapp": {
    en: "Please enter your WhatsApp number so we can reach you about the order.",
    bn: "অর্ডারের বিষয়ে যোগাযোগের জন্য আপনার WhatsApp নম্বর দিন।",
  },
  "err.agree": {
    en: "Please confirm that your phone supports eSIM — activation is not possible on a phone without eSIM support.",
    bn: "অনুগ্রহ করে কনফার্ম করুন আপনার ফোন eSIM সাপোর্ট করে — eSIM সাপোর্ট ছাড়া অ্যাক্টিভেশন সম্ভব নয়।",
  },
  "err.number": {
    en: "Please enter the number you want to renew.",
    bn: "যে নম্বরটি রিনিউ করতে চান সেটি দিন।",
  },
  "err.email": { en: "Please enter a valid email address.", bn: "সঠিক ইমেইল অ্যাড্রেস দিন।" },
  /* Checkout */
  "co.title": { en: "Checkout", bn: "চেকআউট" },
  "co.sub": {
    en: "Review your order, then confirm it on WhatsApp to complete payment.",
    bn: "আপনার অর্ডারটি দেখে নিন, তারপর পেমেন্ট সম্পূর্ণ করতে WhatsApp-এ কনফার্ম করুন।",
  },
  "co.summary": { en: "Order summary", bn: "অর্ডার সামারি" },
  "co.total": { en: "Total", bn: "মোট" },
  "co.payment": { en: "Payment", bn: "পেমেন্ট" },
  "co.confirm": {
    en: "Confirm order & pay on WhatsApp",
    bn: "WhatsApp-এ অর্ডার কনফার্ম ও পেমেন্ট করুন",
  },
  "co.payNoteActivation": {
    en: "Your order details open in WhatsApp, ready to send. Payment is completed there (bKash / bank / other), and after payment your eSIM is activated on your phone.",
    bn: "আপনার অর্ডারের বিস্তারিত WhatsApp-এ খুলবে, পাঠানোর জন্য তৈরি। পেমেন্ট সেখানেই সম্পূর্ণ হবে (বিকাশ / ব্যাংক / অন্যান্য), পেমেন্টের পর আপনার ফোনে eSIM অ্যাক্টিভেট হয়ে যাবে।",
  },
  "co.payNoteRenewal": {
    en: "Your order details open in WhatsApp, ready to send. Payment is completed there (bKash / bank / other), and after payment your number is renewed for 1 more month.",
    bn: "আপনার অর্ডারের বিস্তারিত WhatsApp-এ খুলবে, পাঠানোর জন্য তৈরি। পেমেন্ট সেখানেই সম্পূর্ণ হবে (বিকাশ / ব্যাংক / অন্যান্য), পেমেন্টের পর আপনার নম্বর আরও ১ মাস রিনিউ হয়ে যাবে।",
  },
  "co.cardSoon": { en: "Card payment is coming soon.", bn: "কার্ড পেমেন্ট শীঘ্রই আসছে।" },
  "co.noOrder": { en: "No order yet", bn: "এখনো কোনো অর্ডার নেই" },
  "co.noOrderSub": {
    en: "Start from the Activation page — fill in your details and your order will appear here.",
    bn: "অ্যাক্টিভেশন পেজ থেকে শুরু করুন — তথ্য দিলে অর্ডারটি এখানে দেখা যাবে।",
  },
  "co.goActivation": { en: "Go to Activation", bn: "অ্যাক্টিভেশনে যান" },
  "co.esimSupport": { en: "eSIM support", bn: "eSIM সাপোর্ট" },
  "co.confirmed": { en: "Confirmed by customer", bn: "কাস্টমার কনফার্ম করেছেন" },
  "co.loading": { en: "Loading…", bn: "লোড হচ্ছে…" },
};

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

const LangContext = React.createContext<LangContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => STRINGS[key]?.en ?? key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Lang>("en");

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("esd_lang");
      if (saved === "bn" || saved === "en") setLangState(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setLang = React.useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("esd_lang", next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = React.useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      t: (key: string) => STRINGS[key]?.[lang] ?? STRINGS[key]?.en ?? key,
    }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return React.useContext(LangContext);
}
