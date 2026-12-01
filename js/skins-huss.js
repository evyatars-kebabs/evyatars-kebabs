/* ============================================================
   אירוע HUSS - הסקינים של מסלול התגמולים ב"חתול ארוך" (js/game-longcat.js):
   "ילד HUSS" (הפרס הגדול, שלב 100) ו"כלב HUSS" (yuvaldog, קיים ב-skins-catalog.js, שלב 50).
   מהדורה מיוחדת - אי אפשר לקנות בחנות, מקבלים רק מהאירוע.
   ============================================================ */
/* כובע הצמר הכחול עם הכוכב הזהוב - מצויר מעל הראש */
function skHussBeanie(c, sk, st) {
    const blue = '#1f3fd0', dark = '#16309f', gold = '#e8b92e';
    c.save();
    // כיפה
    c.beginPath(); c.moveTo(-94, -58); c.bezierCurveTo(-100, -150, -52, -176, 0, -176); c.bezierCurveTo(52, -176, 100, -150, 94, -58); c.closePath();
    c.fillStyle = blue; c.fill(); c.strokeStyle = SK_OUT; c.lineWidth = 3; c.stroke();
    // קפל תחתון
    skR(c, -97, -96, 194, 46, 12, dark, SK_OUT, 3);
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2.5;
    for (let x = -80; x <= 80; x += 16) { c.beginPath(); c.moveTo(x, -90); c.lineTo(x, -56); c.stroke(); }
    skStar(c, 0, -73, 17, gold, 0); c.strokeStyle = SK_OUT; c.lineWidth = 1.5; c.stroke();
    c.restore();
}
/* פנים כמו בסרטון: עיניים קטנות וחיוך רחב */
function skHussFace(c, sk, st) {
    c.save();
    c.fillStyle = sk.tone; c.beginPath(); c.ellipse(0, -36, 72, 62, 0, 0, 7); c.fill();         // מכסים את הפנים הרגילות
    c.fillStyle = '#14110f';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 30, -42, 6, 9, 0, 0, 7); c.fill(); }
    c.strokeStyle = '#14110f'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(0, -34, 30, 0.3, Math.PI - 0.3); c.stroke();
    c.restore();
}
function skHussKid(c, sk, st) { skHussFace(c, sk, st); skHussBeanie(c, sk, st); }

SV_SKINS.push(
    { id: 'huss_kid', name: 'ילד HUSS', rarity: 6, tone: '#f1eee7', hair: { style: 'bald' }, brow: '#f1eee7', lips: '#f1eee7', noEars: false,
      outfit: { base: '#1f3fd0', collar: 'hood' }, extra: skHussKid }
);
