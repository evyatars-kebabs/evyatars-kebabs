/* ============================================================
   מהדורה מיוחדת: אייל שני ואייל גולן (נפתחים עם קוד, ראו REDEEM_CODES ב-ui.js).
   מבוססים על תמונות עיתונות שלהם: שני - שיער אפור פרוע, משקפיים עגולים עבים, זקן קצר אפור, מעיל שף;
   גולן - ראש מגולח, זקן קצר מלוח, חיוך רחב, חליפה כחולה כהה וחולצה לבנה פתוחה עם שרשרת זהב.
   ============================================================ */
function skGoldChain(c, sk) {                              // שרשרת זהב דקה על הצוואר (בגרסת היהלום - פלטינה)
    for (const [col, lw] of [[sk && sk.diamond ? 'rgba(20,80,120,.7)' : 'rgba(60,40,0,.7)', 3.4], [sk && sk.diamond ? '#f2fdff' : '#e6b94a', 2]]) {
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-26, 70); c.quadraticCurveTo(0, 112, 26, 70); c.stroke();
    }
}
/* אייל שני - הפרטים שמזהים אותו: שיער אפור-כסוף גבוה, גלי ופרוע (עננים של בלוריות עם קווצות שבורחות החוצה),
   גבות עבות כהות, זקן לבן-אפור קצר עם שפם, קמטי מצח */
function skShaniFace(c, sk, st) {
    const rnd = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
    c.save(); c.lineCap = 'round';
    // קמטי מצח עדינים
    c.strokeStyle = 'rgba(110,70,50,.32)'; c.lineWidth = 1.6;
    for (const [y, w] of [[-86, 38], [-78, 30]]) { c.beginPath(); c.moveTo(-w, y + 3); c.quadraticCurveTo(0, y - 4, w, y + 3); c.stroke(); }
    // זקן קצר: אלפי נקודות לבנות-אפורות על הלסת והסנטר, ושפם
    c.save(); c.beginPath(); c.ellipse(0, -34, 87, 93, 0, 0, 7); c.clip();
    for (let i = 0; i < 700; i++) {
        const x = (rnd(i) - 0.5) * 176, y = -30 + rnd(i + 500) * 118;
        const inMouth = Math.pow(x / 40, 2) + Math.pow((y + 2) / 15, 2) < 1, inNose = Math.pow(x / 16, 2) + Math.pow((y + 30) / 12, 2) < 1;
        const jaw = y > 6 || (Math.abs(x) > 52 && y > -16), must = y > -24 && y < -9 && Math.abs(x) < 46 && Math.abs(x) > 3;
        if (inMouth || inNose || !(jaw || must)) continue;
        c.fillStyle = sk.diamond ? (rnd(i + 90) > 0.4 ? 'rgba(255,255,255,.9)' : 'rgba(40,130,190,.5)') : (rnd(i + 90) > 0.4 ? 'rgba(236,236,240,.8)' : 'rgba(110,112,118,.55)');
        c.beginPath(); c.arc(x, y, 0.6 + rnd(i + 7) * 0.8, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(200,200,206,.22)';                                                           // גוון אפור עדין מתחת לנקודות
    c.beginPath(); c.ellipse(0, 46, 70, 40, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(228,228,233,.5)';                                                            // שפם
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 3, -22); c.quadraticCurveTo(sd * 26, -26, sd * 42, -14); c.quadraticCurveTo(sd * 24, -16, sd * 3, -13); c.closePath(); c.fill(); }
    c.restore();
    // גבות עבות כהות מעל המשקפיים
    c.strokeStyle = sk.diamond ? '#3a86b0' : '#46474c'; c.lineWidth = 6.5;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 18, -74); c.quadraticCurveTo(sd * 38, -83, sd * 58, -73); c.stroke(); }
    c.restore();
}
function skShaniHair(c, sk, st) {
    const rnd = n => { const x = Math.sin(n * 53.1 + 7.7) * 43758.5453; return x - Math.floor(x); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // אזור "מעל קו השיער" - קו לא אחיד על המצח
    const above = new Path2D();
    above.moveTo(-400, -400); above.lineTo(400, -400); above.lineTo(400, 60); above.lineTo(94, 60); above.lineTo(94, -44);
    above.bezierCurveTo(84, -84, 56, -100, 30, -96); above.bezierCurveTo(18, -94, 8, -86, -2, -92);
    above.bezierCurveTo(-18, -102, -52, -98, -72, -90); above.bezierCurveTo(-86, -78, -92, -60, -94, -44); above.lineTo(-94, 60); above.lineTo(-400, 60); above.closePath();
    // הבלוריות: ענן של כתמים בקשת מעל הראש, בשתי שורות, לא סימטרי
    const blobs = [];
    for (let i = 0; i < 17; i++) {                                                // שורה חיצונית
        const a = Math.PI * (1.0 - 1.0 * i / 16), r = 92 + rnd(i) * 26 + 14 * Math.sin(Math.PI * i / 16);
        blobs.push([Math.cos(a) * r, -66 - Math.sin(a) * r * 0.9, 20 + rnd(i + 30) * 15]);
    }
    for (let i = 0; i < 12; i++) { const a = Math.PI * (1.0 - 1.0 * i / 11); const r = 66 + rnd(i + 60) * 18; blobs.push([Math.cos(a) * r, -68 - Math.sin(a) * r * 0.95, 26 + rnd(i + 80) * 10]); }
    [[-30, -158, 26], [22, -166, 28], [64, -150, 24], [-70, -142, 24]].forEach(b => blobs.push(b));      // בלוריות גבוהות שנערמות למעלה
    const mass = new Path2D(); blobs.forEach(([x, y, r]) => { mass.moveTo(x + r, y); mass.arc(x, y, r, 0, 7); });
    c.save(); c.clip(above);
    c.strokeStyle = SK_OUT; c.lineWidth = 7; c.stroke(mass);                                     // קו מתאר חיצוני בלבד (הפנים נצבע אחר כך)
    const D = sk.diamond, g = c.createLinearGradient(0, -190, 0, -60);
    if (D) { g.addColorStop(0, '#f6feff'); g.addColorStop(0.5, '#b4ecff'); g.addColorStop(1, '#5fbbe6'); } else { g.addColorStop(0, '#e2e3e7'); g.addColorStop(0.5, '#b4b6bb'); g.addColorStop(1, '#7c7e84'); }
    c.fillStyle = g; c.fill(mass);
    c.clip(mass);
    // קווצות גליות: כהות (עומק) ובהירות (ברק), מתעקלות מהשורש למעלה ולצדדים
    for (let i = 0; i < 46; i++) {
        const sx = -86 + rnd(i + 120) * 172, sy = -96 + rnd(i + 160) * 30, L = 36 + rnd(i + 5) * 60, d = (sx / 90) * 0.7 + (rnd(i + 11) - 0.5) * 0.6;
        c.strokeStyle = D ? (i % 3 === 0 ? 'rgba(30,110,170,.4)' : (i % 3 === 1 ? 'rgba(255,255,255,.75)' : 'rgba(120,210,245,.55)')) : (i % 3 === 0 ? 'rgba(70,72,78,.42)' : (i % 3 === 1 ? 'rgba(245,246,250,.55)' : 'rgba(150,152,158,.5)')); c.lineWidth = 2.2 + rnd(i + 9) * 3;
        c.beginPath(); c.moveTo(sx, sy);
        c.bezierCurveTo(sx + d * 16 - 16, sy - L * 0.3, sx + d * L + 16, sy - L * 0.7, sx + d * L * 1.4, sy - L); c.stroke();
    }
    c.restore();
    // קו שיער רך על המצח
    c.strokeStyle = 'rgba(70,72,78,.6)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(94, -44); c.bezierCurveTo(84, -84, 56, -100, 30, -96); c.bezierCurveTo(18, -94, 8, -86, -2, -92); c.bezierCurveTo(-18, -102, -52, -98, -72, -90); c.bezierCurveTo(-86, -78, -92, -60, -94, -44); c.stroke();
    // בלוריות שבורחות החוצה
    c.strokeStyle = '#c9cace'; 
    [[-60, -150, -86, -176], [-18, -170, -26, -200], [30, -172, 52, -198], [74, -148, 104, -166], [-96, -112, -126, -122], [98, -100, 126, -104], [8, -178, 6, -206]].forEach(([x, y, ex, ey], i) => {
        c.lineWidth = 5; c.strokeStyle = SK_OUT; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 + 10, (y + ey) / 2 - 8, ex, ey); c.stroke();
        c.lineWidth = 3; c.strokeStyle = D ? (i % 2 ? '#e6fbff' : '#a8e6ff') : (i % 2 ? '#d6d7db' : '#b9bbc0'); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 + 10, (y + ey) / 2 - 8, ex, ey); c.stroke();
    });
    // פאות
    for (const sd of [-1, 1]) { c.fillStyle = D ? '#9fdcf8' : '#a7a9ae'; c.beginPath(); c.moveTo(sd * 85, -62); c.quadraticCurveTo(sd * 98, -36, sd * 88, -6); c.lineTo(sd * 79, -8); c.quadraticCurveTo(sd * 85, -36, sd * 77, -62); c.closePath(); c.fill(); c.strokeStyle = SK_OUT; c.lineWidth = 2; c.stroke(); }
    c.restore();
}
/* גימור "יהלום": פאות גבישיות שקופות על הראש, ניצנוצים מהבהבים וברק */
function skDiamondFacets(c, sk, st) {
    const rnd = n => { const x = Math.sin(n * 41.3 + 5.1) * 43758.5453; return x - Math.floor(x); };
    c.save(); c.beginPath(); c.ellipse(0, -34, 88, 94, 0, 0, 7); c.clip();
    for (let i = 0; i < 9; i++) {                                         // משולשי פאות בהירים וכהים
        const x = -80 + rnd(i) * 160, y = -120 + rnd(i + 20) * 170, w = 40 + rnd(i + 40) * 50;
        c.fillStyle = i % 2 ? 'rgba(255,255,255,.17)' : 'rgba(40,150,220,.13)';
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + rnd(i + 60) * 40 - 10); c.lineTo(x + rnd(i + 80) * 40, y + w); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 1.2; c.stroke();
    }
    c.restore();
    for (let i = 0; i < 6; i++) {                                         // ניצנוצים מהבהבים
        const tw = 0.5 + 0.5 * Math.sin(st.t * 3 + i * 1.9), x = -90 + rnd(i + 120) * 180, y = -150 + rnd(i + 140) * 190;
        c.save(); c.globalAlpha = tw; c.translate(x, y); c.scale(0.6 + tw * 0.6, 0.6 + tw * 0.6);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(0, 0, 9, 0); c.quadraticCurveTo(0, 0, 0, 9); c.quadraticCurveTo(0, 0, -9, 0); c.quadraticCurveTo(0, 0, 0, -9); c.fill(); c.restore();
    }
}
function skShaniExtra(c, sk, st) { skShaniFace(c, sk, st); skShaniHair(c, sk, st); if (sk.diamond) skDiamondFacets(c, sk, st); }
function skGolanExtra(c, sk, st) { skGoldChain(c, sk); if (sk.diamond) skDiamondFacets(c, sk, st); }
SV_SKINS.push(
    { id: 'eyal_shani', name: 'אייל שני', rarity: 6, tone: '#dcb596', hair: { style: 'bald' }, brow: '#4a4b50', extra: skShaniExtra,
      glasses: { type: 'bold', color: '#2a1a10' }, lips: '#b86f5f',
      outfit: { base: '#f4f4f7', apron: true, collar: 'bandana', bandana: '#1f3a6a' } },
    { id: 'eyal_golan', name: 'אייל גולן', rarity: 6, tone: '#c8935f', hair: { style: 'bald' }, brow: '#4a3220', lips: '#a8604a',
      beard: { style: 'stubble', color: '#6a6762' }, outfit: { base: '#14213d', pattern: 'vest', under: '#f4f4f7', collar: 'v' }, extra: skGolanExtra }
);

/* גרסאות יהלום - נפתחות עם אותו קוד של הסקין הרגיל */
(() => {
    const dia = { diamond: true, aura: { color: '#8fe3ff', alpha: 0.5, rings: true }, fx: { type: 'sparkles', count: 22, speed: 0.45 } };
    const shani = SV_SKINS.find(x => x.id === 'eyal_shani'), golan = SV_SKINS.find(x => x.id === 'eyal_golan');
    SV_SKINS.push(Object.assign({}, shani, dia, { id: 'eyal_shani_diamond', name: 'אייל שני - יהלום', variantOf: 'eyal_shani', tone: '#c4efff', brow: '#3a86b0',
        glasses: { type: 'bold', color: '#12405c' }, lips: '#5aa6cc', outfit: { base: '#eafaff', apron: true, collar: 'bandana', bandana: '#3fb8f0' } }));
    SV_SKINS.push(Object.assign({}, golan, dia, { id: 'eyal_golan_diamond', name: 'אייל גולן - יהלום', variantOf: 'eyal_golan', tone: '#bfeeff', brow: '#2f7fa8', lips: '#5aa6cc',
        beard: { style: 'stubble', color: '#5fb0d8' }, outfit: { base: '#3fb0ee', pattern: 'vest', under: '#f6feff', collar: 'v' } }));
    SKIN_GROUPS.eyal_shani = [{ id: 'eyal_shani', label: 'רגיל' }, { id: 'eyal_shani_diamond', label: '💎 יהלום' }];
    SKIN_GROUPS.eyal_golan = [{ id: 'eyal_golan', label: 'רגיל' }, { id: 'eyal_golan_diamond', label: '💎 יהלום' }];
})();

/* ============================================================
   טום פרל הזהב - פסל זהב נוצץ: כל הדמות מזהב מבריק (עור, שיער, שפתיים), חזה חשוף, חיוך רחב והשתקפויות מתכת.
   נפתח עם הקוד GOLDENTOM1 (REDEEM_CODES ב-ui.js)
   ============================================================ */
function skGoldShine(c, sk, st) {
    const rnd = n => { const x = Math.sin(n * 61.7 + 3.3) * 43758.5453; return x - Math.floor(x); };
    c.save(); c.beginPath(); c.ellipse(0, -34, 88, 94, 0, 0, 7); c.clip();
    const rim = c.createRadialGradient(-12, -48, 30, 0, -34, 104);                                  // עומק: קצוות כהים יותר
    rim.addColorStop(0, 'rgba(255,230,120,0)'); rim.addColorStop(1, 'rgba(120,70,0,.5)');
    c.fillStyle = rim; c.fillRect(-100, -140, 200, 200);
    const spots = [[-34, -92, 34, .6], [38, -70, 22, .4], [-52, -30, 20, .35], [46, -8, 26, .32], [8, 38, 22, .3], [-20, -60, 14, .5]];   // כתמי ברק
    spots.forEach(([x, y, r, a]) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,252,220,' + a + ')'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); });
    c.strokeStyle = 'rgba(255,250,215,.55)'; c.lineWidth = 5; c.lineCap = 'round';                   // פס ברק לאורך האף והמצח
    c.beginPath(); c.moveTo(-6, -94); c.quadraticCurveTo(-12, -62, -4, -36); c.stroke();
    c.strokeStyle = 'rgba(150,90,0,.35)'; c.lineWidth = 2.4;                                         // קמטי חיוך מתכתיים
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 22, -14); c.quadraticCurveTo(sd * 40, 0, sd * 46, 22); c.stroke(); }
    c.restore();
    for (let i = 0; i < 5; i++) {                                                                    // ניצנוצים
        const tw = 0.5 + 0.5 * Math.sin(st.t * 3 + i * 2.1), x = -90 + rnd(i + 20) * 180, y = -150 + rnd(i + 50) * 180;
        c.save(); c.globalAlpha = tw; c.translate(x, y); c.scale(0.6 + tw * 0.6, 0.6 + tw * 0.6);
        c.fillStyle = '#fffbe0'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(0, 0, 9, 0); c.quadraticCurveTo(0, 0, 0, 9); c.quadraticCurveTo(0, 0, -9, 0); c.quadraticCurveTo(0, 0, 0, -9); c.fill(); c.restore();
    }
}
SV_SKINS.push(
    { id: 'tom_pearl_gold', name: 'טום פרל הזהב', rarity: 6, tone: '#e9b524', hair: { style: 'short', color: '#c58a0e' }, brow: '#a3700a', lips: '#c98d12',
      eyes: { iris: '#5a3a06' }, outfit: { base: '#dcaa1c', collar: 'none' }, aura: { color: '#ffd23d', alpha: 0.5, rings: true },
      fx: { type: 'sparkles', count: 20, speed: 0.4 }, extra: skGoldShine }
);
