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
SV_SKINS.push(
    { id: 'eyal_shani', name: 'אייל שני', rarity: 6, tone: '#e0b898', hair: { style: 'curly', color: '#a2a4a8' }, brow: '#8f9094',
      beard: { style: 'stubble', color: '#8e8f94' }, glasses: { type: 'bold', color: '#15110d' }, lips: '#b86f5f',
      outfit: { base: '#7f9db0', pattern: 'stripes', trim: '#7a1226', collar: 'crew' } },
    { id: 'eyal_golan', name: 'אייל גולן', rarity: 6, tone: '#c8935f', hair: { style: 'buzz', color: '#b39c82' }, brow: '#4a3220', lips: '#a8604a',
      beard: { style: 'stubble', color: '#6a6762' }, outfit: { base: '#14213d', pattern: 'vest', under: '#f4f4f7', collar: 'v' }, extra: skGoldChain }
);
