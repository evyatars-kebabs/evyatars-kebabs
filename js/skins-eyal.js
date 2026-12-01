/* ============================================================
   מהדורה מיוחדת: אייל שני ואייל גולן (נפתחים עם קוד, ראו REDEEM_CODES ב-ui.js).
   מבוססים על תמונות עיתונות שלהם: שני - שיער אפור פרוע, משקפיים עגולים עבים, זקן קצר אפור, פולו פסים;
   גולן - ראש מגולח, זקן קצר מלוח, חיוך רחב, חליפה כחולה כהה וחולצה לבנה פתוחה עם שרשרת זהב.
   ============================================================ */
function skGoldChain(c) {                                  // שרשרת זהב דקה על הצוואר
    for (const [col, lw] of [['rgba(60,40,0,.7)', 3.4], ['#e6b94a', 2]]) {
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-26, 70); c.quadraticCurveTo(0, 112, 26, 70); c.stroke();
    }
}
/* השיער של שני: גל אפור גבוה ופרוע שמוברש אחורה ולמעלה, עם קווצות בהירות וכהות ובלוריות שבורחות לצדדים */
function skShaniHair(c, sk, st) {
    const cx = 0, cy = -42, rnd = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // מסה: ענן גלי ורך - בליטות עגולות לאורך הקו החיצוני (בלי קוצים)
    const outer = [], N = 18;
    for (let i = 0; i <= N; i++) {
        const a = Math.PI * (1.06 - 1.12 * i / N);
        const r = 106 + 36 * Math.sin(Math.PI * i / N) + (rnd(i) - 0.5) * 11;
        outer.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r * 1.02, a, r]);
    }
    c.beginPath(); c.moveTo(-93, -44);
    outer.forEach((q, i) => {
        const p = i ? outer[i - 1] : [-93, -44, q[2], q[3]], ma = (p[2] + q[2]) / 2, mr = (p[3] + q[3]) / 2 + 13;
        c.quadraticCurveTo(cx + Math.cos(ma) * mr, cy - Math.sin(ma) * mr * 1.02, q[0], q[1]);
    });
    c.quadraticCurveTo(100, -44, 91, -44);
    // קו השיער מעל המצח: לא אחיד, קצת "פיק"
    c.bezierCurveTo(78, -86, 52, -104, 28, -98); c.bezierCurveTo(16, -96, 6, -90, 0, -96);
    c.bezierCurveTo(-14, -104, -48, -100, -70, -90); c.bezierCurveTo(-84, -80, -90, -62, -92, -44);
    c.closePath();
    const g = c.createLinearGradient(0, -190, 0, -50); g.addColorStop(0, '#c4c6cb'); g.addColorStop(0.55, '#a1a3a8'); g.addColorStop(1, '#7d7f85');
    c.fillStyle = g; c.fill(); c.strokeStyle = SK_OUT; c.lineWidth = 3; c.stroke();
    // קווצות: גלים רכים שמוברשים מהמצח אחורה ולמעלה
    c.save(); c.clip();
    for (let i = 0; i < 26; i++) {
        const sx = -76 + rnd(i + 40) * 152, sy = -94 + rnd(i + 70) * 14, len = 46 + rnd(i + 5) * 50, dir = sx / 90 * 0.5;
        c.strokeStyle = i % 3 === 0 ? 'rgba(80,82,88,.38)' : 'rgba(232,234,238,.5)'; c.lineWidth = 3 + rnd(i + 9) * 3;
        c.beginPath(); c.moveTo(sx, sy);
        c.bezierCurveTo(sx + dir * 20 - 14, sy - len * 0.35, sx + dir * len + 14, sy - len * 0.7, sx + dir * len * 1.3, sy - len); c.stroke();
    }
    c.restore();
    // פאות אפורות קצרות מעל האוזניים
    for (const sd of [-1, 1]) { c.fillStyle = '#9fa1a6'; c.beginPath(); c.moveTo(sd * 84, -60); c.quadraticCurveTo(sd * 96, -36, sd * 86, -8); c.lineTo(sd * 78, -10); c.quadraticCurveTo(sd * 84, -36, sd * 76, -60); c.closePath(); c.fill(); c.strokeStyle = SK_OUT; c.lineWidth = 2; c.stroke(); }
    c.restore();
}
SV_SKINS.push(
    { id: 'eyal_shani', name: 'אייל שני', rarity: 6, tone: '#e0b898', hair: { style: 'bald' }, brow: '#85868b', extra: skShaniHair,
      beard: { style: 'stubble', color: '#8e8f94' }, glasses: { type: 'bold', color: '#15110d' }, lips: '#b86f5f',
      outfit: { base: '#7f9db0', pattern: 'stripes', trim: '#7a1226', collar: 'crew' } },
    { id: 'eyal_golan', name: 'אייל גולן', rarity: 6, tone: '#c8935f', hair: { style: 'bald' }, brow: '#4a3220', lips: '#a8604a',
      beard: { style: 'stubble', color: '#6a6762' }, outfit: { base: '#14213d', pattern: 'vest', under: '#f4f4f7', collar: 'v' }, extra: skGoldChain }
);
