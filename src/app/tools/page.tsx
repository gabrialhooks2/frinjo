import Link from "next/link";
import { SectionHead, Icon, btnPrimary, btnOutline } from "@/components/ui";

export const metadata = {
  title: "Free Tools — Calculators & Checkers",
  description:
    "100+ free online tools: SEO checkers (BotView, Keyword Traffic Checker), calculators, generators and the IP Address Tracker. Free, no sign-up.",
  alternates: {
    canonical: "https://frinjo.me/tools",
    languages: {
      en: "https://frinjo.me/tools",
      es: "https://frinjo.me/es",
      fr: "https://frinjo.me/fr",
      "x-default": "https://frinjo.me/tools",
    },
  },
  openGraph: {
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "WebStore Pro — Frinjo" }],
    title: "Free Tools | WebStore Pro",
    description:
      "BotView, Keyword Traffic Checker, IP Address Tracker, SEO Agent Kit, Temp Mail and PlayZone — every free WebStore Pro tool, in one hub.",
    url: "https://frinjo.me/tools",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Tools — Calculators & Checkers | WebStore Pro",
    description:
      "100+ free online tools: SEO checkers (BotView, Keyword Traffic Checker), calculators, generators and the IP Address Tracker. Free, no sign-up.",
    images: ["/og-default.jpg"],
  },
};

interface Tool {
  name: string;
  href: string;
  external?: boolean;
  tag: string;
  desc: string;
}

const TOOLS: Tool[] = [
  {
    name: "BotView",
    href: "/botview",
    tag: "SEO · AEO · GEO",
    desc: "Paste any URL and get SEO, AEO and GEO (AI visibility) scores out of 100 — every failing check and its fix, free.",
  },
  {
    name: "Loophalt",
    href: "/loophalt",
    tag: "Security · Open source",
    desc: "Free zero-dependency code security scanner — 99 checks for secrets, injection, XSS and weak crypto in JavaScript, Python, Go and PHP, plus Server Guard: live server protection with threat scoring, alarms and firewall auto-ban.",
  },
  {
    name: "Loophalt Site Scan",
    href: "/site-scan",
    tag: "Security · Free checker",
    desc: "One click, full site report: overall score, security headers, exposed .env/.git files, admin panels, HTTPS, speed, tech stack and SEO basics — every finding with its fix.",
  },
  {
    name: "Keyword Traffic Checker",
    href: "/keyword-traffic-checker",
    tag: "Keyword research",
    desc: "Enter a keyword and get a live SERP competition report, a difficulty score with its full breakdown, demand signals and related long-tail keywords.",
  },
  {
    name: "AdSense Low Value Content Checker",
    href: "/adsense-low-value-content-checker",
    tag: "AdSense · Content",
    desc: "Paste any article and get a Low Value Risk Score out of 100 with the exact gaps to fix — word count, sections, FAQ, images, internal links and duplicate similarity — plus a guided creator that scaffolds a 1,600-word article and exports it as HTML or Markdown. Runs in your browser.",
  },
  {
    name: "AdSense Tools",
    href: "/adsense",
    tag: "AdSense",
    desc: "All-in-one AdSense suite: site checker with a health score, approval and eligibility verdicts, ban-risk signals, ads.txt checker and generator, publisher ID finder, low value checker by URL and an earnings calculator — nine tools on one page.",
  },
  {
    name: "IP Address Tracker",
    href: "/ip-address-tracker",
    tag: "Privacy · Network",
    desc: "See what your connection reveals: your IP address, location and ISP, plus an anonymity score from six live leak checks (WebRTC, DNS, timezone and more) — and track any other IP the same way.",
  },
  {
    name: "SEO Agent Kit",
    href: "/seo-agent-kit",
    tag: "Open source",
    desc: "The open-source SEO toolkit behind this site: 8 workflow modules for technical audits, AI visibility, schema, content clusters and more.",
  },
  {
    name: "Technical SEO Checker",
    href: "/technical-seo-checker",
    tag: "SEO · Free checker",
    desc: "Paste any URL for a live technical scan: status codes, HTTPS, redirects, response time, canonicals, robots meta, and whether robots.txt and the sitemap are reachable.",
  },
  {
    name: "Schema Checker",
    href: "/schema-checker",
    tag: "SEO · Free checker",
    desc: "Extract every JSON-LD block on a page, validate the JSON, list the schema types and test required fields for Article, Product, FAQPage, Organization and more.",
  },
  {
    name: "Sitemap Checker",
    href: "/sitemap-checker",
    tag: "SEO · Free checker",
    desc: "Fetch any site's XML sitemap, count its URLs, follow sitemap indexes, check lastmod dates and spot-check that listed URLs are actually live.",
  },
  {
    name: "On-Page SEO Checker",
    href: "/on-page-seo-checker",
    tag: "SEO · Free checker",
    desc: "Score a page's title and description length, H1/H2 structure, word count, internal and external links, image alt text and text-to-HTML ratio — live.",
  },
  {
    name: "Meta Tag Checker",
    href: "/meta-tag-checker",
    tag: "SEO · Free checker",
    desc: "See the exact meta values any page serves: title, description, canonical, Open Graph, Twitter card, robots, viewport, charset, favicon and language.",
  },
  {
    name: "Robots.txt Checker",
    href: "/robots-txt-checker",
    tag: "SEO · Free checker",
    desc: "Parse any site's robots.txt: every user-agent group decoded, sitemap declaration, danger paths — and whether GPTBot, ClaudeBot and other AI crawlers are blocked.",
  },
  {
    name: "AI Readiness Checker",
    href: "/ai-readiness-checker",
    tag: "SEO · AI search",
    desc: "BotView-lite: test a URL for llms.txt, AI-crawler access, structured data, readable server-rendered text and quotable headings — can AI search cite you?",
  },
  {
    name: "Image SEO Checker",
    href: "/image-seo-checker",
    tag: "SEO · Free checker",
    desc: "Audit every image on a page one by one: alt text coverage, WebP/AVIF formats, lazy loading and the width/height attributes that prevent layout shift.",
  },
  {
    name: "Local SEO Checker",
    href: "/local-seo-checker",
    tag: "SEO · Local",
    desc: "Test a local business homepage for LocalBusiness schema, phone and address (NAP) signals, a Google Maps link, opening hours and review schema.",
  },
  {
    name: "Backlink Checker",
    href: "/backlink-checker",
    tag: "SEO · Free checker",
    desc: "Audit any page's outgoing link profile — every external link with anchor text, follow/nofollow status and target domains. (Referring-domain counts need a paid index; we don't fake them.)",
  },
  {
    name: "Competitor Checker",
    href: "/competitor-checker",
    tag: "SEO · Free checker",
    desc: "Enter your page and a competitor's page for a side-by-side comparison: titles, word count, headings, schema, links, response time — and a score for each.",
  },
  {
    name: "Internal Link Checker",
    href: "/internal-link-checker",
    tag: "SEO · Free checker",
    desc: "List every internal link on a page with its anchor text, count unique targets, flag self-links and generic anchors, and spot-check targets for broken links.",
  },
  {
    name: "Content Brief Generator",
    href: "/content-brief-generator",
    tag: "SEO · Content",
    desc: "Enter a keyword (optionally with your existing page URL) and get a writer-ready brief: target word count, H2 outline, questions to answer, schema and internal-link plan — plus a gap analysis of your current page.",
  },
  {
    name: "Word Counter",
    href: "/word-counter",
    tag: "Writing · SEO",
    desc: "Words, characters, sentences and unique words — plus selection-only counting, adjustable reading/speaking times, real Flesch readability, top-word density with CSV export, and .txt file loading.",
  },
  {
    name: "GPA Calculator",
    href: "/gpa-calculator",
    tag: "School · College",
    desc: "Semester and cumulative GPA with letter or % grades, weighted 5.0 scale with Honors/AP bonuses, courses that auto-save in your browser, CSV export, standing label and a target-GPA planner.",
  },
  {
    name: "Weighted Grade Calculator",
    href: "/weighted-grade-calculator",
    tag: "School · Courses",
    desc: "Course grade by category — grades entered as percentages OR raw points (45/50 works as-is), extra credit, secured-points tracking, and the average you still need for 90/80/70/60.",
  },
  {
    name: "Test Score Calculator (EZ Grader)",
    href: "/test-score-calculator",
    tag: "School · Teachers",
    desc: "Number wrong → percentage and letter grade with half-points and two scales, the full grading chart — and a class mode that grades a whole pasted roster with average, median, distribution and CSV export.",
  },
  {
    name: "Age Calculator",
    href: "/age-calculator",
    tag: "Dates · Fun facts",
    desc: "Exact age with optional time of birth, a live ticking seconds counter, next-birthday countdown, half birthday, generation, a Chinese zodiac that uses the real Lunar New Year, and an age-difference tool.",
  },
  {
    name: "Concrete Calculator",
    href: "/concrete-calculator",
    tag: "DIY · Construction",
    desc: "Slabs, round pours and post holes combined in one total: cubic yards, 40/50/60/80 lb bags, pallets, mixing water, a bagged-vs-ready-mix cost verdict and a copyable shopping list.",
  },
  {
    name: "Zodiac Sign Calculator",
    href: "/zodiac-sign-calculator",
    tag: "Astrology · Fun",
    desc: "Your sign by birth date — instantly, with element, ruling planet, traits, best matches, a correct Chinese zodiac, and an honest cusp warning for boundary birthdays.",
  },
  {
    name: "Random Number Generator",
    href: "/random-number-generator",
    tag: "Random · Games",
    desc: "Up to 1,000 numbers at once, duplicate-free mode, copy-all and download — plus lottery quick picks for Powerball, Mega Millions, EuroMillions, UK Lotto and Cash4Life.",
  },
  {
    name: "Coin Flip",
    href: "/coin-flip",
    tag: "Random · Decisions",
    desc: "Flip 1–3 coins at once, name the sides to decide anything, race best-of formats, flip batches of 10/100/1,000 with percentages, and keep a saved history. Crypto-fair 50/50.",
  },
  {
    name: "Mulch Calculator",
    href: "/mulch-calculator",
    tag: "Garden · DIY",
    desc: "Multiple beds of any shape measured properly: cubic yards, bags in 1.5/2/3 cu ft, total weight by mulch type, bags-vs-bulk verdict and a copyable shopping list.",
  },
  {
    name: "Fake Name Generator",
    href: "/fake-name-generator",
    tag: "Generator · Testing",
    desc: "Generate full fake identities for the US, UK, Canada, Australia and Pakistan — name, address, phone, email, username, password, birthday, job and company — up to 100 at once with CSV/JSON export, or names only. No daily limit, all in your browser.",
  },
  {
    name: "Herramientas en Español",
    href: "/es",
    tag: "Español · IVA · Hipoteca",
    desc: "Free tools in Spanish: a multi-country IVA (VAT) calculator for Spain and Latin America with invoices and totals in words, a fake identity generator with local data and working temp email, and a mortgage calculator in euros and dollars.",
  },
  {
    name: "Outils en Français",
    href: "/fr",
    tag: "Français · Salaire · IMC",
    desc: "Free tools in French: a salaire brut en net converter (cadre, non-cadre, fonction publique, after income tax), a générateur de faux nom with local French, Belgian, Swiss and Québec data, and a calcul IMC on the WHO scale.",
  },
  {
    name: "SMM Panel",
    href: "/smm-panel",
    tag: "SMM · Growth Service",
    desc: "WebStore Pro's social media panel: Instagram, YouTube, TikTok, Facebook, X and Telegram followers, views, likes and subscribers with wallet balance, transparent per-1,000 rates and live order tracking. Funds via Binance, Payoneer, JazzCash or Easypaisa.",
  },
  {
    name: "Password Generator",
    href: "/password-generator",
    tag: "Security · Privacy",
    desc: "Strong passwords from your browser's cryptographic random source — length and character sets you control, look-alike characters excluded, real entropy shown in bits. Nothing is ever sent or stored.",
  },
  {
    name: "Case Converter",
    href: "/case-converter",
    tag: "Text · Writing",
    desc: "Sixteen instant conversions: Title Case, UPPER, Sentence case, camelCase, snake_case, kebab-case URL slugs and more — everything runs in your browser, nothing is uploaded.",
  },
  {
    name: "Time Duration Calculator",
    href: "/time-duration-calculator",
    tag: "Time · Payroll",
    desc: "The exact duration between two dates and times in hours, minutes and seconds — plus decimal hours for timesheets, and add/subtract hours and minutes.",
  },
  {
    name: "Epoch Converter",
    href: "/epoch-converter",
    tag: "Developers · Time",
    desc: "Unix timestamps to human dates and back — seconds, milliseconds, microseconds and nanoseconds with auto unit detection, a live current-epoch clock, UTC + local time and relative time ('3 days ago').",
  },
  {
    name: "UUID Generator",
    href: "/uuid-generator",
    tag: "Developers · Databases",
    desc: "Bulk UUIDs up to 500 at once — v4 random and v7 time-ordered (RFC 9562), uppercase and no-hyphen formats, copy-all and .txt download, plus a validator that reports version and variant.",
  },
  {
    name: "Base64 Encoder / Decoder",
    href: "/base64-encoder-decoder",
    tag: "Developers · Data",
    desc: "Text and files to Base64 and back, fully UTF-8 safe so emoji and accents survive, with a URL-safe alphabet option, decoded-size preview and honest error messages. 100% in-browser.",
  },
  {
    name: "Dice Roller",
    href: "/dice-roller",
    tag: "Games · RPG",
    desc: "Roll up to 10 dice at once — d4 through d100 — with pip-face visuals, totals, averages, expected values and a roll history. Fair crypto-grade randomness.",
  },
  {
    name: "Board Foot Calculator",
    href: "/board-foot-calculator",
    tag: "Woodworking · DIY",
    desc: "Board feet from thickness × width × length ÷ 144, with quantity and lumber pricing — and the nominal-vs-actual size table (a 2×4 is 1.5×3.5) built in.",
  },
  {
    name: "Water Intake Calculator",
    href: "/water-intake-calculator",
    tag: "Health · Hydration",
    desc: "Your daily drinking-water target from body weight, exercise, climate, pregnancy and breastfeeding — in litres, ounces, cups and glasses, with EFSA reference values for context.",
  },
  {
    name: "Calorie Calculator",
    href: "/calorie-calculator",
    tag: "Health · Nutrition",
    desc: "Your BMR, maintenance calories (TDEE) and the exact daily target for losing, maintaining or gaining — from the Mifflin-St Jeor equation, with a protein/carb/fat split in grams.",
  },
  {
    name: "Ovulation Calculator",
    href: "/ovulation-calculator",
    tag: "Health · Fertility",
    desc: "Ovulation date and fertile window from your last period, plus next period, earliest test day and an estimated due date — with the real limits of calendar methods stated upfront.",
  },
  {
    name: "Period Calculator",
    href: "/period-calculator",
    tag: "Health · Planning",
    desc: "Next period date from your last period and cycle length — with a ±2-day window, today's cycle day and phase, fertile window and ovulation estimate, and a forecast table for the next 3 cycles. Nothing stored.",
  },
  {
    name: "Body Fat Calculator",
    href: "/body-fat-calculator",
    tag: "Health · Fitness",
    desc: "Body fat % by the US Navy circumference method (neck, waist, hip) in inches or cm — plus ACE category, fat mass, lean mass and the scale weight that matches a target body fat %.",
  },
  {
    name: "Running Pace Calculator",
    href: "/running-pace-calculator",
    tag: "Running · Racing",
    desc: "Pace per km or mile, finish-time prediction and distance modes with 5K, 10K, half-marathon, marathon and 50K presets — and a full even-split table for race day.",
  },
  {
    name: "Percentage Calculator",
    href: "/percentage-calculator",
    tag: "Math · Money",
    desc: "All five percentage modes on one page — % of a number, percentage increase/decrease, discounts, and reverse percentages, each with its formula printed under the result.",
  },
  {
    name: "Tip Calculator",
    href: "/tip-calculator",
    tag: "Food · Money",
    desc: "Tip, tax and bill split in one: preset or custom tip %, tip on pre- or post-tax amount, split between up to 50 people with each person's share and tip broken out, plus a round-up option for cash.",
  },
  {
    name: "Discount Calculator",
    href: "/discount-calculator",
    tag: "Shopping · Money",
    desc: "Sale price and savings from any % off, stacked discounts done correctly (they multiply, not add), sales tax after discount, and reverse modes for the true % off or the original price.",
  },
  {
    name: "Final Grade Calculator",
    href: "/final-grade-calculator",
    tag: "School · Exams",
    desc: "Exactly what you need to score on the final to get the grade you want — with an honest verdict when a target is locked in, a stretch, or mathematically out of reach.",
  },
  {
    name: "Hourly to Salary Calculator",
    href: "/hourly-to-salary-calculator",
    tag: "Pay · Careers",
    desc: "Convert any hourly rate to daily, weekly, biweekly, monthly and annual pay at your real hours and weeks — plus full breakdown pages for every rate from $12 to $100 an hour.",
  },
  {
    name: "Home Affordability Calculator",
    href: "/home-affordability-calculator",
    tag: "Mortgage · DTI",
    desc: "How much house you can afford, the lender's way: Conventional/FHA/VA ratio presets, property tax, insurance, HOA and PMI priced in — plus a reverse mode that solves the income a home price needs.",
  },
  {
    name: "DTI Calculator",
    href: "/dti-calculator",
    tag: "Mortgage · Ratios",
    desc: "Front-end and back-end debt-to-income ratios from your real payments, judged against Conventional 28/36, FHA 31/43 and VA guidelines — plus how much more monthly debt fits at 36% and 43%.",
  },
  {
    name: "Mortgage Payoff Calculator",
    href: "/mortgage-payoff-calculator",
    tag: "Mortgage · PMI",
    desc: "Your mortgage-free date with extra principal or biweekly payments, the PMI drop-off date on the current and accelerated paths, and a solver for the extra needed to finish by your target year.",
  },
  {
    name: "Amortization Calculator",
    href: "/amortization-calculator",
    tag: "Loans · Schedules",
    desc: "The full amortization schedule with extra monthly, annual and one-time payments built in, the principal/interest crossover month, CSV download and print.",
  },
  {
    name: "Loan Payoff Calculator",
    href: "/loan-payoff-calculator",
    tag: "Loans · Payoff",
    desc: "Pay any installment loan off early: extra monthly payments and dated lump sums, a payoff-by-a-target-date solver, interest saved and a year-by-year schedule.",
  },
  {
    name: "Debt Consolidation Calculator",
    href: "/debt-consolidation-calculator",
    tag: "Debt · Comparison",
    desc: "Every debt modeled on its own balance, APR and payment — staying put vs a consolidation loan with its fee counted vs a balance transfer — with an honest cheapest-path verdict. No lender ads.",
  },
  {
    name: "Credit Card Payoff Calculator",
    href: "/credit-card-payoff-calculator",
    tag: "Cards · Strategy",
    desc: "Avalanche vs snowball across multiple cards with real issuer minimum-payment formulas, payoff order and dates — and the minimum-payment trap priced in months and interest first.",
  },
  {
    name: "Personal Loan Calculator",
    href: "/personal-loan-calculator",
    tag: "Loans · True APR",
    desc: "The origination fee counted both ways (deducted or financed): true APR, cash you actually receive, total cost of the loan, a yearly schedule and a DTI affordability check.",
  },
  {
    name: "Life Insurance Needs Calculator",
    href: "/life-insurance-calculator",
    tag: "Insurance · DIME",
    desc: "How much life insurance you need by the DIME method, with the spouse-income and Social Security survivor-benefit offsets most calculators skip — compared with HLV and the 10× rule. No lead form.",
  },
  {
    name: "Car Insurance Calculator",
    href: "/car-insurance-calculator",
    tag: "Insurance · Coverage",
    desc: "How much car insurance you need: liability limits sized to your net worth and income, checked against all 50 state minimums (full table on the page), with UM/UIM advice and honest cost context. No quote form.",
  },
  {
    name: "Compound Interest Calculator",
    href: "/compound-interest-calculator",
    tag: "Savings · Growth",
    desc: "Compound growth with monthly contributions, an inflation-adjusted real value, an optional annual tax drag on interest, effective APY, a time-to-goal solver and a CD mode with early-withdrawal penalties.",
  },
  {
    name: "Byaj Calculator",
    href: "/byaj-calculator",
    tag: "India · Interest",
    desc: "Simple interest the way India actually quotes it: village mode in rupees-per-hundred per month (sekda) and bank mode in % per year, side by side with the equivalent annual rate exposed.",
  },
  {
    name: "EMI Calculator",
    href: "/emi-calculator",
    tag: "India · Loans",
    desc: "Monthly EMI, total interest and the interest share of everything you repay, for any loan amount, rate and tenure — with the year-wise balance table most EMI pages skip.",
  },
  {
    name: "EMI Interest Rate Calculator",
    href: "/emi-interest-rate-calculator",
    tag: "India · Loans",
    desc: "Works backwards from the EMI you were quoted to the true annual interest rate — the check that exposes flat-rate quotes dressed up as reducing rates.",
  },
  {
    name: "FD Calculator",
    href: "/fd-calculator",
    tag: "India · Deposits",
    desc: "Fixed deposit maturity with quarterly, monthly or yearly compounding, tenures in years, months or days, and cumulative vs monthly-payout modes with the payout difference priced.",
  },
  {
    name: "RD Calculator",
    href: "/rd-calculator",
    tag: "India · Deposits",
    desc: "Recurring deposit maturity with true quarterly compounding on each monthly deposit, a deposit-by-deposit growth table and the effective annual yield.",
  },
  {
    name: "Daily Interest Calculator",
    href: "/daily-interest-calculator",
    tag: "India · Interest",
    desc: "Interest per day, per week, per month and per year on any principal and rate — with the per-lakh daily table moneylenders and traders actually think in.",
  },
  {
    name: "Flat vs Reducing Interest Calculator",
    href: "/flat-vs-reducing-interest-calculator",
    tag: "India · Loans",
    desc: "The same loan priced both ways: total interest under a flat rate vs a reducing-balance rate, the rupee difference, and the reducing rate your flat quote really equals.",
  },
  {
    name: "Loan APR Calculator",
    href: "/loan-apr-calculator",
    tag: "India · Loans",
    desc: "True APR with the processing fee and other charges counted in: effective annual rate, total cost of credit and the fee's cost priced on its own.",
  },
  {
    name: "Loan Prepayment Calculator",
    href: "/loan-prepayment-calculator",
    tag: "India · Loans",
    desc: "What one lump-sum prepayment actually saves: interest avoided, months cut from the tenure, and the new payoff date — with the original loan shown beside it.",
  },
  {
    name: "No Cost EMI Calculator",
    href: "/no-cost-emi-calculator",
    tag: "India · Cards",
    desc: "The cost behind 'no-cost': the merchant discounts the interest, but the 18% GST on it and the processing fee are yours. See the hidden extra over the sticker price.",
  },
  {
    name: "Post Office MIS Calculator",
    href: "/post-office-mis-calculator",
    tag: "India · Schemes",
    desc: "Monthly Income Scheme payout at 7.4%: exact monthly income for deposits up to ₹9 lakh single or ₹15 lakh joint, with the 5-year total and the early-closure penalties.",
  },
  {
    name: "SCSS Calculator",
    href: "/scss-calculator",
    tag: "India · Schemes",
    desc: "Senior Citizens Savings Scheme at 8.2%: quarterly payout on deposits up to ₹30 lakh, the 5-year income total and what one 3-year extension adds.",
  },
  {
    name: "Sukanya Samriddhi Calculator",
    href: "/sukanya-samriddhi-calculator",
    tag: "India · Schemes",
    desc: "SSY projection year by year: 15 years of deposits compounding tax-free to maturity at 21 years, with total deposited vs interest earned shown separately.",
  },
  {
    name: "MSSC Calculator",
    href: "/mssc-calculator",
    tag: "India · Schemes",
    desc: "Mahila Samman Savings Certificate maturity at 7.5% compounded quarterly over 2 years, for deposits up to ₹2 lakh — plus the 40% partial-withdrawal rule.",
  },
  {
    name: "KCC Calculator",
    href: "/kcc-calculator",
    tag: "India · Farming",
    desc: "Kisan Credit Card crop-loan interest at the bank's 7% and at the effective 4% you pay with prompt-repayment subvention, side by side with the saving.",
  },
  {
    name: "LIC Policy Loan Calculator",
    href: "/lic-policy-loan-calculator",
    tag: "India · Insurance",
    desc: "Loan against your LIC policy: up to 90% of surrender value, the half-yearly interest, and what the loan grows to if the interest is left unpaid.",
  },
  {
    name: "LIC Surrender Value Calculator",
    href: "/lic-surrender-value-calculator",
    tag: "India · Insurance",
    desc: "Guaranteed Surrender Value estimate: 30% of premiums excluding the first year plus the surrender value of vested bonuses — see the figure before you visit the branch.",
  },
  {
    name: "PM Surya Ghar Loan Calculator",
    href: "/pm-surya-ghar-loan-calculator",
    tag: "India · Solar",
    desc: "Rooftop solar under PM Surya Ghar: central subsidy of ₹30,000 / ₹60,000 / ₹78,000 by kW, loan EMI, net cost after subsidy and the monthly bill saving.",
  },
  {
    name: "PM Vidyalaxmi Loan Calculator",
    href: "/pm-vidyalaxmi-loan-calculator",
    tag: "India · Education",
    desc: "Collateral-free education loan EMI after the moratorium, plus the 3% interest-subvention benefit for family income up to ₹8 lakh, estimated in rupees.",
  },
  {
    name: "Lakhpati Didi Loan Calculator",
    href: "/lakhpati-didi-loan-calculator",
    tag: "India · SHG",
    desc: "Interest-free enterprise loans for SHG women up to ₹5,00,000: monthly repayment is principal divided by months, and the total repaid equals the loan exactly.",
  },
  {
    name: "Bank AQB Calculator",
    href: "/bank-aqb-calculator",
    tag: "India · Banking",
    desc: "Average Quarterly Balance shortfall and the estimated non-maintenance charge — flat or % of shortfall, with the 18% GST banks add, before they debit it.",
  },
  {
    name: "Income Tax Calculator Pakistan",
    href: "/salary-tax-calculator-pakistan",
    tag: "Pakistan · Salary Tax",
    desc: "Pakistan salary income tax for 2026-27 under the Finance Act 2026 FBR slabs: monthly tax, take-home pay, effective rate and the slab table with your slab highlighted.",
  },
  {
    name: "PTA Tax Calculator",
    href: "/pta-tax-calculator",
    tag: "Pakistan · DIRBS",
    desc: "PTA mobile registration tax for 2026-27 on passport or CNIC — customs duty, regulatory duty, sales tax, income tax and handset levy, every charge line by line.",
  },
  {
    name: "Zakat Calculator",
    href: "/zakat-calculator",
    tag: "Pakistan · Zakat",
    desc: "2.5% zakat on cash, gold, silver and business assets, with nisab worked out from editable gold and silver per-tola rates — and a plain due / not-due verdict.",
  },
  {
    name: "UK Take-Home Pay Calculator",
    href: "/uk-take-home-pay-calculator",
    tag: "UK · Tax 2026/27",
    desc: "UK take-home pay for 2026/27 from a salary or hourly rate: income tax, employee National Insurance and net pay for England, Wales & NI or Scotland's six bands.",
  },
  {
    name: "IR35 Calculator",
    href: "/ir35-calculator",
    tag: "UK · Contractors",
    desc: "Inside vs outside IR35 take-home from your day rate: employer NI and the skills levy out of the rate, then PAYE tax and employee NI on the deemed salary — line by line.",
  },
  {
    name: "Umbrella vs Limited Company",
    href: "/umbrella-vs-limited-company",
    tag: "UK · Contractor Guide",
    desc: "The plain-English comparison: how umbrella deductions really work (margin, employer NI, levy), limited company basics, a side-by-side table and who should pick which.",
  },
  {
    name: "H-1B Lottery Calculator",
    href: "/h1b-lottery-calculator",
    tag: "US Visas · H-1B",
    desc: "Your H-1B selection odds under the FY2027 wage-weighted lottery, by DOL prevailing wage level — Level I ~15% to Level IV ~61% — from official USCIS data.",
  },
  {
    name: "Visa Bulletin Priority Date Checker",
    href: "/visa-bulletin",
    tag: "US Visas · Green Card",
    desc: "October 2026 visa bulletin final action dates for EB-1, EB-2 and EB-3 (India, China, Rest of World) — enter your priority date to check if your category is current.",
  },
  {
    name: "F1 Visa Interview Questions",
    href: "/f1-visa-interview-questions",
    tag: "US Visas · Students",
    desc: "F1 student visa interview prep: the five question groups officers use, sample questions for each, and 10 practical tips on finances, home ties and confidence.",
  },
  {
    name: "Countdown Timer",
    href: "/countdown-timer",
    tag: "Time · Focus",
    desc: "An online countdown timer with an alarm that stays accurate in background tabs and shows the time left in the tab title — plus preset pages from 1 to 60 minutes, including a 25-minute Pomodoro.",
  },
  {
    name: "Days Between Dates Calculator",
    href: "/days-between-dates-calculator",
    tag: "Dates · Deadlines",
    desc: "Total days, business days and weeks between two dates — plus add or subtract calendar or business days from any date, with the counting rule stated plainly.",
  },
  {
    name: "Square Feet Calculator",
    href: "/square-feet-calculator",
    tag: "Home · DIY",
    desc: "Square footage for multiple rooms and shapes at once, with a waste allowance, sq yd / m² conversions and a material cost estimate for flooring, tile and paint jobs.",
  },
  {
    name: "Love Calculator",
    href: "/love-calculator",
    tag: "Astrology · Compatibility",
    desc: "A love compatibility test that doesn't roll dice: a deterministic score from two names — the same every time — plus a zodiac element reading when you add your signs.",
  },
  {
    name: "BMI Calculator",
    href: "/bmi-calculator",
    tag: "Health · Body",
    desc: "Your Body Mass Index on the WHO scale in imperial or metric, with the healthy weight range for your exact height. Instant and private.",
  },
  {
    name: "VAT Calculator",
    href: "/vat-calculator",
    tag: "Finance · Tax",
    desc: "Add or remove VAT for 11 countries — Spain, Mexico and Latin America — with multi-line invoices, optional withholdings and the total in words. Free, no sign-up.",
  },
  {
    name: "QR Code Generator",
    href: "/qr-code-generator",
    tag: "Generator · Business",
    desc: "Free QR codes with no watermark and no expiry: URL, text, WiFi, vCard, WhatsApp, email and phone. Download as a 1024px PNG or a vector SVG, generated entirely in your browser.",
  },
  {
    name: "Sun, Moon & Rising Calculator",
    href: "/sun-moon-rising-calculator",
    tag: "Astrology · Big Three",
    desc: "Your Big Three from your birth date, time and city: Sun, Moon and Rising signs with exact degrees, calculated in your browser from real astronomical positions. Free, no sign-up.",
  },
  {
    name: "Marla to Square Feet Converter",
    href: "/marla-to-square-feet-converter",
    tag: "Land · Pakistan",
    desc: "Convert Marla, Kanal, square feet, square yards (gaj), square metres, acres and sarsai at the 272.25 revenue, 225 society and 250 CDA standards — plus plot dimensions and price per Marla. Free, no sign-up.",
  },
  {
    name: "Roof Pitch Calculator",
    href: "/roof-pitch-calculator",
    tag: "Construction · Roofing",
    desc: "Rise and run to pitch (x/12), angle in degrees, slope %, pitch multiplier, rafter length and roof area — with the full 1/12 to 12/12 pitch chart and typical uses. Free, no sign-up.",
  },
  {
    name: "Fancy Text Generator",
    href: "/fancy-text-generator",
    tag: "Text · Social",
    desc: "Type once and copy 26+ fancy Unicode text styles — bold, script, gothic, bubble, small caps and more — for Instagram bios, TikTok and Discord. Click to copy, nothing stored.",
  },
  {
    name: "Secret Santa Generator",
    href: "/secret-santa-generator",
    tag: "Seasonal · Christmas",
    desc: "Add names, set exclusions for couples, and draw matches nobody can peek at — pass-the-phone reveal or a private link per person. Runs entirely in your browser, nothing stored.",
  },
  {
    name: "Coast FIRE Calculator",
    href: "/coast-fire-calculator",
    tag: "Finance · FIRE",
    desc: "Your Coast FIRE number, full FIRE number, progress % and the age you can stop contributing and let compounding finish the job — all in today's dollars. Free, no sign-up.",
  },
  {
    name: "Tola to Gram Converter",
    href: "/tola-to-gram-converter",
    tag: "Gold · Pakistan",
    desc: "Convert tola, gram, masha, ratti and troy ounce (1 tola = 11.6638 g), turn a per-tola gold rate into per-gram prices, and check pure gold content by karat. Free, no sign-up.",
  },
  {
    name: "No Tax on Overtime Calculator",
    href: "/no-tax-on-overtime-calculator",
    tag: "Tax · USA 2025–2028",
    desc: "The new Schedule 1-A overtime deduction: your qualified FLSA premium, the $12,500/$25,000 cap, the MAGI phase-out, and the federal income tax it saves — FICA note included. Free, no sign-up.",
  },
  {
    name: "No Tax on Tips Calculator",
    href: "/no-tax-on-tips-calculator",
    tag: "Tax · USA 2025–2028",
    desc: "Deduct up to $25,000 of reported tips on Schedule 1-A: cap, MAGI phase-out and the federal income tax saved, worked out with the real 2026 brackets. Free, no sign-up.",
  },
  {
    name: "Car Loan Interest Deduction Calculator",
    href: "/car-loan-interest-deduction-calculator",
    tag: "Tax · USA 2025–2028",
    desc: "Up to $10,000 of interest on a new US-assembled car is deductible: run the six eligibility checks, then the cap and the $200-per-$1,000 phase-out. Free, no sign-up.",
  },
  {
    name: "W-2 Box 12 Code TT Checker",
    href: "/w2-box-12-code-tt-checker",
    tag: "Tax · W-2 2026",
    desc: "New for 2026 W-2s: rebuild your expected overtime premium and compare it with the Box 12 code TT figure — if TT is too low, your deduction is capped at the wrong number. Free, no sign-up.",
  },
  {
    name: "Tipped Occupation Code Lookup",
    href: "/tipped-occupation-code-lookup",
    tag: "Tax · W-2 2026",
    desc: "All 71 official TTOC codes for W-2 Box 14b in one searchable list, plus a checker for the code on your own W-2 — a wrong code or a 000 can kill your $25,000 tips deduction. Free, no sign-up.",
  },
  {
    name: "Temp Mail",
    href: "https://tempmaill.tech",
    external: true,
    tag: "Disposable email",
    desc: "Free disposable email addresses — get an inbox in seconds for sign-ups and testing, and keep your real inbox spam-free.",
  },
  {
    name: "PlayZone",
    href: "https://games.tempmaill.tech",
    external: true,
    tag: "Browser games",
    desc: "Free browser games that run instantly with no download — plus guides and tips for classic card and puzzle games.",
  },
];

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Free Tools — WebStore Pro",
  url: "https://frinjo.me/tools",
  description:
    "A hub of WebStore Pro's free tools: BotView, Keyword Traffic Checker, IP Address Tracker, SEO Agent Kit, Temp Mail and PlayZone.",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: TOOLS.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      url: t.href.startsWith("http") ? t.href : `https://frinjo.me${t.href}`,
    })),
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://frinjo.me/" },
    { "@type": "ListItem", position: 2, name: "Free Tools", item: "https://frinjo.me/tools" },
  ],
};

const FAQS: [string, string][] = [
  [
    "Are these tools really free?",
    "Yes. BotView, the Keyword Traffic Checker and the SEO Agent Kit are free with no sign-up, and Temp Mail and PlayZone are free to use. They are the same tools WebStore Pro uses on its own sites.",
  ],
  [
    "Which tool should I start with?",
    "Start with the Keyword Traffic Checker to pick a keyword you can actually win, write the page, then run it through BotView to check its SEO, AEO and AI visibility before you promote it.",
  ],
  [
    "Do the tools store my data?",
    "BotView and the Keyword Traffic Checker generate their reports live from public data and do not require an account. Temp Mail inboxes are disposable by design.",
  ],
  [
    "Do I need an account to use these tools?",
    "No. Every calculator, checker and generator here works without an account, and most of them run entirely in your browser — the numbers, text and files you enter never leave your device. Nothing to install, nothing to sign up for.",
  ],
  [
    "How many free tools are there?",
    "More than 100 tool pages: 50+ calculators, checkers and generators in English, 8 tools in Spanish and 8 in French, plus a dedicated page for every popular hourly wage ($12–$100 an hour) and preset timer pages from 1 to 60 minutes. All of them are free.",
  ],
  [
    "Can I use these tools in my business or classroom?",
    "Yes — they are free for personal, classroom and commercial use. Teachers run the grade calculators, test-score grader and dice roller; businesses check keywords and audit their sites with the SEO tools; and anyone can link to a tool from their own site. If you want a custom tool built for your own website, that is what WebStore Pro does for clients.",
  ],
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const card =
  "rounded-3xl border border-stone-200 bg-white p-8 hover:shadow-xl hover:border-orange-200 transition flex flex-col";

export default function ToolsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* HERO */}
      <section id="top" className="bg-orange-50 dot-grid pt-16 sm:pt-24 pb-16 sm:pb-20 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] bg-orange-600 text-white rounded-full px-3 py-1 mb-5">
            Free · No sign-up
          </span>
          <h1 className="font-display text-5xl sm:text-7xl font-bold text-stone-900 leading-tight">
            Our <span className="text-gold-gradient">Tools</span>
          </h1>
          <p className="mt-5 text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
            Every free tool WebStore Pro builds and uses — in one place. Check a site, research a
            keyword, grab a disposable inbox, or take a game break.
          </p>
        </div>
      </section>

      {/* TOOL CARDS */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHead
            eyebrow="The toolbox"
            title="All tools"
            sub="Each tool lives on its own page — this hub just keeps them together."
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 text-left">
            {TOOLS.map((t) =>
              t.external ? (
                <a key={t.name} href={t.href} target="_blank" rel="noopener noreferrer" className={card}>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700 mb-3">{t.tag}</p>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-3">{t.name}</h3>
                  <p className="text-stone-600 leading-relaxed flex-1">{t.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-semibold text-orange-700">
                    Open tool <Icon name="arrow" className="w-4 h-4" />
                  </span>
                </a>
              ) : (
                <Link key={t.name} href={t.href} className={card}>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700 mb-3">{t.tag}</p>
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-3">{t.name}</h3>
                  <p className="text-stone-600 leading-relaxed flex-1">{t.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-semibold text-orange-700">
                    Open tool <Icon name="arrow" className="w-4 h-4" />
                  </span>
                </Link>
              ),
            )}
          </div>
        </div>
      </section>

      {/* HOW THEY FIT TOGETHER */}
      <section className="py-16 sm:py-20 bg-stone-950 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] mb-3 text-orange-400">Workflow</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">How the SEO tools fit together</h2>
          <p className="mt-6 text-stone-300 leading-relaxed">
            Pick a winnable keyword with the Keyword Traffic Checker, publish the page, then audit it with
            BotView for SEO, AEO and AI visibility. The SEO Agent Kit documents the full workflow behind
            both — the same process WebStore Pro runs for its own sites and clients.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/keyword-traffic-checker" className={btnPrimary}>
              Start with a keyword <Icon name="arrow" className="w-5 h-5" />
            </Link>
            <Link href="/botview" className={btnOutline}>
              Then audit the page
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <SectionHead eyebrow="FAQ" title="Tools questions, answered" />
          <div className="space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="rounded-2xl border border-stone-200 bg-stone-50/60 open:bg-white open:shadow-md transition group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 px-6 py-5 font-bold text-stone-900 [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-700 grid place-items-center group-open:rotate-45 transition-transform text-xl leading-none">+</span>
                </summary>
                <p className="px-6 pb-6 text-stone-600 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
