// ============================================================================
// Source: scripts/check-topic-guard.mjs
// Version: 1.0.0 — 2026-12-04
// Why: Replays real published titles through lib/blog/topic-guard.ts. Run it
//      after touching the stop-word list or the threshold:
//      `node scripts/check-topic-guard.mjs` (Node 22.18+ strips the types).
// Env / Identity: Local tooling only, no network.
// ============================================================================
import assert from "node:assert/strict";
import { isSameTopic, repeatedTitle } from "../apps/web/lib/blog/topic-guard.ts";

// Published Oct–Dec 2026, data-driven writer, in order.
const TITLES = `راهنمای خرید زیورآلات برنجی ایرانی در تورنتو
پاسخ دقیق به تقاضای بازار زیورآلات برنجی در تورنتو پاییز ۲۰۲۶
پیدا کردن پروتز دندانی ایرانی در تورنتو برای تازه‌واردان
ظرفیت و فرصت بازار پروتز دندانی ایرانی در تورنتو پاییز ۲۰۲۶
پراکندگی ۱۳۱ کلینیک سلامت ایرانی ونکوور و دسترسی پاییز ۲۰۲۶
آمار دقیق تقاضا برای زیورآلات برنجی ایرانی در تورنتو پاییز ۲۰۲۶
تحلیل بازار زیورآلات برنجی ایرانی در تورنتو پاییز ۲۰۲۶
پاسخ به جستجوی آرایشگری ایرانی: بازار ۳۲۲ کسب‌وکار ونکوور پاییز ۲۰۲۶
پیدا کردن پروتز دندانی ایرانی در ونکوور برای تازه‌واردان
آمار جستجوی پیاز و سبزی خشک در سوپرمارکت‌های ایرانی تورنتو
پاسخ دقیق به بازار پروتز دندانی تورنتو پاییز ۲۰۲۶
پاسخ به تقاضای گوشواره برنجی ایرانی در فروشگاه‌های تورنتو
آمار دقیق ۸۶ دفتر حسابداری ایرانی ریچموند هیل ۲۰۲۶
پاسخ به جستجوی زیورآلات برنجی ایرانی در مونترال پاییز ۲۰۲۶
راهنمای واقعی خرید لوسیون ایرانی در تورنتو پاییز ۲۰۲۶
آمار واقعی کسب‌وکارهای خودرو ایرانی تورنتو در زمستان ۲۰۲۶
راهنمای یافتن نصاب هیت پمپ ایرانی در تورنتو زمستان ۲۰۲۶
زیورآلات برنجی ایرانی در فروشگاه‌های تورنتو؛ پاسخ به جستجوها
پیدا کردن لاستیک زمستانی مناسب در تورنتو برای تازه‌واردان
آمار واقعی جستجوی نصاب هیت پمپ ایرانی در تورنتو پاییز ۲۰۲۶
پیدا کردن فروشگاه برنج ایرانی در تورنتو پاییز ۲۰۲۶
آداب خرید و مصرف لیمو ترش ایرانی در سوپرمارکت‌های تورنتو
یافتن فروشگاه خواربار ایرانی ونکوور برای تازه‌واردان
راهنمای بازار نصاب‌های هیت پمپ ایرانی در تورنتو پاییز ۲۰۲۶
آمار و راهنمای واقعی نصاب هیت پمپ ایرانی در تورنتو زمستان ۲۰۲۶
راهنمای واقعی پیدا کردن نصاب هیت پمپ ایرانی در تورنتو، زمستان ۲۰۲۶
برگزاری شب یلدا در ونکوور به سبک ایرانی
راهنمای واقعی پیدا کردن فروشگاه برنج ایرانی در ونکوور ۲۰۲۶
پراکندگی ۱۰۱ کسب‌وکار ساختمان و تأسیسات ایرانی در ونکوور
راهنمای واقعی خرید زردچوبه و فلفل ایرانی در فروشگاه‌های تورنتو
پیدا کردن ادویه‌جات ایرانی در تورنتو زمستان ۲۰۲۶
پیدا کردن فروشگاه ایرانی با نعناع تازه یا خشک در تورنتو
راهنمای واقعی پیدا کردن وسایل تزیینی ایرانی در تورنتو
آمار فروشگاه‌های ایرانی خواربار تورنتو برای خرید شب یلدا`.split("\n");

const blocked = [];
const kept = [];
for (const t of TITLES) {
  const hit = repeatedTitle(t, kept);
  if (hit) blocked.push([t, hit]);
  else kept.push(t);
}
if (process.argv.includes("-v")) for (const [t, hit] of blocked) console.log(`BLOCK ${t}\n   ↳ ${hit}`);

const count = (list, word) => list.filter((t) => t.includes(word)).length;
assert.equal(count(kept, "هیت پمپ"), 1, "one heat-pump article, not five");
assert.equal(count(kept, "زیورآلات برنجی"), 2, "brass jewellery: one for Toronto, one for Montreal");
assert.equal(count(kept, "پروتز دندانی"), 2, "dental prosthetics: one for Toronto, one for Vancouver");
assert.equal(count(kept, "فروشگاه برنج"), 2, "rice: one for Toronto, one for Vancouver");
for (const word of ["لاستیک", "لیمو", "حسابداری", "لوسیون", "نعناع", "زردچوبه", "تزیینی", "شب یلدا در ونکوور"]) {
  assert.equal(count(kept, word), 1, `«${word}» is a distinct topic and must survive`);
}
assert.equal(isSameTopic("برگزاری شب یلدا در ونکوور", "شب یلدا در تورنتو"), false);
console.log(`topic-guard: ${TITLES.length} titles, ${kept.length} kept, ${blocked.length} blocked — ok`);
