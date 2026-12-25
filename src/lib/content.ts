// Shared site content: packages, services, FAQs. Single source of truth.
export const BRAND = {
  name: "WebStore Pro",
  tagline: "Full Stack Web Developer | Websites & Web Apps That Sell",
  whatsapp: "923258774221",
  email: "neilsonsmarry@gmail.com",
};

export interface Pkg {
  name: string;
  price: number;
  delivery: string;
  pages: string;
  features: string[];
  popular?: boolean;
}

export const PACKAGES: Pkg[] = [
  {
    name: "Starter Website",
    price: 80,
    delivery: "5-day delivery",
    pages: "5 pages",
    features: [
      "5-page website",
      "Up to 20 products",
      "Mobile responsive design",
      "Shopping cart & checkout",
      "Cash on Delivery setup",
      "7-day support",
    ],
  },
  {
    name: "Business Website",
    price: 150,
    delivery: "7-day delivery",
    pages: "8 pages",
    popular: true,
    features: [
      "Everything in Starter",
      "Up to 100 products",
      "Admin panel — manage it yourself",
      "WhatsApp ordering + COD",
      "Order notifications",
      "14-day support",
    ],
  },
  {
    name: "Pro Website",
    price: 300,
    delivery: "10-day delivery",
    pages: "12 pages",
    features: [
      "Everything in Business",
      "Payment gateway integration",
      "Custom banners & branding",
      "Order email alerts",
      "SEO basics",
      "30-day priority support",
    ],
  },
];

export interface Service {
  title: string;
  slug: string;
  desc: string;
  icon: string;
  longDesc: string;
  features: string[];
  bestFor: string;
}

export const SERVICES: Service[] = [
  {
    title: "Full Stack Web Development",
    slug: "full-stack-web-development",
    desc: "Complete websites and web applications built end to end — frontend, backend, database and admin panel — fast, secure and ready to grow.",
    icon: "cart",
    longDesc:
      "One developer for the whole build — no hand-offs, no gaps. I design the frontend your customers see, build the backend and database behind it, and wire everything together: user accounts, dashboards, payments and automation. The result is a complete web application that runs your business, not just a brochure. Every build includes mobile-first design, secure login, search-engine-friendly structure and a walkthrough so you can run the admin panel yourself from day one. Packages run from $80 (Starter, 5-day delivery) to $300 (Pro, 10-day delivery), quoted personally before we start.",
    features: [
      "Custom frontend — fast, modern, mobile-first",
      "Backend APIs and database built around your data",
      "Admin dashboard to manage everything yourself",
      "User accounts, login and roles built in",
      "Payments and third-party integrations",
      "Deployed, secure and ready to scale",
    ],
    bestFor: "Businesses that need more than a template — web apps, dashboards, booking systems, online stores and custom platforms.",
  },
  {
    title: "Business Website",
    slug: "business-website",
    desc: "Professional company website with services, portfolio, contact forms and everything your brand needs online.",
    icon: "globe",
    longDesc:
      "A polished, professional website that makes your business look established and trustworthy. Showcase your services, past work and customer reviews — and turn visitors into inquiries with smart contact forms and WhatsApp chat. It includes your services, past work, contact details and clear calls to action on every page, so a visitor always knows the next step. Starter packages start at $80 with 5-day delivery, and you own the domain, hosting and code outright.",
    features: [
      "Stunning homepage that tells your story",
      "Services section with detail pages",
      "Portfolio / past-work gallery",
      "Testimonials and reviews section",
      "Contact form with instant alerts",
      "WhatsApp chat button on every page",
    ],
    bestFor: "Agencies, freelancers, clinics, restaurants, real estate and local businesses that need a strong online presence.",
  },
  {
    title: "Admin Panel",
    slug: "admin-panel",
    desc: "Easy dashboard to add products, update prices and track orders yourself — no coding knowledge required.",
    icon: "dashboard",
    longDesc:
      "You stay in full control after launch. The admin panel is your website's back office — add new products, change prices, mark orders as delivered and update your portfolio, all from a simple dashboard. No developer needed, no coding at all. Orders, inquiries and content live in one place, with simple login that works on your phone. I include a short walkthrough at launch and support after delivery — 7 days on Starter, 14 on Business and 30-day priority support on Pro.",
    features: [
      "Add, edit and delete products in seconds",
      "Update prices and stock instantly",
      "View and manage all customer orders",
      "Track inquiries from the contact form",
      "Manage portfolio items and testimonials",
      "Simple login — works on phone too",
    ],
    bestFor: "Store owners who want to run their website themselves without paying a developer for every small change.",
  },
  {
    title: "Payment Integration",
    slug: "payment-integration",
    desc: "Stripe, PayPal, JazzCash and more — accept online payments securely with your own merchant account.",
    icon: "card",
    longDesc:
      "Let customers pay you online, not just Cash on Delivery. I integrate trusted payment gateways into your checkout — cards, bank transfers and mobile wallets — all connected to YOUR merchant account, so every rupee goes straight to you. To be clear about who gets paid how: gateway payments from your customers go to your own merchant account, while you pay me for the build via Payoneer, Binance Pay, JazzCash or Easypaisa. Payment status is tracked against each order in your admin panel.",
    features: [
      "Stripe and PayPal for international cards",
      "JazzCash / Easypaisa for local customers",
      "Secure checkout with trusted providers",
      "Your own merchant account — money comes to you",
      "Payment status tracked with each order",
      "COD and WhatsApp ordering still available",
    ],
    bestFor: "Stores ready to accept card and mobile-wallet payments alongside Cash on Delivery.",
  },
  {
    title: "WhatsApp Ordering",
    slug: "whatsapp-ordering",
    desc: "Let customers order directly through WhatsApp with one tap — perfect for small businesses and local shops.",
    icon: "chat",
    longDesc:
      "Most of your customers are already on WhatsApp — so let them order there. One tap on your website opens a chat with their cart or inquiry pre-written. You confirm the order in chat and deliver. Simple, personal, and it converts. It works alongside Cash on Delivery and online payments, and needs no app or signup from your customers. WhatsApp ordering is included from the Business package ($150, 7-day delivery) upward.",
    features: [
      "One-tap WhatsApp order button",
      "Cart details sent straight to your chat",
      "Floating WhatsApp button on every page",
      "Pre-written messages — customer just hits send",
      "Works with COD for easy fulfillment",
      "No app or signup needed for customers",
    ],
    bestFor: "Small shops, home-based businesses and anyone whose customers prefer chatting over online checkout.",
  },
  {
    title: "SEO Basics",
    slug: "seo-basics",
    desc: "Search-friendly structure, fast loading and proper meta tags so customers can actually find you on Google.",
    icon: "search",
    longDesc:
      "A beautiful website is useless if nobody finds it. Every site I build comes with SEO fundamentals baked in — clean structure Google understands, lightning-fast loading, and proper titles and descriptions on every page so you start ranking from day one. That means clean URLs, proper headings, meta titles and descriptions, a sitemap and social sharing previews on every page. SEO basics are included in the Pro package ($300) and the structure is search-friendly on every build.",
    features: [
      "SEO-friendly page structure and URLs",
      "Fast loading for better rankings",
      "Meta titles and descriptions on every page",
      "Mobile-first — Google's top priority",
      "Google-friendly sitemap included",
      "Social sharing previews set up",
    ],
    bestFor: "Any business that wants customers to discover them through Google search.",
  },
];

export const FAQS = [
  {
    q: "How long does it take to build my website?",
    a: "Starter websites are delivered in 5 days, Business in 7 days and Pro in 10 days. Need it faster? Ask about express delivery.",
  },
  {
    q: "Do I need to buy domain and hosting myself?",
    a: "Yes, but I guide you step by step — it costs around $15/year and takes 10 minutes. Your site stays 100% yours.",
  },
  {
    q: "Can I update products myself after launch?",
    a: "Absolutely. The Business and Pro packages include an admin panel where you can add products, change prices and manage orders with zero coding. I'll show you how in a short walkthrough.",
  },
  {
    q: "Which payment methods are supported?",
    a: "Two different things: you pay me for the website via Payoneer, Binance Pay, JazzCash or Easypaisa. Your customers pay you through your own store — Cash on Delivery, JazzCash/Easypaisa, WhatsApp ordering, or card gateways like Stripe and PayPal connected to your own merchant account, so the money goes straight to you.",
  },
  {
    q: "Will my website work on mobile phones?",
    a: "Yes — every website is fully mobile responsive and tested on phones, tablets and desktops.",
  },
  {
    q: "How do I pay you for the website?",
    a: "Payoneer, Binance Pay, JazzCash or Easypaisa — the same methods shown at checkout on this site. Packages are one-time: Starter $80, Business $150 and Pro $300, with delivery in 5, 7 and 10 days. Domain and hosting (around $15/year) are paid by you directly to the provider, so everything stays in your name.",
  },
  {
    q: "Who builds my website and who do I talk to?",
    a: "Muhammad Raza Haider, the full stack web developer behind WebStore Pro. There are no account managers or hand-offs: you talk directly to the developer on WhatsApp (+92 325 8774221) or email (neilsonsmarry@gmail.com), from the first quote to launch and support.",
  },
  {
    q: "What do you need from me to start?",
    a: "Just your business name, logo (if you have one), product list with prices and photos, and your WhatsApp number. I handle everything else.",
  },
];

export interface PaymentMethod {
  id: string;
  name: string;
  account: string;
  title: string;
  note: string;
  txnLabel: string;
}

export const PAYMENTS: PaymentMethod[] = [
  {
    id: "jazzcash",
    name: "JazzCash",
    account: "03360723375",
    title: "JazzCash Digital Account",
    note: "Send the package amount to this JazzCash account, then enter your Transaction ID below.",
    txnLabel: "Transaction ID",
  },
  {
    id: "easypaisa",
    name: "Easypaisa",
    account: "03360723375",
    title: "IBAN: PK12TMFB0000000051882511",
    note: "Send the package amount to this Easypaisa account, then enter your Transaction ID below.",
    txnLabel: "Transaction ID",
  },
  {
    id: "binance",
    name: "Binance Pay",
    account: "Muhammadraza512512@gmail.com",
    title: "Binance UID: 770155112",
    note: "Send the payment via Binance Pay to this email / UID, then enter your Transaction ID below.",
    txnLabel: "Transaction ID",
  },
  {
    id: "payoneer",
    name: "Payoneer",
    account: "muhammadraza512512@gmail.com",
    title: "Payoneer Email",
    note: "Send the payment to this Payoneer email, then enter your Transaction ID below.",
    txnLabel: "Transaction ID",
  },
  {
    id: "usdt-trc20",
    name: "USDT (TRC20)",
    account: "TCfmrV4vtZ1DyYtvvxPhvWabmXt4nbg6D6",
    title: "TRC20 Network",
    note: "Send the exact USDT amount to this wallet on TRC20 network only, then enter your Transaction Hash below.",
    txnLabel: "Transaction Hash",
  },
  {
    id: "usdt-bep20",
    name: "USDT (BEP20)",
    account: "0xed783b3f0b1815f6f61130914240cff8a75d9381",
    title: "BEP20 (BSC) Network",
    note: "Send the exact USDT amount to this wallet on BEP20 (BSC) network only, then enter your Transaction Hash below.",
    txnLabel: "Transaction Hash",
  },
];
