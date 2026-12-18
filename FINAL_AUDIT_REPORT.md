# KushPortfolio final production audit

**Decision — local build passed. No commit, push or deployment.** Production still serves the baseline. Review the unresolved items below before release. No enquiry was sent.

## Scope and evidence

The local checkout is `C:/Users/kusha/Downloads/Codex folder`. An independent pre-edit source backup, excluding Git and Vercel state, was byte-checked before editing. Existing Git changes were preserved. Evidence links in this report point to local files outside the deployment.

- **124 URL entries** in the browser matrix per environment. Each variant contributed five principal pages, 53 project routes, Lab, the Nexora alias and the old Echoes URL. The root and a missing URL complete the set. These include redirects and aliases, not 124 different content pages.
- Production and local baseline were loaded in Edge through Playwright. Root navigation interrupted the first live measurement. A separate retry resolved to TVA. The direct homepages were measured independently. The repaired static output passed 124 × 11 = 1,364 viewport checks. There were 123 successful final destinations and one intentional 404. The final packaging pass removed two empty .gitkeep files and a redundant Studio configuration. Every remaining built file was byte-compared to the browser-tested build.
- Widths in CSS pixels were 320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560. Automated checks covered document overflow, selected text and control bounds, gallery row fill, image proportions, TVA left borders and footer-to-rail alignment. No persistent failures were found in the repaired matrix. No unexpected console or resource errors were recorded. The explicit missing URL generated the expected 404.
- Live and local shared project data, TVA CSS and portfolio image hashes matched. The live Studio page fetched at /studio used a 0.70 featured overlay while the checkout used 0.35. The root response also differed from the checkout's tiny router shell. Keep the lighter local overlay. Check the root and explicit Studio URL after the next approved deployment. The router still intentionally changes variants on homepage refresh. Case-study refresh preserved the project.
- No Studio or TVA footer clipping was reproduced. The existing shared TVA rule already starts at the rail edge and resets to zero at 820 px. The sidebar, header structure and footer dimensions were preserved. No further geometry change was justified.

## Findings by severity

| Severity | Evidence and action | Status |
|---|---|---|
| Critical | No confirmed critical defect in the tested scope | None found |
| High | Both enquiry forms allowed malformed emails to reach the intercepted submission handler. Restored native validation, guarded duplicate submissions and isolated cooldown storage failures | Fixed locally |
| Medium | Case images lost their intrinsic ratio before decoding. The Studio sample displaced the footer. Removed the overriding ratio and retained intrinsic width and height | Fixed locally |
| Medium | TVA used 22,198,955 bytes of card PNGs and continued rotating while offscreen. New lossless WebPs total 12,123,080 bytes. Decoded RGBA pixels matched exactly. The existing animation loop now sleeps offscreen | Fixed locally |
| Medium | Social links went to platform homepages or #. Reused @kushal.design and the Behance URL already listed on Contact. The Studio Lab back link had been overwritten by the variant switcher | Fixed links, Behance verification pending |
| Medium | Low contrast controls and supporting labels, missing menu names and focus containment, incomplete keyboard access to the sculpture, and silent form status changes | Improved, residual decorative contrast flags below |
| Medium | Inconsistent titles and missing canonicals, sharing metadata and project schema. Both variants appeared as separate sitemap entries | Fixed for rendered pages. Non-JavaScript sharing remains limited |
| Low | Default 404 had no route back. Root favicon was missing. Local build previously included a public nested configuration file. Missing MIME, framing and referrer controls | Fixed in build |
| Low | Filters did not communicate state, the image viewer retained its detail source after closing, and a few redundant sizing declarations conflicted | Fixed locally |

## Portfolio integrity

Scanned all 62 source files against the original import checksums in `C:/Users/kusha/Downloads/Pdf Folder`. The inventory includes 12 PDFs with 37 pages and 50 images. The previous visual review and review sheets were reused. All file checksums matched. The source contains one exact duplicate, the Tavola Hibiscus post and story. One shared image represents both. The introductory corporate cover remains excluded. This leaves **85 unique artwork sheets in 53 projects**. All 263 responsive WebPs had distinct hashes, matched production byte for byte and passed the source comparison. For the visual match, each derivative was compared with its ordered source preview at a common 96 × 96 analysis size. No mean channel difference exceeded 10 on the 0–255 scale. This detects wrong sheets or thumbnails, not subtle print colour differences. No original artwork, title, ID, order or catalogue record changed.

| Category | Projects | Artwork sheets |
|---|---:|---:|
| Brand Identity | 2 | 10 |
| Corporate Design | 8 | 14 |
| Packaging Design | 4 | 6 |
| Print Design | 11 | 12 |
| Social Media Design | 4 | 11 |
| Poster & Advertising Design | 6 | 10 |
| Illustration Design | 8 | 8 |
| Typography & Experimental Design | 4 | 4 |
| Merchandise Design | 2 | 6 |
| Creative Design | 4 | 4 |

Both homepages show seven selections. Both Work pages show 53 projects in the requested order. All ten filters plus All returned the expected counts. The test opened 106 case routes, verified title and page counts, decoded previews and detail images, and exercised zoom and close. WebKit repeated the galleries and six representative cases per variant. Every visible service list was retained. No missing deliverable or duplicate project was identified. Descriptions were checked against the artwork inventory. Existing experience claims and personal qualifications were not independently authenticated.

## Functional and accessibility results

- Desktop and mobile navigation, Work filters, selected gallery links, category return anchors, variant switching, Studio Lab filtering and return, Hire Me, case refresh, browser history, Escape, arrow navigation and zoom were exercised. Both mobile menus now focus Close and wrap Shift+Tab. Selected filters expose aria-pressed. Case return anchors landed about 100 px below the viewport top. Instagram opened the named profile. Behance returned HTTP 400 for both its root and profile from this network, so profile ownership and availability remain unverified.
- Both forms exposed ten design choices plus Other. Empty and malformed entries made zero intercepted requests after the repair. Mocked 422 and success responses exercised error recovery, loading, disabled controls, reset and cooldown persistence. Native validation and live status messages now work. The ten-second client cooldown is not server-side spam protection. No Formspree delivery, inbox, paid plan or server-side spam rules were tested.
- At all eleven widths Studio had a single canvas and six stationary display layers in z-order 0–5. Geometry inspection showed two children sharing a quaternion group. The sculpture minimum and pedestal top agreed within 0.000001 scene units. A mouse drag produced no selection, upright recovery restored the Y-only orientation, and arrow keys entered the same recovery path. The monitor and materials were retained. Offscreen sampling confirmed a stationary render state.
- The TVA card responded to mouse drag, keyboard flip, horizontal touch and tap. Vertical scrolling over the card succeeded. Recovery returned the X angle to effectively zero. Offscreen rotation stopped. Lossless texture comparisons cover the front and back. A mobile touch run measured the visible card at approximately 237 × 377 px on a 390 × 844 viewport. Manual visual inspection sampled representative angles, not every instantaneous orientation.
- Accessibility testing used axe-core with WCAG A/AA tags on 12 representative desktop routes in reduced-motion mode and a separate animated run. Eleven of twelve reduced-motion samples had zero reported violations after changes. Studio Home retained 11 contrast flags for large low-opacity service numerals and a decorative featured number. Their visible category titles and project name remain readable. The existing decorative treatment was kept. Animated runs also flagged partially faded text during reveal transitions. No full WCAG compliance claim. A physical screen reader, all possible focus orders and every touch target were not manually tested.
- Edge responsive emulation and Playwright WebKit ran on Windows. No physical Android, iPhone or iOS Safari testing was available. This was a route-wide automated audit plus sampled manual interaction and screenshot review. It cannot prove every pixel, intermediate animation frame, network condition or external destination.

## Performance

Measurements below are local Edge lab samples, before → after, on a 1440 × 900 viewport. The browser used software WebGL support and fresh page contexts. PerformanceObserver, Navigation and Resource Timing and the Chromium DevTools Protocol were used instead of a Lighthouse score. Samples were collected around 2.4 seconds after load. Final metadata and minor contrast edits were verified in the subsequent build. Timing differences include machine load, network variability and font caching.

| Page | LCP ms | CLS | Load ms | JS ms | Blocking ms | Requests | Transfer MB | JS heap MB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Studio home | 476 → 332 | 0.0075 → 0.0075 | 1272 → 556 | 984 → 553 | 660 → 291 | 21 → 21 | 0.63 → 0.64 | 7 → 8 |
| Studio work | 296 → 236 | 0.0279 → 0.0279 | 354 → 282 | 223 → 287 | 0 → 0 | 23 → 23 | 0.46 → 0.46 | 7 → 7 |
| Studio Type Culture | 248 → 220 | 0.1513 → 0.0169 | 401 → 230 | 15 → 12 | 0 → 0 | 18 → 18 | 0.64 → 0.64 | 2 → 2 |
| Studio contact | 332 → 292 | 0.0042 → 0.0042 | 649 → 302 | 240 → 196 | 66 → 36 | 15 → 15 | 0.13 → 0.13 | 3 → 3 |
| Studio about | 288 → 232 | 0.0084 → 0.0085 | 423 → 264 | 175 → 171 | 72 → 23 | 14 → 14 | 0.13 → 0.13 | 2 → 3 |
| Studio creative-os | 392 → 252 | 0.0285 → 0.0285 | 412 → 300 | 87 → 111 | 0 → 2 | 15 → 15 | 0.17 → 0.18 | 2 → 2 |
| Tva home | 1148 → 812 | 0.0012 → 0.0012 | 660 → 571 | 340 → 237 | 137 → 63 | 25 → 25 | 22.52 → 12.45 | 3 → 4 |
| Tva work | 340 → 276 | 0.0104 → 0.0103 | 407 → 335 | 294 → 316 | 0 → 40 | 23 → 23 | 0.34 → 0.35 | 8 → 9 |
| Tva Type Culture | 344 → 208 | 0.0044 → 0.0044 | 398 → 223 | 19 → 12 | 0 → 0 | 20 → 20 | 0.72 → 0.72 | 2 → 2 |
| Tva contact | 296 → 232 | 0.0155 → 0.0155 | 571 → 255 | 92 → 74 | 0 → 0 | 17 → 17 | 0.21 → 0.21 | 3 → 3 |
| Tva about | 216 → 268 | 0.0091 → 0.0091 | 369 → 300 | 64 → 86 | 0 → 0 | 16 → 16 | 0.20 → 0.21 | 3 → 3 |
| Tva creative-os | 220 → 268 | 0.0277 → 0.0277 | 247 → 292 | 96 → 146 | 0 → 0 | 17 → 17 | 0.25 → 0.25 | 3 → 3 |

Blocking is the sum of long-task durations above 50 ms in the observation window. CLS here sums observed non-input shifts. Request totals include navigation. Transfer totals sum exposed Resource Timing bytes, so cross-origin responses and document bytes may be missing. Heap is a point sample, not a leak test. TVA Home reduced accounted transfers by about 10.1 MB. Studio Type Culture shifted less, but some secondary pages took longer in the follow-up run. Studio and TVA Work script times increased in these samples. The small differences do not establish a regression or a guaranteed speedup. The largest sampled filter/viewer event durations after repair were 32 ms on Studio and 24 ms on TVA. These are not field INP. No real-user percentile, full memory soak, GPU profiler, exhaustive unused CSS coverage or production Lighthouse score was available.

## Search, security and build

- Static page titles, descriptions, Open Graph fields, site identity and favicon handling were improved. Studio is the primary canonical. TVA equivalents point to the corresponding Studio URL. The sitemap contains 58 unique Studio URLs, including the 53 projects. Lab remains intentionally noindex. The importer keeps the sitemap in sync. The generic project template now inserts a project canonical, CreativeWork JSON-LD and project-specific sharing metadata after loading the shared data. Non-JavaScript bots still receive generic project sharing metadata. Search indexing and actual social preview refreshes were not verified.
- Previously known PDF URLs returned 404 on all ten live checks. Dreamcore, Chronex and removed poster paths reached Work. Echoes retains its feature-flagged source and redirects in the browser. No public download controls, editable art or original PDFs were detected in the static output. Displayed WebPs remain readable and can be copied or captured.
- Live HTML used HSTS, and a sampled production WebP reported one-hour revalidation. The new Vercel config adds nosniff, referrer and permissions controls, a framing/base/object policy and one-day caching for TVA WebPs. This policy does not restrict scripts to an allowlist. Pinned third-party libraries and hosted fonts remain external dependencies. OSV queries for three 0.128.0 and motion 13.1.1 returned no matching advisories during this audit. This was a direct dependency check only. Static scans found no matching private-key or credential patterns. No private environment values were requested or recorded.
- The redundant nested Studio config was accessible on production and contained only routing settings. Its exclusion, the new headers, 404 and new cache rules will take effect on an approved deployment. Existing live output remains unchanged.
- Vercel CLI 65.10.0 completed a local production-target build with static settings in a separate staging directory. It used the existing routes and mirrored deployment exclusions. The final package has **316 files, 71,700,115 bytes**. Every output file matches its source. The build excludes private tools, source formats, card PNGs, audit files and redundant configuration. Local browser checks used a static server emulating the rewrites. Cloud project settings, CDN propagation, older immutable deployments and server-side delivery were not changed or exhaustively verified.

## Remaining review items

1. The local fixes are pending approval. No commit, push or deployment was made.
2. Verify the existing Behance profile from a network where Behance is available. The Instagram path was taken from the site's displayed handle. No new identity was invented.
3. The low-opacity decorative numerals are the remaining stable automated accessibility flags. Static project-specific previews for non-JavaScript bots would require separate generated documents or server-rendered responses. No such architectural change was made.
4. A real enquiry, physical-device and assistive-technology verification, field performance and the live deployment of the new security headers remain untested. The site retains its existing home refresh switch and random entry behaviour.

## Evidence

- [Home and Work comparisons, before on left](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/compare.jpg>)
- [Studio About before](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/before-audit-studioabout.png>)
- [Studio About after](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/after-audit-studioabout.png>)
- [Studio Work before](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/before-audit-studiowork.png>)
- [Studio Work after](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/after-audit-studiowork.png>)
- [TVA Work before](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/before-audit-tvawork.png>)
- [TVA Work after](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/after-audit-tvawork.png>)
- [TVA desktop footer](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/footer-tva1280.png>)
- [TVA mobile footer](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/footer-tva390.png>)
- [TVA card back](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/cardback.png>)
- [Performance baseline](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/before-metrics.json>)
- [Performance follow-up](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/final-metrics.json>)
- [Reduced-motion axe results](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/stable.log>)
- [Local route matrix](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/verified.jsonl>)
- [Production route matrix including root retry exception](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/live.jsonl>)
- [Root retry and navigation](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/nav.log>)
- [Menu retest](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/menu.log>)
- [Interactive rendering tests](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/rotation.log>)
- [Touch results](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/touch.log>)
- [Production asset hashes compared](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/assets.json>)
- [Former source and redirect URLs](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/probes.json>)
- [Pre-edit source backup](<C:/Users/kusha/Documents/Codex/2026-12-15/inspect-my-existing-personal-portfolio-website/work/finalprod/backup>)

## Modified or added files

- `.vercelignore`
- `404.html`
- `index.html`
- `motion.js`
- `portfolio-features.css`
- `portfolio-features.js`
- `projects/catalogue.css`
- `projects/catalogue.js`
- `router.js`
- `sitemap.xml`
- `studio/about.html`
- `studio/contact.html`
- `studio/creative-os.html`
- `studio/index.html`
- `studio/lab.html`
- `studio/project-nexora.html`
- `studio/project.html`
- `studio/shared.js`
- `studio/work.html`
- `tools/import-pdfs.py`
- `tva/about.html`
- `tva/assets/tva-card-back-reference.webp`
- `tva/assets/tva-card-front-reference.webp`
- `tva/contact.html`
- `tva/creative-os.html`
- `tva/index.html`
- `tva/project-nexora.html`
- `tva/project.html`
- `tva/shared.css`
- `tva/shared.js`
- `tva/work.html`
- `vercel.json`
- `FINAL_AUDIT_REPORT.md`
