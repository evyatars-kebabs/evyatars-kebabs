/* ============================================================
   מתי אירוע HUSS נגמר. אחרי הרגע הזה האירוע יורד מהאתר: הכרטיס במסך הבית, הפתיח, המשחק (חתול ארוך)
   ומוזיקת הרקע. מה שכבר נאסף נשאר (סקינים, מסגרת, תואר, קוינס ו-XP).
   16:00 שעון ישראל-הודו (IST, UTC+5:30) ב-10.12.2026 = 10:30 UTC. כדי להאריך / לקצר - משנים רק את השורה הזאת.
   ============================================================ */
const HUSS_END_MS = Date.UTC(2026, 11, 10, 10, 30, 0);
const hussMsLeft = () => HUSS_END_MS - Date.now();
const hussActive = () => hussMsLeft() > 0;
function hussCountdownText() {
    const s = Math.max(0, Math.floor(hussMsLeft() / 1000)), p = n => String(n).padStart(2, '0');
    return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60);
}
