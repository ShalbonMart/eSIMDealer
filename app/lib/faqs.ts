/**
 * Shared FAQ data — used by the /faq page and the homepage FAQ section
 * so both always show the same, current answers.
 */
export const FAQS = [
  {
    q: "Is eSIMDealer.net temporary email free?",
    a: "Yes — completely free. No account, no sign-up, no card. Open the homepage and your @esimdealer.net address is generated instantly.",
  },
  {
    q: "Can I send emails from my temporary address?",
    a: "No. This is a receive-only service, designed for sign-up confirmations, verification codes and other incoming mail.",
  },
  {
    q: "How long do my emails stay in the inbox?",
    a: "Your mail stays in the inbox until you delete it — there is no auto-delete. Remove single messages from the reader, or delete the address to start fresh.",
  },
  {
    q: "How do I get the same inbox back later?",
    a: "Use “Save Link” on the dashboard and keep the private link — it opens the same inbox on any device. Or choose “Change Email” and type the exact same name again: mail is stored by address, not by browser. For the most reliable option, create a free account from the menu: addresses you open while logged in are saved to your account (you will find them under “Saved to your account” in Change Email), and only you can open them, on any device.",
  },
  {
    q: "Can I choose my own email name?",
    a: "Yes. “Change Email” lets you type a custom name (letters and numbers, with . _ % + - inside) or shuffle a random USA-style name or random code. The domain is always @esimdealer.net.",
  },
  {
    q: "Do attachments work?",
    a: "Yes. Attachments (up to 8 MB each, 12 MB per message) are stored with the message and can be previewed, played and downloaded from the reader. Inline images — such as QR codes sent inside an email body — render in the message too.",
  },
  {
    q: "Is it private? Who can read my inbox?",
    a: "An address that nobody has claimed can be viewed by anyone who knows it — that is how disposable mail works. If you log in (from the menu), the addresses you open are saved to your account and become private: only you can read them. Either way, never use temporary mail for sensitive accounts (banking, primary email recovery); for everyday sign-ups it keeps your real address hidden from the sites you register on.",
  },
  {
    q: "Why didn't my email arrive?",
    a: "Mail usually appears within a few seconds; the inbox refreshes automatically every 5 seconds. Double-check the address was typed exactly as shown (name + @esimdealer.net), and give it a minute — some senders deliver slowly.",
  },
] as const;
