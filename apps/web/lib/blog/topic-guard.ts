// ============================================================================
// Source: lib/blog/topic-guard.ts
// Version: 1.0.0 — 2026-12-04
// Why: Stops the data-driven writer publishing the same article again.
//
//      The planner prompt always said «Already written (do not repeat, do not
//      paraphrase)» and was shown the last 60 titles. Between 2 and 13 Nov 2026
//      it still published five Toronto heat-pump-installer articles, and
//      between 11 Oct and 3 Nov six about brass jewellery, each with a new
//      adjective in the title. Asking is not a check; this is the check.
//
//      Pure functions, no imports, so `node scripts/check-topic-guard.mjs`
//      can replay real titles through them without the Next runtime.
// Env / Identity: None.
// ============================================================================

/** City spellings we publish under. A topic may be written once per city. */
const CITIES: [RegExp, string][] = [
  [/تورنتو|toronto/i, "toronto"],
  [/ونکوور|vancouver/i, "vancouver"],
  [/مونترال|montreal/i, "montreal"],
  [/ریچموند ?هیل|richmond hill/i, "richmond-hill"],
  [/کلگری|calgary/i, "calgary"],
  [/اتاوا|ottawa/i, "ottawa"],
  [/ادمونتون|edmonton/i, "edmonton"],
];

/** Words that appear in every title and therefore say nothing about the topic. */
const GENERIC = new Set(
  `و در به از با برای که را تا بر یا این آن هر چه چطور چگونه کجا چند بعد قبل پس شود شده است کنیم کنی کند می
  ایران ایرانی ایرانیان فارسی کانادا تورنتو ونکوور مونترال ریچموند هیل ریچموندهیل کلگری اتاوا ادمونتون شهر محله
  راهنما راهنمای عملی واقعی دقیق جامع کامل فوری بهترین مناسب خوب انتخاب پیدا یافتن کردن خرید پاسخ جستجو جست‌وجو جستجوی
  آمار تحلیل بررسی پراکندگی ظرفیت فرصت نقش بازار تقاضا تعداد تازه‌وارد تازه‌واردان تازه وارد مهاجر خانواده خانوادگی
  کسب‌وکار کسب وکار کار فروشگاه سوپرمارکت خدمات ثبت رایگان آداب مصرف سبک برگزاری
  بهار تابستان پاییز زمستان سال فصل ماه پلازا`
    .split(/\s+/)
    .map((w) => stem(w)),
);

function stem(word: string): string {
  return word
    .replace(/‌/g, "")
    .replace(/(هایی|های|ها|جات|یی)$/u, "");
}

/** The words that carry the subject: no city, no season, no number, no filler. */
export function topicTokens(text: string): Set<string> {
  const words = text
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإ]/g, "ا")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}‌\s]/gu, " ")
    .split(/\s+/)
    .map(stem)
    .filter((w) => w.length > 1 && !GENERIC.has(w));
  return new Set(words);
}

export function topicCities(text: string): Set<string> {
  return new Set(CITIES.filter(([re]) => re.test(text)).map(([, slug]) => slug));
}

/**
 * Same subject, same place. Two titles collide when most of the shorter one's
 * subject words are in the other and neither is about a city the other is not.
 * "Rice in Vancouver" after "rice in Toronto" is a different page with
 * different shops; "real guide to rice in Toronto" is not.
 */
export function isSameTopic(a: string, b: string): boolean {
  const ta = topicTokens(a);
  const tb = topicTokens(b);
  if (!ta.size || !tb.size) return false;
  const ca = topicCities(a);
  const cb = topicCities(b);
  if (ca.size && cb.size && ![...ca].some((c) => cb.has(c))) return false;
  const shared = [...ta].filter((w) => tb.has(w)).length;
  return shared / Math.min(ta.size, tb.size) >= 0.6;
}

/** The earlier title this one repeats, or null. */
export function repeatedTitle(candidate: string, earlier: string[]): string | null {
  return earlier.find((t) => isSameTopic(candidate, t)) ?? null;
}
