/**
 * Long-form guide content for the SEO checker pages. Each entry is written
 * for that specific tool: what it does, how to read the report, a worked
 * example and the mistakes people make with it. Rendered by SeoToolPage
 * when a guide exists for the page slug.
 */
export interface SeoToolGuide {
  heading: string;
  intro: string[];
  stepsTitle: string;
  steps: string[];
  exampleTitle: string;
  example: string[];
  pitfallsTitle: string;
  pitfalls: string[];
  extraFaqs: [string, string][];
}

export const SEO_TOOL_GUIDES: Record<string, SeoToolGuide> = {
  "sitemap-checker": {
    heading: "How to use the Sitemap Checker — and what to fix first",
    intro: [
      "A sitemap is not a ranking factor by itself, but it is the clearest statement you can make to a search engine about which pages matter. When the sitemap lists dead URLs, redirects or pages you have blocked with noindex, you are spending crawl budget on contradictions and telling Google your site is not well maintained. This checker fetches your sitemap the same way a crawler would — starting at /sitemap.xml, following any Sitemap: line in robots.txt, and walking one level into a sitemap index — so what you see here is close to what Googlebot sees.",
      "Run it after every migration, redesign or bulk content change. Those are the moments sitemaps silently go stale: old URLs stay listed for months, new sections never get added, and lastmod dates freeze at the launch date. A two-minute check catches all three before they cost you indexation.",
    ],
    stepsTitle: "Reading your sitemap report, step by step",
    steps: [
      "Enter your homepage URL (not the sitemap URL itself) and run the check — the tool locates the sitemap for you, including index files.",
      "Check the URL count against reality: if your site has 300 indexable pages but the sitemap lists 90, whole sections are missing; if it lists 900, it is probably full of tag, filter or duplicate URLs.",
      "Look at the lastmod result. Fresh, honest lastmod dates help crawlers prioritise changed pages; a single frozen date on every URL teaches Google to ignore the field.",
      "Review the live-URL spot check. Any sampled URL that does not return 200 is a direct crawl-budget leak — fix or remove it.",
      "Re-run after fixes and compare counts, so you know the regenerated sitemap actually shipped.",
    ],
    exampleTitle: "Worked example: the stale sitemap after a redesign",
    example: [
      "A common pattern we see in audits: a store redesigns, product URLs change from /product/name to /shop/name, but the sitemap plugin keeps serving the old file from cache. The checker reports 412 URLs, the spot check shows redirects instead of 200s, and lastmod is eight months old. Google keeps crawling the old URLs, follows redirects, and indexes the new pages slowly because nothing is actively pointing at them.",
      "The fix takes minutes once spotted: regenerate the sitemap from the live URL structure, confirm the count matches the real catalogue, submit the sitemap URL in Google Search Console, and re-run this checker until every sampled URL returns 200. Indexation of the new structure typically speeds up within days.",
    ],
    pitfallsTitle: "Sitemap mistakes this checker helps you avoid",
    pitfalls: [
      "Listing noindexed or robots-blocked pages — you are asking for a crawl and forbidding it at the same time.",
      "One giant sitemap past the 50,000 URL / 50 MB limit instead of a sitemap index with child files per section.",
      "Fake lastmod dates that update daily on unchanged pages; Google learns to distrust them and you lose the prioritisation benefit.",
      "Forgetting the Sitemap: line in robots.txt, which is how other search engines (not just Google) discover the file.",
    ],
    extraFaqs: [
      ["Does a sitemap guarantee indexing?", "No. A sitemap is a discovery and prioritisation hint. Pages still need to be crawlable, canonical and worth indexing. What a clean sitemap does is remove friction: Google finds your important pages faster and wastes less crawl budget on dead ends."],
      ["How often should I check my sitemap?", "After every migration, redesign, URL-structure change or bulk publish — and otherwise once a month. Sitemaps break silently; the site looks fine to visitors while crawlers work from an outdated map."],
    ],
  },
  "meta-tag-checker": {
    heading: "How to use the Meta Tag Checker — titles and descriptions that earn clicks",
    intro: [
      "Your title tag and meta description are your listing in the search results — the only copy most searchers ever read before deciding whether to click. This checker pulls the live meta tags from any URL and measures them the way Google does: title length in characters and pixels, description length, Open Graph tags for social sharing, and whether the basics (canonical, robots, viewport, charset) are present at all.",
      "The most expensive meta mistakes are boring ones: the same title on forty pages, descriptions auto-generated from the first paragraph of boilerplate, titles so long the important words get cut off. None of these show up when you browse your own site, which is exactly why a checker earns its keep.",
    ],
    stepsTitle: "Reading your meta tag report, step by step",
    steps: [
      "Enter the exact page URL you want to inspect — meta tags are per-page, so check your homepage, a category page and a product or article page separately.",
      "Check title length first: aim for roughly 50–60 characters with the main keyword near the front, before truncation hides it.",
      "Read the meta description as an advert: 140–160 characters, a clear benefit, and a reason to click this result over the nine others.",
      "Verify Open Graph title, description and image — these decide how the page looks when shared on WhatsApp, Facebook or LinkedIn.",
      "Confirm canonical and robots tags say what you intend; an accidental noindex here removes the page from search entirely.",
    ],
    exampleTitle: "Worked example: the duplicated title problem",
    example: [
      "An online store we audited had the title 'Buy Online in Pakistan | StoreName' on every category page, because the theme used one global title pattern. Search engines saw thirty near-identical listings and ranked none of them well; click-through rate sat under 1% even where the site appeared on page one.",
      "Rewriting each category title around its actual search intent — 'Men's Running Shoes — Prices in Pakistan | StoreName' — and giving each a unique description lifted CTR within weeks without any ranking change. Run this checker on a few of your own templates to see whether you have the same hidden duplication.",
    ],
    pitfallsTitle: "Meta tag mistakes this checker helps you avoid",
    pitfalls: [
      "Keyword-stuffed titles that read like a list; Google rewrites them and you lose control of your own listing.",
      "Missing meta descriptions, which force Google to invent a snippet from random page text — often navigation or cookie notices.",
      "Titles that change between what you set in your CMS and what actually ships, because a plugin or theme overrides them.",
      "Forgetting og:image, so shared links show a blank or random image and get a fraction of the clicks.",
    ],
    extraFaqs: [
      ["Does Google always use my meta description?", "No — Google rewrites descriptions in a large share of results, especially when the query matches page text better than your description. A well-written, query-relevant description is still used often enough, and it is the only version you control, so it is worth writing properly."],
      ["How long should a title tag be in 2026?", "There is no hard limit, but Google typically displays about 50–60 characters (roughly 580 pixels) before truncating. Put the keyword and the distinguishing words first so truncation never hides what the page is about."],
    ],
  },
  "competitor-checker": {
    heading: "How to use the Competitor Checker — see why they rank and you don't",
    intro: [
      "When a competitor outranks you, the reason is usually visible on the page itself: a clearer title, deeper content, better structure, stronger internal linking, or simply answering the query more completely. This checker fetches a competitor URL and breaks down the on-page signals — title, headings, word count, links, images, schema — so you can compare their page against yours side by side instead of guessing.",
      "Use it before writing or rewriting a page. Ten minutes studying the pages already ranking for your keyword tells you the bar you have to clear: how thorough the content is, what subtopics every ranking page covers, and where the gaps are that none of them answer well.",
    ],
    stepsTitle: "Running a competitor comparison, step by step",
    steps: [
      "Search your target keyword and copy the URL of a page ranking in the top three — that is the standard to beat, not the average result.",
      "Run the checker on their URL and note title structure, heading outline, word count and how many internal links support the page.",
      "Run the same check on your own page and list the concrete differences: missing subtopics, thinner content, weaker title, fewer supporting links.",
      "Look for what they do badly — outdated information, no examples, slow or cluttered layout. That gap is your opening.",
      "Rewrite to cover everything they cover, plus the gap, in a clearer structure. Matching them only ties; the extra value is what moves you up.",
    ],
    exampleTitle: "Worked example: outranking a bigger site",
    example: [
      "A small services business wanted to rank for a local keyword dominated by a national directory. The checker showed the directory page was 380 words of generic text with no pricing, no FAQs and no local detail — it ranked on domain strength alone. The business published a 1,200-word page with real prices, service areas, photos and answers to the questions customers actually ask.",
      "Within two months the detailed page passed the directory. That is the pattern this tool is built to reveal: big sites often rank with weak pages, and a genuinely more useful page from a smaller site can beat them on relevance and completeness.",
    ],
    pitfallsTitle: "Competitor analysis mistakes to avoid",
    pitfalls: [
      "Copying the competitor's content or structure word for word — you inherit their ceiling and risk duplicate-content problems.",
      "Comparing against the wrong page: their homepage instead of the specific page that ranks for your keyword.",
      "Chasing word count alone. Depth means covering the subtopics searchers need, not padding to a number.",
      "Ignoring internal links: a ranking page often wins because the whole site funnels authority to it, not because the page itself is special.",
    ],
    extraFaqs: [
      ["Can I check my own page with this tool?", "Yes — that is the point of the comparison. Run your page and the competitor page through the same checks so the differences are measured identically, then work through the gap list."],
      ["How many competitors should I analyse?", "The top three to five results for your keyword. If all of them cover a subtopic, you must too; if none of them answer something searchers clearly want, that is your differentiator."],
    ],
  },
  "schema-checker": {
    heading: "How to use the Schema Checker — structured data that earns rich results",
    intro: [
      "Schema markup is how you tell search engines, in machine-readable form, what a page actually is: a product with a price, an article with an author, a business with opening hours, a FAQ with questions and answers. Done right, it earns rich results — stars, prices, FAQ dropdowns — that make your listing bigger and more clickable than the plain blue links around it. This checker extracts the structured data from any URL and shows what is present, what type it is, and whether the key fields are filled in.",
      "Schema fails quietly. A missing price field, a date in the wrong format, or JSON-LD broken by a stray quote means Google simply ignores the markup — no error in your CMS, no warning on the page, just no rich result. Checking the live output is the only way to know it survived your theme and plugins.",
    ],
    stepsTitle: "Reading your schema report, step by step",
    steps: [
      "Enter the page URL — product, article or service pages benefit most, so start there rather than the homepage.",
      "Confirm the expected type is present: Product on products, Article or BlogPosting on posts, LocalBusiness on your contact or location pages, FAQPage where you show FAQs.",
      "Check the fields Google actually uses: price and availability for products, author and datePublished for articles, rating only if real reviews exist.",
      "Look for duplicate or conflicting blocks — two plugins adding different schema for the same page confuses parsers.",
      "After fixing, validate again here, then watch Search Console's enhancement reports for the rich result to register.",
    ],
    exampleTitle: "Worked example: FAQ schema that never rendered",
    example: [
      "A clinic's service pages had a visible FAQ section and the owner was sure FAQ schema was installed. The checker showed no FAQPage block at all — the plugin added it only on blog posts, not on the custom service template. Adding the markup to the template made the pages eligible for FAQ rich results, doubling the space their listings occupied in search.",
      "The lesson generalises: schema settings in a dashboard are a promise, not proof. What matters is the JSON-LD in the delivered HTML, which is exactly what this checker reads.",
    ],
    pitfallsTitle: "Schema mistakes this checker helps you avoid",
    pitfalls: [
      "Marking up content that is not visible on the page — reviews, FAQs or prices users cannot see can trigger a manual action.",
      "Fake or self-serving ratings: aggregateRating without genuine reviews is against Google's guidelines.",
      "Outdated prices or availability in Product schema that contradict the page, which gets rich results withdrawn.",
      "Broken JSON from unescaped quotes in titles or descriptions, silently invalidating the whole block.",
    ],
    extraFaqs: [
      ["Does schema markup improve rankings directly?", "It is not a direct ranking factor, but rich results raise click-through rate, and clearer entity understanding helps Google match your page to the right queries. Treat it as visibility and CTR work, not a ranking shortcut."],
      ["Which schema types matter most for a small business?", "LocalBusiness (or your specific subtype), Product/Offer for anything you sell, FAQPage for genuine FAQs, Article for blog content, and BreadcrumbList site-wide. Those five cover most rich-result opportunities."],
    ],
  },
  "image-seo-checker": {
    heading: "How to use the Image SEO Checker — alt text, sizes and speed",
    intro: [
      "Images are usually the heaviest part of a page and the least optimised. Oversized files slow loading, missing alt text shuts out screen-reader users and image search, and generic filenames like IMG_2041.jpg tell Google nothing. This checker scans a page's images and reports alt-text coverage, dimensions and file weight so you can see exactly which images are helping and which are dragging the page down.",
      "Image search is also real traffic: product photos, diagrams and how-to images rank in Google Images and send buyers. Alt text and descriptive filenames are how those images get understood and surfaced.",
    ],
    stepsTitle: "Reading your image report, step by step",
    steps: [
      "Enter the page URL — start with image-heavy pages: product pages, galleries, long guides.",
      "Check alt-text coverage. Every meaningful image needs a short, honest description; decorative images should have empty alt so screen readers skip them.",
      "Look at the largest files first. A 2 MB hero image displayed at 800 pixels wide should be resized and compressed to a fraction of that.",
      "Check dimensions: images should be served close to their display size, in modern formats (WebP or AVIF) where possible.",
      "Fix the worst offenders, re-run the check, and watch the page's total image weight fall.",
    ],
    exampleTitle: "Worked example: the 6 MB product page",
    example: [
      "A clothing store's product pages loaded in over eight seconds on mobile. The checker showed twelve images averaging 500 KB each — full-resolution camera files scaled down by the browser. Resizing to the actual display width, converting to WebP and adding alt text with the product name and colour cut page weight by 80%.",
      "Load time dropped under three seconds, and the same images started appearing in Google Images for product searches, because they finally had descriptive alt text and filenames. One fix, two wins: speed and image-search visibility.",
    ],
    pitfallsTitle: "Image SEO mistakes this checker helps you avoid",
    pitfalls: [
      "Keyword-stuffed alt text ('best shoes buy shoes cheap shoes') — write for a person who cannot see the image.",
      "Uploading print-resolution files and letting CSS shrink them; the visitor still downloads every byte.",
      "Missing width and height attributes, which cause layout shift as images load and hurt Core Web Vitals.",
      "Lazy-loading the hero image — the first image should load eagerly, everything below the fold can wait.",
    ],
    extraFaqs: [
      ["How long should alt text be?", "A short sentence — roughly 5 to 15 words — describing what the image shows and, where natural, its context on the page. 'Red running shoe side view on white background' beats both 'shoe' and a paragraph."],
      ["Does image file size really affect rankings?", "Indirectly, yes: heavy images slow the page, and page speed and Core Web Vitals are ranking signals, especially on mobile. Fast pages also convert better, which matters more than the ranking nudge."],
    ],
  },
  "technical-seo-checker": {
    heading: "How to use the Technical SEO Checker — the foundations under your content",
    intro: [
      "Technical SEO is everything that decides whether search engines can crawl, render and index your pages correctly: status codes, canonicals, robots directives, HTTPS, mobile viewport, structured data, page weight. Great content on a technically broken site still loses, because Google cannot reliably reach or trust it. This checker runs the foundation checks against any URL and flags what is broken, missing or contradictory.",
      "Run it after migrations, theme changes and plugin updates — the moments technical settings silently reset. A staging noindex left on after launch, a canonical pointing at the old domain, a robots.txt blocking the whole site: these are classic, catastrophic and completely invisible to a human browsing the site.",
    ],
    stepsTitle: "Reading your technical report, step by step",
    steps: [
      "Enter your homepage first, then a key inner page — technical problems often affect templates, not single pages.",
      "Confirm the page returns 200, is indexable (no accidental noindex), and its canonical points to itself or the intended URL.",
      "Check HTTPS and mixed content: every resource should load securely, with no http:// leftovers.",
      "Verify the mobile viewport tag and reasonable page weight — most traffic and Google's indexing are mobile-first.",
      "Work through warnings in order of severity: indexation blockers first, then canonical conflicts, then performance hints.",
    ],
    exampleTitle: "Worked example: the launch-day noindex",
    example: [
      "It happens every month somewhere: a site is rebuilt on a staging subdomain with 'discourage search engines' switched on, then launched live with the setting still enabled. Traffic falls off a cliff over two weeks as Google drops pages. The owner blames the redesign's content; the real cause is one meta robots tag.",
      "A technical check on launch day catches it in seconds — the report shows noindex on the homepage in plain language. That single check is worth more than a month of content if it saves you from deindexing your own site.",
    ],
    pitfallsTitle: "Technical mistakes this checker helps you avoid",
    pitfalls: [
      "Canonical tags pointing to the homepage from every page, telling Google your inner pages are duplicates.",
      "Robots.txt blocking CSS and JS, so Google renders a broken, unstyled version of your pages.",
      "Redirect chains (old → older → current) that waste crawl budget and dilute signals; link directly to the final URL.",
      "Soft 404s: missing pages returning 200 with a 'not found' message, which pollutes the index.",
    ],
    extraFaqs: [
      ["How often should I run a technical check?", "After every migration, redesign, theme or major plugin change, and a quick pass monthly. Technical breakage is silent — rankings and traffic are usually the first symptom, weeks later."],
      ["What is the single most damaging technical error?", "An accidental site-wide noindex or a robots.txt disallow of the whole site. Both remove you from search entirely while the site looks perfectly normal to visitors."],
    ],
  },
  "on-page-seo-checker": {
    heading: "How to use the On-Page SEO Checker — one page, fully optimised",
    intro: [
      "On-page SEO is everything you control on the page itself: the title, headings, content depth, internal links, images and URL. It is the highest-leverage work in SEO because it needs no one's permission — no outreach, no budget, just fixing what is already yours. This checker audits a single URL against the on-page fundamentals and shows exactly which signals are strong, weak or missing.",
      "The typical finding is not that a page is terrible, but that it is unfinished: a title that does not mention the keyword, headings that skip levels or repeat the title, 300 words where competitors have 1,200, no internal links in or out. Each gap is small; together they decide whether the page ranks on page one or page four.",
    ],
    stepsTitle: "Reading your on-page report, step by step",
    steps: [
      "Enter the page URL and, where asked, the keyword you want it to rank for — relevance is judged against that target.",
      "Check the title and H1: both should contain the keyword naturally, and they should not be identical copies of each other.",
      "Review the heading outline. H2s should map the subtopics a searcher expects; if the outline reads like a table of contents, the page is structured well.",
      "Compare word count and depth against the pages currently ranking — not to hit a magic number, but to spot missing subtopics.",
      "Count internal links: the page should link out to related pages with descriptive anchor text, and other pages should link back to it.",
    ],
    exampleTitle: "Worked example: from page three to page one",
    example: [
      "A services page sat at position 24 for its main keyword. The checker showed a generic title ('Our Services'), no keyword in the H1, 260 words, and zero internal links from the blog posts that mentioned the service. Nothing was 'wrong' — the page was simply not signalling what it was about.",
      "Retitling it around the keyword, expanding it to cover pricing, process and FAQs, and adding internal links from five relevant articles moved it to position 6 within six weeks. On-page fixes compound: clearer relevance plus internal authority is often all a stuck page needs.",
    ],
    pitfallsTitle: "On-page mistakes this checker helps you avoid",
    pitfalls: [
      "Multiple H1s or heading levels chosen for font size instead of structure, which muddles the page outline.",
      "Thin content that restates the title in 200 words — searchers (and Google) want the actual answer, examples and specifics.",
      "Anchor text like 'click here' on internal links, wasting the clearest relevance signal you control.",
      "Optimising for a keyword nobody searches, or one so broad the page can never satisfy it.",
    ],
    extraFaqs: [
      ["How many words should a page have to rank?", "As many as the topic needs — no more. Check what ranks: if top results average 1,500 words with guides and FAQs, a 300-word page will struggle; if they are concise product pages, padding hurts. Depth and completeness matter, not the count itself."],
      ["Should the keyword appear in the URL?", "It helps clarity and click-through, and short descriptive URLs are easier to share. But do not change established URLs just to add a keyword — the redirect risk outweighs the small gain."],
    ],
  },
  "robots-txt-checker": {
    heading: "How to use the Robots.txt Checker — crawl rules without the accidents",
    intro: [
      "Your robots.txt is a small text file with outsized power: it tells every crawler which parts of your site it may fetch. One wrong line can block your entire site from Google, and one missing line can leave admin, cart and internal search pages wasting crawl budget. This checker fetches your live robots.txt, parses the rules per user-agent, and flags blocks that look accidental or overly broad.",
      "Robots.txt is also widely misunderstood. It controls crawling, not indexing — a blocked page can still appear in search results without a snippet if other sites link to it. And it is public: anything you list there, you are advertising. Knowing exactly what your file says, as crawlers read it, is basic site hygiene.",
    ],
    stepsTitle: "Reading your robots.txt report, step by step",
    steps: [
      "Enter your domain — the checker fetches /robots.txt exactly as a crawler would.",
      "Check the wildcard (User-agent: *) rules first: a Disallow: / here blocks everything and is almost always a staging leftover.",
      "Review what is disallowed: admin areas, cart/checkout, internal search and filter parameters are normal; your blog, products or CSS/JS folders are not.",
      "Confirm the Sitemap: line is present and points to the live sitemap URL — this is how crawlers discover it.",
      "If you run ads or use specific bots, check their individual user-agent blocks say what you intend.",
    ],
    exampleTitle: "Worked example: the blocked stylesheet",
    example: [
      "An e-commerce site lost rankings after a 'security hardening' added Disallow rules for several folders — including the one serving CSS and JavaScript. Google could still fetch the HTML but rendered pages unstyled and half-broken, and its quality assessment of the pages dropped accordingly.",
      "The robots check highlighted the asset folders immediately. Removing those two lines restored proper rendering, and rankings recovered over the following weeks. Moral: never block the resources Google needs to see your page as users do.",
    ],
    pitfallsTitle: "Robots.txt mistakes this checker helps you avoid",
    pitfalls: [
      "Using robots.txt to hide sensitive pages — it is a public file; use authentication or noindex instead.",
      "Blocking URLs with parameters so broadly that product or category pages get caught in the pattern.",
      "Forgetting that rules are case-sensitive and path-specific; /Admin and /admin are different rules.",
      "Leaving staging rules (Disallow: /) in place after launch — the single most catastrophic line in SEO.",
    ],
    extraFaqs: [
      ["Does robots.txt stop a page being indexed?", "Not reliably. It stops crawling, but if other pages link to the blocked URL, Google may still index it (usually without a description). To keep a page out of the index, allow crawling and add a noindex meta tag."],
      ["What should a typical robots.txt contain?", "Allow everything by default, disallow admin/cart/internal-search paths, and declare your sitemap. For most small sites, five to ten lines is plenty — complexity is where accidents hide."],
    ],
  },
  "local-seo-checker": {
    heading: "How to use the Local SEO Checker — be found by nearby customers",
    intro: [
      "For a business that serves a place — a clinic, a restaurant, a repair service, a shop — local search is where the money is. 'Near me' and city-name searches carry buying intent that generic keywords never will, and the map pack at the top of those results gets the clicks. This checker examines the local signals on your website: name-address-phone consistency, location pages, LocalBusiness schema, and whether your pages actually mention the areas you serve.",
      "Your Google Business Profile does the heavy lifting off-site, but your website has to corroborate it. When the address on your site differs from your profile, or your service pages never name the city, Google trusts both less — and a competitor with consistent signals takes the map-pack spot.",
    ],
    stepsTitle: "Reading your local SEO report, step by step",
    steps: [
      "Enter your homepage or contact page URL — that is where crawlers look for your business details.",
      "Check name, address and phone (NAP) are present as plain text, not only inside an image or a map embed.",
      "Confirm LocalBusiness schema exists with the same NAP, opening hours and geo coordinates as your Google profile.",
      "Review whether service pages name your city and service areas naturally — in titles, headings and copy, not stuffed in footers.",
      "If you serve multiple locations, each deserves its own page with unique content, not one page listing twenty city names.",
    ],
    exampleTitle: "Worked example: the invisible clinic",
    example: [
      "A dental clinic ranked well for its name but never appeared for 'dentist near me' in its own neighbourhood. The checker found the address only inside a footer image, no LocalBusiness schema, and service pages that never mentioned the city. Google had a Business Profile but almost no corroborating signals from the website.",
      "Adding the address as text, schema with hours and coordinates, and city-specific service pages put the clinic into the map pack within a month. Local SEO is often this unglamorous: consistent facts, clearly stated, everywhere Google looks.",
    ],
    pitfallsTitle: "Local SEO mistakes this checker helps you avoid",
    pitfalls: [
      "Inconsistent phone numbers or addresses between your site, Google profile and directories — small differences erode trust.",
      "Fake location pages for cities you do not serve, with swapped city names; Google treats these as doorway pages.",
      "Hiding contact details in images or scripts that crawlers cannot read as text.",
      "Ignoring reviews: volume, recency and your responses influence map-pack rankings and click-through alike.",
    ],
    extraFaqs: [
      ["Do I need a physical address for local SEO?", "For the map pack, Google generally requires a real location or a defined service area with a verified profile. Service-area businesses can hide the address publicly while still ranking in the areas they serve."],
      ["How important is the Google Business Profile versus my website?", "Both matter and they reinforce each other. The profile drives map-pack visibility; your website's consistent NAP, schema and location content confirm the profile is legitimate and relevant."],
    ],
  },
  "internal-link-checker": {
    heading: "How to use the Internal Link Checker — pass authority where it earns",
    intro: [
      "Internal links are the one ranking lever fully in your hands. They tell Google which of your pages matter most, help crawlers discover new content, and pass authority from strong pages to the ones you want to rank. This checker maps the internal links on a page — how many, where they point, and what anchor text they use — so you can see whether your linking supports your goals or just your navigation menu.",
      "Most sites link by accident: menus and footers repeat the same links everywhere, blog posts link to nothing, and money pages receive no support from the content that ranks. A deliberate internal-link structure is often the difference between a page stuck at position 15 and the same page in the top five.",
    ],
    stepsTitle: "Reading your internal link report, step by step",
    steps: [
      "Enter a page URL — ideally an article or guide that gets traffic, since those are your authority donors.",
      "Count contextual links (inside the content), not just menu and footer links; contextual links carry the most relevance signal.",
      "Read the anchor texts: they should describe the destination ('hourly to salary calculator'), not say 'click here' or paste raw URLs.",
      "Check that links point to your important pages — services, products, cornerstone guides — not only to other blog posts.",
      "Look for orphan risk: important pages that nothing links to are nearly invisible to crawlers, however good they are.",
    ],
    exampleTitle: "Worked example: the orphan money page",
    example: [
      "A web-design business had a detailed pricing page that never ranked. The link check showed why: the page was linked only from the footer, while thirty blog posts about website costs linked to each other but never to pricing. Google reasonably concluded the page was unimportant.",
      "Adding contextual links from the ten most relevant posts, with descriptive anchors, moved the pricing page onto page one for its keyword — no new content, no backlinks, just internal structure doing its job.",
    ],
    pitfallsTitle: "Internal linking mistakes this checker helps you avoid",
    pitfalls: [
      "Linking every mention of a word to the same page (over-optimised anchors look manipulative and read badly).",
      "Broken internal links to deleted pages — a 404 leak of both authority and user trust.",
      "Burying important pages four clicks deep; aim for every key page within three clicks of the homepage.",
      "Only linking downwards (hub to posts) and never back up to the hub or service page that should rank.",
    ],
    extraFaqs: [
      ["How many internal links should a page have?", "There is no fixed number — link where it genuinely helps the reader. A long guide might naturally carry 10–20 contextual links; a short page, 3–5. Relevance and descriptive anchors matter more than count."],
      ["Do footer and menu links count?", "Yes, but they are discounted because they appear on every page. Contextual links inside relevant content carry far more weight for telling Google what a page is about and how important it is."],
    ],
  },
  "ai-readiness-checker": {
    heading: "How to use the AI Readiness Checker — get cited by AI answers",
    intro: [
      "Search is splitting in two: classic blue-link results, and AI answers — Google AI Overviews, ChatGPT, Perplexity — that summarise sources and cite a handful of them. Being one of the cited sources is the new page one. This checker examines whether your page is built to be understood and quoted by AI systems: clear answer-first structure, descriptive headings, structured data, and content that states facts plainly enough to extract.",
      "AI systems favour pages that answer directly. A page that opens with the answer, supports it with specifics, organises subtopics under clear headings and marks up FAQs and facts with schema is far more citable than a page that buries the point under three paragraphs of introduction.",
    ],
    stepsTitle: "Reading your AI readiness report, step by step",
    steps: [
      "Enter the page URL — guides, calculators and service pages are the most citable, so start there.",
      "Check the opening: does the first paragraph answer the page's core question directly, in plain language?",
      "Review headings: question-shaped H2s ('How much does X cost?') map neatly onto the queries AI systems answer.",
      "Confirm schema (FAQ, HowTo, Article, Product) is present so facts are machine-readable, not just prose.",
      "Look for concrete specifics — numbers, steps, definitions. AI citations favour pages that state verifiable facts over vague claims.",
    ],
    exampleTitle: "Worked example: the citable calculator page",
    example: [
      "A salary calculator page originally opened with marketing copy about the tool. Restructuring it answer-first — 'At $25 an hour, full-time pay is $52,000 a year' in the first lines, followed by the breakdown table, worked examples and FAQ schema — made the page a regular citation in AI answers for that query.",
      "The content barely changed; its extractability did. AI systems quote what they can lift cleanly: a direct answer, a table, a numbered list. Structure your best pages so the quotable unit is obvious.",
    ],
    pitfallsTitle: "AI readiness mistakes this checker helps you avoid",
    pitfalls: [
      "Burying the answer below introductions, stories or sales copy — extraction systems take the clearest statement they find, often from a competitor.",
      "Vague claims without numbers ('affordable prices', 'fast delivery') that no AI can cite as fact.",
      "Blocking AI crawlers in robots.txt without deciding to — check whether GPTBot, PerplexityBot and Google-Extended are allowed.",
      "No author or organisation signals; AI systems prefer sources they can attribute to a real entity.",
    ],
    extraFaqs: [
      ["Is AI search optimisation different from SEO?", "The foundations overlap — crawlable, fast, well-structured, authoritative pages win at both. The difference is emphasis: answer-first writing, extractable facts and schema matter even more when an AI is choosing sources to quote."],
      ["Should I allow AI crawlers in robots.txt?", "If you want citations and the traffic they bring, yes. Blocking them protects content from training use but removes you from AI answers entirely. Decide deliberately per crawler rather than by default."],
    ],
  },
  "backlink-checker": {
    heading: "How to use the Backlink Checker — who links to you, and is it helping?",
    intro: [
      "Backlinks remain one of Google's strongest ranking signals: a link from a relevant, trusted site is a vote that your page is worth ranking. This checker looks at the links pointing to a URL — how many, from where, with what anchor text — so you can judge whether your link profile is an asset, a gap, or a liability.",
      "Quality beats quantity by a wide margin. One link from a respected industry publication outweighs a hundred directory submissions, and a pile of spammy links can actively hurt. Knowing your profile is the starting point for any sensible link-building — and for spotting the toxic links worth disavowing.",
    ],
    stepsTitle: "Reading your backlink report, step by step",
    steps: [
      "Enter your homepage or a key page URL to see the links pointing at it.",
      "Look at referring domains, not raw link count — fifty links from one site count for far less than ten links from ten relevant sites.",
      "Read the anchor texts: a natural profile mixes brand names, URLs and descriptive phrases; exact-match keyword anchors everywhere look manufactured.",
      "Check relevance: links from sites in your industry or locality carry more weight than random unrelated domains.",
      "Flag anything obviously spammy — link farms, hacked sites, paid-link networks — as candidates for a disavow file.",
    ],
    exampleTitle: "Worked example: fewer links, better rankings",
    example: [
      "Two competing clinics: one had 800 backlinks, mostly from directories and low-quality blog comments; the other had 60, including the local newspaper, a university health page and several medical directories. The second clinic outranked the first for every money keyword.",
      "That is the modern link economy in miniature. When you audit your profile, count trust and relevance, not volume — and plan outreach that earns the second kind of link: useful content, local presence, genuine expertise that publications want to cite.",
    ],
    pitfallsTitle: "Backlink mistakes this checker helps you avoid",
    pitfalls: [
      "Buying bulk links — the fastest route to a manual action and a rankings collapse that takes months to undo.",
      "Exact-match anchor text on every link, a footprint Google's spam systems are tuned to catch.",
      "Ignoring broken backlinks: links pointing to deleted pages waste authority a redirect could recover.",
      "Chasing only homepage links while the pages you actually want to rank get none.",
    ],
    extraFaqs: [
      ["How many backlinks do I need to rank?", "It depends entirely on the competition. For a local keyword, a handful of relevant, trusted links may be enough; for a national commercial term, you need a profile comparable to the pages already ranking. Compare against competitors, not an absolute number."],
      ["Should I disavow spammy links?", "Only if they look like a deliberate negative-SEO attack or you previously bought links. Google ignores most random spam automatically; a careless disavow can remove links that were helping. When in doubt, leave them."],
    ],
  },
};
