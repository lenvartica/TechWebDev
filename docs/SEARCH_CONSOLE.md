# Google Search Console checklist
1. **Verify ownership**: the two existing `google*.html` files stay in place (HTML-file method). A Domain property needs a DNS TXT record on decankonnect.co.ke instead.
2. **Submit sitemap**: Sitemaps -> add `sitemap.xml` (an index pointing to pages, courses, lessons).
3. **Inspect URLs**: URL Inspection -> test a lesson, e.g. `/lessons/<slug>/`; use "View crawled page" to confirm title, canonical and structured data appear.
4. **Indexing errors**: Pages report. Appearing in a sitemap does not guarantee indexing.
5. **Core Web Vitals**: Experience -> Core Web Vitals (needs real traffic before data appears).
6. **Performance**: Search results report for queries, clicks and impressions.
7. **Structured data**: validate with the Rich Results Test; fix reported errors in `api/page.js`.
Old `*.html` and `?id=` URLs return 301 redirects to the clean URLs, so Google will consolidate them over time.
