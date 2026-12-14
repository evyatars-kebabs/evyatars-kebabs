/* ============================================================
   שיפודון - סקין מיתי: דינוזאור מקורי של הקבביה.
   קשקשים בטורקיז עם כתמים כהים, שורת קוצים כתומים בצורת פלפלים לאורך הראש, שתי קרניים קטנות,
   בטן בצבע שמנת עם פסי קשקשים, ושן אחת שבולטת מהחיוך.
   שתי גרסאות (קונים פעם אחת ומקבלים את שתיהן): רגיל, וקיץ - משקפי שמש, כובע קש ושרשרת פרחים.
   ============================================================ */
const DINO_PAL = { skin: '#3dbb98', light: '#6fe0bf', dark: '#24876c', spot: 'rgba(22,100,78,0.38)', belly: '#f4e6c0',
    bellyLine: 'rgba(170,130,60,0.45)', spike: '#ff8a2a', spikeDk: '#d9531a', horn: '#f6e7c1', nostril: '#155a48' };

// קוץ בצורת פלפל: מעוגל בבסיס ומתחדד ומתעקם קצת בקצה
function dinoSpike(c, x, y, ang, len, P) {
    c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, P.spikeDk); g.addColorStop(0.55, P.spike); g.addColorStop(1, '#ffc24a');
    c.beginPath();
    c.moveTo(-len * 0.34, 4);
    c.bezierCurveTo(-len * 0.4, -len * 0.45, -len * 0.12, -len * 0.85, len * 0.12, -len);
    c.bezierCurveTo(len * 0.18, -len * 0.7, len * 0.38, -len * 0.4, len * 0.34, 4);
    c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = SK_OUT; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(255,240,200,0.55)'; c.lineWidth = 2.4;                   // ברק
    c.beginPath(); c.moveTo(-len * 0.16, -len * 0.12); c.quadraticCurveTo(-len * 0.16, -len * 0.55, len * 0.02, -len * 0.82); c.stroke();
    c.restore();
}

function skDinoBack(c, sk, st) {
    const P = DINO_PAL, t = st.t;
    skAuraBack(c, sk, t);
    // הגוף: "חולצה" בצבע העור, ועליה בטן שמנת עם פסי קשקשים וכתמים בצדדים
    skOutfit(c, sk, t);
    c.save(); skTorsoPath(c); c.clip();
    for (const [x, y, r] of [[-96, 150, 16], [-104, 230, 12], [-88, 300, 14], [96, 170, 14], [104, 250, 16], [90, 318, 11]]) skE(c, x, y, r, r * 0.8, P.spot);
    skE(c, 0, 236, 72, 134, P.belly, skA(P.dark, 0.6), 2.5);
    c.strokeStyle = P.bellyLine; c.lineWidth = 2.2;
    for (let y = 130; y <= 340; y += 26) { const w = 64 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 236) / 134, 2))); c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 10, w, y); c.stroke(); }
    c.restore();
    // קוצים כתומים לאורך הראש (מאחורי הראש, מציצים מלמעלה)
    const sway = Math.sin(t * 2.2) * 0.03;
    [[-0.92, 34], [-0.5, 46], [-0.12, 54], [0.12, 54], [0.5, 46], [0.92, 34]].forEach(([a, len], i) => {
        const ang = a + sway * (i % 2 ? 1 : -1);
        dinoSpike(c, Math.sin(ang) * 80, -40 - Math.cos(ang) * 92, ang, len, P);
    });
    // קרניים קטנות
    for (const s of [-1, 1]) {
        c.save(); c.translate(s * 40, -118); c.rotate(s * 0.35);
        c.beginPath(); c.moveTo(-11, 6); c.quadraticCurveTo(-8, -24, 0, -34); c.quadraticCurveTo(8, -24, 11, 6); c.closePath();
        c.fillStyle = P.horn; c.fill(); c.strokeStyle = SK_OUT; c.lineWidth = 2.6; c.stroke();
        c.strokeStyle = 'rgba(170,130,60,0.5)'; c.lineWidth = 1.6;
        for (const y of [-6, -14]) { c.beginPath(); c.moveTo(-7, y); c.lineTo(7, y); c.stroke(); }
        c.restore();
    }
    // ראש עגול עם לוע רחב
    const head = new Path2D();
    head.moveTo(-86, -52);
    head.bezierCurveTo(-92, -112, -48, -134, 0, -134);
    head.bezierCurveTo(48, -134, 92, -112, 86, -52);
    head.bezierCurveTo(104, -14, 104, 36, 70, 58);
    head.bezierCurveTo(40, 76, -40, 76, -70, 58);
    head.bezierCurveTo(-104, 36, -104, -14, -86, -52);
    head.closePath();
    const g = c.createRadialGradient(-30, -84, 12, 0, -30, 130);
    g.addColorStop(0, P.light); g.addColorStop(0.6, P.skin); g.addColorStop(1, P.dark);
    c.fillStyle = g; c.fill(head);
    c.save(); c.clip(head);
    for (const [x, y, r] of [[-44, -104, 13], [-14, -118, 8], [30, -110, 11], [62, -88, 8], [-70, -40, 9], [74, -30, 10], [-56, -78, 6]]) skE(c, x, y, r, r * 0.8, P.spot);
    skE(c, 0, 34, 76, 40, P.belly);                                                    // סנטר בצבע שמנת
    c.strokeStyle = P.bellyLine; c.lineWidth = 2;
    for (const y of [46, 60]) { c.beginPath(); c.moveTo(-56, y); c.quadraticCurveTo(0, y + 8, 56, y); c.stroke(); }
    c.restore();
    c.strokeStyle = SK_OUT; c.lineWidth = 3; c.stroke(head);
    // נחיריים
    for (const s of [-1, 1]) skE(c, s * 16, -28, 6, 4, P.nostril, null, 0, s * 0.3);
    skEyes(c, sk, st);
}

function skDinoFront(c, sk, st) {
    const t = st.t;
    // שן אחת שבולטת מהחיוך
    const x = st.hw * 0.28, y = -st.ry * 0.25;
    skR(c, x - 6, y, 12, st.ry * 0.95 + 4, 3, '#ffffff', SK_OUT, 2);
    if (!sk.summer) return;
    // קיץ: שרשרת פרחים, משקפי שמש וכובע קש
    const cols = ['#ff5a8a', '#ffd23d', '#ffffff', '#ff8a2a', '#b06bff'];
    for (let i = 0; i <= 10; i++) {
        const a = Math.PI * (0.1 + 0.8 * i / 10), fx = Math.cos(a) * 92, fy = 66 + Math.sin(a) * 34;
        c.fillStyle = cols[i % cols.length];
        for (let k = 0; k < 5; k++) { const pa = k * Math.PI * 2 / 5 + i; c.beginPath(); c.ellipse(fx + Math.cos(pa) * 7, fy + Math.sin(pa) * 7, 6, 4.5, pa, 0, Math.PI * 2); c.fill(); }
        skE(c, fx, fy, 3.6, 3.6, '#ffe27a', 'rgba(0,0,0,0.35)', 1);
    }
    skGlasses(c, sk);
    skHatOver(c, sk, t);
}

SV_SKINS.push(
    { id: 'shipudon', name: 'שיפודון', rarity: 5, tone: DINO_PAL.skin, brow: '#1f6e5a', lips: '#1f6e5a', eyes: { iris: '#3a2a12' },
      outfit: { base: DINO_PAL.skin, collar: 'none' }, drawBack: skDinoBack, drawFront: skDinoFront,
      aura: { color: '#7dffcf', alpha: 0.4, rings: true }, fx: { type: 'sparkles', count: 14, speed: 0.35 } }
);
(() => {
    const base = SV_SKINS.find(x => x.id === 'shipudon');
    SV_SKINS.push(Object.assign({}, base, { id: 'shipudon_summer', name: 'שיפודון בקיץ', variantOf: 'shipudon', summer: true,
        glasses: { type: 'shades' }, hat: { type: 'straw', c1: '#ff6a3d' },
        aura: { color: '#ffd23d', alpha: 0.45, rings: true }, fx: { type: 'sparkles', count: 18, speed: 0.4 } }));
    SKIN_GROUPS.shipudon = [{ id: 'shipudon', label: '🦖 רגיל' }, { id: 'shipudon_summer', label: '☀️ קיץ' }];
})();
