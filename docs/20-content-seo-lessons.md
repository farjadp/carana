# Content and SEO lessons

One entry per distinct mistake, kept by the monthly content/SEO review. Before
adding one, check every open entry against the month's data; mark it
**verified** only when the data proves it. Update an entry, never duplicate it.

Status: `open` · `fixed in <PR>` (merged or waiting, not yet proven) · `verified <month>`.

## L1 · The same article, five times

**Found:** 2026-12-04 · **Status:** fixed in PR #14, not yet verified

- **Symptom.** Five Toronto heat-pump-installer articles between 2 and 13 Nov.
  Brass jewellery had the same treatment from 11 Oct to 3 Nov.
- **Cause.** The cron asks for one article, but the planner prompt required «at
  least two of the n» to be tied to DEMAND, so every run went to the same short
  list. «Already written (do not repeat)» was an instruction with no check.
- **Fix.** `lib/blog/topic-guard.ts` compares subject words and city with every
  title of the last 120 days. The planner offers spares and the quota is gone.
  A run with nothing new writes nothing and records it in `blog_runs.errors`.
- **Lesson.** If code can check a rule, do not only ask for it in a prompt.
- **Verify with.** The month's data-driven titles through `repeatedTitle()`: zero
  hits. Also count «already written» errors; many means the planner is starved.

## L2 · Our own suggestions, published as public demand

**Found:** 2026-12-04 · **Status:** fixed in PR #14, not yet verified

- **Symptom.** Articles on mint (27 Nov) and decorative items (30 Nov) were
  planned from «three searches» each. Nobody typed either term: all were
  `source = smart`, links our AI suggestions put on the search page. The
  heat-pump «three searches in 30 days» were one query sent three times in 27
  seconds on 31 Oct.
- **Cause.** `buildInventory()` read zero-result rows from every source and
  counted rows. In November that was 144 `smart` rows against 9 typed ones. The
  home page chips had this bug in September (`06-gotchas`, «A suggestion that
  becomes its own evidence»); the fix never reached the blog.
- **Fix.** `source = 'web'` only, counted by distinct day, crawler templates
  (`{search_term_string}`) dropped. The prompts forbid publishing search counts.
- **Lesson.** When a log gains a source column, find every reader of that log.
- **Verify with.** No new article body states a number of searches.

## L3 · A true number attached to the wrong thing

**Found:** 2026-12-04 · **Status:** fixed in PR #14 (prompt only), not yet verified

- **Symptom.** `real-guide-persian-heat-pump-installer-toronto-winter-2026` says
  Canada has 9,693 construction businesses, with 17 verified installers. Both
  are totals for the whole directory. The Yalda/Vancouver article says the 44
  listed shops sell pomegranates and «the same 179 restaurants» offer Yalda
  service; those are category counts.
- **Cause.** `inventedNumbers()` checks that a number exists, not what it
  counts. The FACTS line did not say the total spans all categories.
- **Fix.** The FACTS line now says so, and `SITE_TRUTH` is in every pass.
- **Lesson.** A digit check proves a figure was supplied, not that the sentence
  is true.
- **Verify with.** Read three articles; search bodies for the directory total and
  check the noun after it. If it recurs, add a code check.

## L4 · Articles describe features the site does not have

**Found:** 2026-12-04 · **Status:** fixed in PR #14 (prompt only), not yet verified

- **Symptom.** Readers are told to switch on a Persian-language filter, compare
  user ratings and submit a request. Search filters only by city, category and
  verified; `public_reviews` had 0 rows on 4 Dec. One FAQ says «verified» means
  documents were checked; it means a one-time code was confirmed.
- **Cause.** Nothing told the writer what the product does.
- **Fix.** `SITE_TRUTH` in `lib/blog/pipeline.ts`.
- **Lesson.** Update `SITE_TRUTH` in the same PR as any change to search
  filters, reviews or verification.
- **Verify with.** Search new bodies for «فیلتر زبان», «امتیاز کاربران», «نظرات».

## L5 · The old Persian name on every new article

**Found:** 2026-12-04 · **Status:** fixed in PR #14, not yet verified

- **Symptom.** 216 of 290 posts, including all 32 since 1 Nov, show «تیم گوپلازا».
- **Cause.** The default of `blog_posts.author_name` kept the old name.
  `check:brand` reads source, not the database.
- **Fix.** The web page renders `BLOG_BYLINE` from `brand.ts` for every post, and
  new rows store it. Old rows are unchanged, so the mobile app still shows the
  old name on them.
- **Lesson.** A rename has to cover column defaults.
- **Verify with.** New rows carry «تیم پلازا»; a live article shows it.

## L6 · No sources since the source writer was unscheduled

**Found:** 2026-12-04 · **Status:** open

- **Symptom.** 12 of 30 November articles cite a source, all from `blog-source`.
  Since 10 Nov: 0 of 9.
- **Cause.** `generate.ts` writes `sources: null`; only `source-writer.ts` cites.
- **Fix.** None yet. Needs a decision: run `blog-source` for one of the three
  weekly slots, or give the data-driven writer official pages to cite.

## L7 · A proposal reported as a fact

**Found:** 2026-12-04 · **Status:** open

- **Symptom.** `canada-2026-budget-housing-changes-iranian-families-realtors`
  says the budget raised the insured-mortgage cap. Its source calls it a
  proposal. The source also says it is not settled whether CRA income checks
  will be mandatory; the article tells readers their documents must match.
- **Cause.** The fact sheet keeps claim and attribution, not the claim's status
  (proposed, passed, in force).
- **Fix.** None yet: add a status to each fact in `source-writer.ts`. Do it before
  `blog-source` is scheduled again.

## L8 · Site paths printed as text

**Found:** 2026-12-04 · **Status:** open

- **Symptom.** 4 November articles print raw paths such as `/search` in the prose
  (34 times); 2 of them have no working internal link. A third article, Yalda in
  Vancouver, has no link at all.
- **Cause.** `enforceLinks()` only sees markdown links, and nothing requires a
  minimum after the last pass.
- **Fix.** None yet: turn known bare paths into links, and add `must_link` when a
  body ends with none.

## L9 · AI readers get no articles

**Found:** 2026-12-04 · **Status:** open

- **Symptom.** `llms-full.txt` lists 9,698 businesses and 0 of 290 articles. A
  request with `Accept: text/markdown` gets HTML.
- **Cause.** The route only reads `businesses`. The markdown work (`lib/agent`,
  `app/api/md`) sits uncommitted in the main checkout; it is not on `origin/main`.
- **Fix.** None yet. Commit or drop that work first, then add an articles section.
