/* ============================================================
   מתי אירוע HUSS נגמר. אחרי הרגע הזה האירוע יורד מהאתר: הכרטיס במסך הבית, הפתיח, המשחק (חתול ארוך)
   ומוזיקת הרקע. מה שכבר נאסף נשאר (סקינים, מסגרת, תואר, קוינס ו-XP).
   הזמנים בשעון ישראל (בחורף UTC+2): הספירה מתחילה ב-11:00 ונגמרת ב-16:00 ב-10.12.2026 (= 09:00 ו-14:00 UTC).
   כדי להאריך / לקצר - משנים רק את השורות האלה. ============================================================ */
const HUSS_COUNT_START_MS = Date.UTC(2026, 11, 10, 9, 0, 0);
const HUSS_END_MS = Date.UTC(2026, 11, 10, 14, 0, 0);
const hussMsLeft = () => HUSS_END_MS - Date.now();
const hussActive = () => hussMsLeft() > 0;
const hussCounting = () => Date.now() >= HUSS_COUNT_START_MS && hussActive();      // הספירה לאחור מוצגת רק מ-11:00
function hussCountdownText() {
    const s = Math.max(0, Math.floor(hussMsLeft() / 1000)), p = n => String(n).padStart(2, '0');
    return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60);
}
