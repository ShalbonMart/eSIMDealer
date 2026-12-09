import type { Route } from "./+types/shop";
import { MessageCircle, Zap } from "lucide-react";
import { Link } from "react-router";
import { SHOP_PRODUCTS, formatBDT, whatsappOrderLink } from "~/lib/products";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Buy Products — eSIMDealer.net" },
    {
      name: "description",
      content:
        "Buy T-Mobile and AT&T eSIM plans, T-Mobile HTTP Mega Bump IP and Mega BTC / Ethereum payment access — order on WhatsApp, fast delivery.",
    },
  ];
}

export default function ShopPage() {
  return (
    <div className="pb-6 pt-4">
      <section className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          Buy Products
        </h1>
        <p className="mt-1 text-[#5b7292] dark:text-[#9db8d4]">
          Premium eSIM plans and digital services. Tap a product to order on WhatsApp —
          delivery is fast, straight to your chat.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SHOP_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="flex flex-col rounded-3xl bg-[#f2f8fe] p-5 ring-1 ring-[#e3eefc] transition hover:bg-[#e9f3fe] hover:ring-[#c9def5] dark:bg-[#0e2a4a] dark:ring-[#1d4066] dark:hover:bg-[#123258]"
            >
              {product.tag && (
                <span className="mb-2.5 inline-flex w-fit items-center gap-1 rounded-full bg-[#eafaf0] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#12963c] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:text-[#4ade80] dark:ring-[#1d5c3a]">
                  <Zap className="h-3 w-3" /> {product.tag}
                </span>
              )}
              <h2 className="text-lg font-extrabold leading-snug text-[#0a2a52] dark:text-white">
                {product.name}
              </h2>
              <p className="mt-1 text-sm text-[#5b7292] dark:text-[#9db8d4]">{product.detail}</p>
              <p className="mt-4 text-[26px] font-extrabold leading-none text-[#0b6ae0] dark:text-[#5ea9fb]">
                {formatBDT(product.price)}
              </p>
              <a
                href={whatsappOrderLink(product)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#2bcf5f] to-[#16a34a] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-green-500/25 transition hover:brightness-105"
              >
                <MessageCircle className="h-4.5 w-4.5" /> Order on WhatsApp
              </a>
            </article>
          ))}
        </div>

        <p className="mt-6 rounded-2xl bg-[#eef5fd] px-4 py-3 text-sm font-semibold text-[#33567d] ring-1 ring-[#d5e5f6] dark:bg-[#123258] dark:text-[#cfe4fb] dark:ring-[#1d4066]">
          Buying an eSIM activation? Use a free inbox from the{" "}
          <Link to="/" className="font-bold text-[#0b6ae0] underline dark:text-[#5ea9fb]">
            home page
          </Link>{" "}
          as your activation email — the QR code and details land right in it.
        </p>
      </section>
    </div>
  );
}
