/* ============================================================
   אירוע HUSS - המשחק: "חתול ארוך" (בסגנון Purrpath)
   הדמות מחליקה בכיוון שבחרתם עד שהיא נתקלת בקיר, בקצה הלוח או בגוף של עצמה (ואומרת HUSS!).
   הגוף נשאר על הלוח - צריך לכסות כל משבצת חופשית. 100 שלבים, ואחרי כל 10 שלבים - תגמול.
   הדמות היא הסקין שבחרתם: ראש הסקין (נפרד) + גוף מלבני בצבעי הסקין. הראשים נלקחים מ-hpModel של קבב ג'אמפ.
   תלות: js/longcat-levels.js (LC_LEVELS, LC_REWARD_EVERY), game-hop.js (hpModel), daily-shop.js (getEquippedSkinId)
   ============================================================ */
const LC_KEY = 'kebab_lc';
const LC_HIT_SRC = 'audio/huss-hit.mp3';
const LC_DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];           // למעלה, ימינה, למטה, שמאלה
const LC_STEP_MS = 36;                                         // מצב רגיל: כמה זמן לוקח לחצות משבצת אחת
const LC_SLIDE_KEY = 'kebab_lc_slide';
/* מצב החלקה (אפשרות, פעיל כברירת מחדל): הדמות מאיצה כמו על קרח ופוגעת בקיר במהירות; כבוי = תנועה במהירות קבועה */
const lcSlideOn = () => store.get(LC_SLIDE_KEY) !== '0';
function lcMoveProg(m) {                                       // כמה משבצות כבר נחצו (מספר שבור)
    const n = m.cells.length, ms = (lc.t - m.t0) * 1000;
    if (!lcSlideOn()) return Math.min(n, ms / LC_STEP_MS);
    const T = 65 + n * 20, x = Math.min(1, ms / T);
    return n * (x * x * (1.6 - 0.6 * x));                      // האצה קלה: מתחיל לאט ומסיים מהר
}
function lcToggleSlide() {
    store.set(LC_SLIDE_KEY, lcSlideOn() ? '0' : '1'); sfx.tap(); lcSlideBtn();
}
function lcSlideBtn() { const b = document.getElementById('lc-slide-btn'); if (b) { b.classList.toggle('on', lcSlideOn()); b.textContent = lcSlideOn() ? '🧊 החלקה' : '👣 צעדים'; } }
const LC_PX = 3;                                               // רזולוציית הראשים (נשמרת קבועה כדי שה-cache של hpModel לא יתפוצץ)
let lc = null, lcRaf = 0, lcSave = null;

/* ---------- התקדמות ---------- */
function lcLoad() {
    if (lcSave) return lcSave;
    let s = null;
    try { s = JSON.parse(store.get(LC_KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    s.unlocked = Math.max(1, Math.min(LC_LEVELS.length, s.unlocked | 0));
    s.solved = s.solved && typeof s.solved === 'object' ? s.solved : {};      // { שלב: מספר מהלכים הכי טוב }
    s.claimed = s.claimed && typeof s.claimed === 'object' ? s.claimed : {};  // { שלב: 1 = התגמול נאסף }
    return (lcSave = s);
}
/* התחברות / התנתקות מחליפה את ההתקדמות - שוכחים את מה שבזיכרון (core.js) */
function lcResetProgress() { lcSave = null; }
function lcPersist() { try { store.set(LC_KEY, JSON.stringify(lcSave)); } catch (e) { /* ignore */ } }
const lcIsRewardLevel = n => n % LC_REWARD_EVERY === 0;

/* מסלול תגמולים: דרגה לכל 10 שלבים. הדרגה נפתחת כשפותרים את שלב 10/20/..., ואוספים אותה מתי שרוצים (גם אחרי שהמשיכו הלאה).
   שלבים 1-100: קוינס ו-XP לסירוגין, "כלב HUSS" (yuvaldog) בשלב 50 ו"ילד HUSS" (js/skins-huss.js) בשלב 100.
   שלבים מתקדמים 101-200 (נחשפים אחרי שפותרים את שלב 100): אותם פרסים, חוץ מבשלב 150 - מסגרת HUSS לתמונת הפרופיל,
   ובשלב 200 - התואר "מאסטר HUSS" (HUSS_FRAME / HUSS_TITLE ב-progress.js) */
const LC_TIER_REWARDS = [
    { coins: 50 }, { xp: 60 }, { coins: 90 }, { xp: 100 }, { skin: 'yuvaldog' },
    { coins: 160 }, { xp: 180 }, { coins: 260 }, { xp: 300 }, { skin: 'huss_kid' },
    { coins: 50 }, { xp: 60 }, { coins: 90 }, { xp: 100 }, { frame: HUSS_FRAME },
    { coins: 160 }, { xp: 180 }, { coins: 260 }, { xp: 300 }, { title: HUSS_TITLE }
];
const lcAdvOpen = () => !!lcLoad().solved[LC_MAIN];                          // שלבים מתקדמים נחשפים רק אחרי ניצחון בשלב 100
const lcMaxLevel = () => lcAdvOpen() ? LC_LEVELS.length : LC_MAIN;
const lcTiers = () => Array.from({ length: Math.floor(lcMaxLevel() / LC_REWARD_EVERY) }, (_, i) => (i + 1) * LC_REWARD_EVERY);
const lcTierReward = n => LC_TIER_REWARDS[n / LC_REWARD_EVERY - 1];
const lcTierReady = n => !!lcLoad().solved[n] && !lcLoad().claimed[n];
const lcReadyCount = () => lcTiers().filter(lcTierReady).length;
/* הפרסים של הפרופיל נפתחים לפי איסוף הדרגה (progress.js קורא לפונקציה הזו) */
const lcHussUnlocked = kind => { const c = lcLoad().claimed; return kind === 'frame' ? !!c[150] : !!c[200]; };
function lcClaim(n) {
    const s = lcLoad(); if (!s.solved[n] || s.claimed[n]) return false;
    if (n > LC_MAIN && !lcAdvOpen()) return false;
    const r = lcTierReward(n); let msg;
    if (r.coins) { addCoins(r.coins); msg = '+' + r.coins + ' 🪙'; if (typeof renderCoinBadges === 'function') renderCoinBadges(); }
    else if (r.xp) { xpAdd(r.xp); msg = '+' + r.xp + ' XP ⭐'; }
    else if (r.frame) { s.claimed[n] = 1; lcPersist(); hussGrant('frame'); lcWear(n, true); msg = 'מסגרת HUSS לתמונת הפרופיל 🖼️'; }
    else if (r.title) { s.claimed[n] = 1; lcPersist(); hussGrant('title'); lcWear(n, true); msg = 'התואר "' + HUSS_TITLE + '" 🏅'; }
    else { const owned = getOwnedSkins(); owned.add(r.skin); saveOwnedSkins(owned); msg = skinById(r.skin).name; }
    s.claimed[n] = 1; lcPersist();
    sfx.buy(); if (typeof confettiBurst === 'function') confettiBurst(r.skin || r.frame || r.title ? 40 : 22);
    showToast('🎁 קיבלתם: ' + msg);
    lcHud(); lcOpenTrack(); lcOpenLevelsRefresh();
    return true;
}
/* ללבוש פרס שנאסף: סקין (משנה גם את הדמות במשחק), מסגרת או תואר */
function lcWear(n, quiet) {
    const r = lcTierReward(n);
    if (r.skin) { equipSkin(r.skin); if (lc) { lc.skin = r.skin; lc.M = lcModel(r.skin); } }
    else if (r.frame || r.title) {
        const st = xpState(); if (r.frame) st.frame = r.frame; else st.title = r.title; xpSave(st);
        if (typeof syncLeaderboardSkin === 'function') syncLeaderboardSkin(150);
        if (typeof renderXpProfile === 'function') { renderXpProfile(); renderXpCard(); }
    }
    if (!quiet) lcOpenTrack();
}
function lcSkinIcon(id, locked) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; cv.className = 'lc-tier-skin' + (locked ? ' locked' : '');
    try {
        const M = lcModel(id), c = cv.getContext('2d'), S = 80 / 31 / HP_MS;
        c.translate(48, 48); c.scale(S * HP_MS, S * HP_MS); c.translate(0, 47);
        c.drawImage(M.head, M.box.x0 * M.k, M.oy + M.box.y0 * M.k, M.head.width / (LC_PX * HP_MS), M.head.height / (LC_PX * HP_MS));
    } catch (e) { /* ignore */ }
    return cv;
}

/* ---------- פענוח שלב ---------- */
function lcParse(str) {
    let rows = str.split('/');
    // שורות ועמודות שכולן קירות לא משנות את המשחק (הקצה של הלוח חוסם בדיוק כמו קיר) - חותכים אותן כדי שהלוח יציג גדול וברור
    const solid = r => !/[.C]/.test(r);
    while (rows.length > 1 && solid(rows[0])) rows.shift();
    while (rows.length > 1 && solid(rows[rows.length - 1])) rows.pop();
    const colSolid = x => rows.every(r => r[x] === '#');
    let x0 = 0, x1 = rows[0].length - 1;
    while (x0 < x1 && colSolid(x0)) x0++;
    while (x1 > x0 && colSolid(x1)) x1--;
    rows = rows.map(r => r.slice(x0, x1 + 1));
    const H = rows.length, W = rows[0].length, wall = new Uint8Array(W * H);
    let start = 0, free = 0;
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') wall[y * W + x] = 1; else free++; if (c === 'C') start = y * W + x; }));
    return { W, H, wall, start, free };
}

/* ---------- צליל: ה-HUSS הבודד שנחתך מהסאונד המקורי של הסרטון ---------- */
let lcAC = null, lcHitBuf = null, lcHitLoading = false;
function lcAudio() {
    if (sfx.isMuted()) return null;
    if (!lcAC) { try { lcAC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (lcAC.state === 'suspended') lcAC.resume();
    if (!lcHitBuf && !lcHitLoading) {
        lcHitLoading = true;
        fetch(LC_HIT_SRC).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => lcAC.decodeAudioData(b, ok, no)))
            .then(buf => { lcHitBuf = buf; }).catch(() => { lcHitLoading = false; });
    }
    return lcAC;
}
function lcHit(strength) {                                    // strength 0..1: פגיעה אחרי החלקה ארוכה חזקה יותר
    const c = lcAudio(); if (!c || !lcHitBuf) { if (c) sfx.err(); return; }
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = lcHitBuf; src.playbackRate.value = 0.94 + Math.random() * 0.14;
    g.gain.value = 0.55 + 0.45 * strength;
    src.connect(g); g.connect(c.destination); src.start();
    lc.hits = (lc.hits || 0) + 1;
}

/* ---------- סקין: ראש נפרד וגוף מלבני ---------- */
const lcModels = {};
/* דגם הראש של סקין: הראש מ-hpModel (קבב ג'אמפ), אבל עם חיתוך רחב וגבוה יותר - שם נחתכו כנפיים, שריון וקרניים -
   ועם מקדם התאמה (fit) שמקטין ראשים עם כובע/זקן/קרניים ענקיים כדי שלא יכסו משבצות אחרות */
function lcModel(skinId) {
    if (lcModels[skinId]) return lcModels[skinId];
    const keep = hpPx; hpPx = LC_PX;
    let M0, M;
    try {
        M0 = hpModel(skinId); M = Object.assign({}, M0);
        if (!M0.cone && !M0.whole) {
            const sk = skinById(skinId), longBeard = sk.beard && ['long', 'full', 'braids'].includes(sk.beard.style);
            const box = { x0: -300, x1: 300, y0: -330, y1: M0.box.y1 }, r = M0.k * HP_MS * hpPx;
            const head = document.createElement('canvas');
            head.width = Math.ceil((box.x1 - box.x0) * r); head.height = Math.ceil((box.y1 - box.y0) * r);
            const hc = head.getContext('2d');
            hc.scale(r, r); hc.translate(-box.x0, -box.y0);
            hc.beginPath(); hc.rect(box.x0, box.y0, box.x1 - box.x0, 20 - box.y0); hc.rect(-108, 20, 216, 42);
            if (longBeard) { hc.moveTo(-62, 62); hc.lineTo(62, 62); hc.lineTo(4, box.y1 - 10); hc.lineTo(-4, box.y1 - 10); hc.closePath(); }
            hc.clip();
            try { hpRenderSkin(hc, Object.assign({}, sk, { aura: null }), true, longBeard); } catch (e) { console.error('lcModel', skinId, e); }   // בלי הילה: היא נחתכת בקצה הראש ויוצרת מלבן זוהר
            M.head = head; M.box = box;
        }
        // כמה "ראשים" רחב וגבוה הציור בפועל (לפי פיקסלים שאינם שקופים)
        const cv = M.head, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
        let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
        for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) if (d[(y * cv.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const dia = 176 * M.k * HP_MS * LC_PX, w = (x1 - x0) / dia, h = (y1 - y0) / dia;
        M.fit = (M.cone || M.whole) ? 1 : Math.max(0.6, Math.min(1, 1.6 / Math.max(h, 0.01), 1.5 / Math.max(w, 0.01)));
    } finally { hpPx = keep; }
    return (lcModels[skinId] = M);
}
/* מצייר דמות: pts = מרכזי המשבצות של הגוף מהזנב לראש (אפשר שבר משבצת בסוף), בקואורדינטות פיקסלים.
   o = { cell, t (זמן אנימציה), dir (0-3 כיוון אחרון), squash (0-1 מעיכה בפגיעה), M (הדגם) } */
function lcDrawChar(c, pts, o) {
    const M = o.M, cell = o.cell, bw = cell * 0.62;
    c.save(); c.lineJoin = 'miter'; c.lineCap = 'butt'; c.miterLimit = 3;
    const trace = (a, b) => { c.beginPath(); c.moveTo(pts[a][0], pts[a][1]); for (let i = a + 1; i <= b; i++) c.lineTo(pts[i][0], pts[i][1]); };
    const last = pts.length - 1;
    if (last >= 1) {
        // גוף מלבני: מסגרת כהה, צבע החולצה, פס בטן, ומכנסיים בקצה הזנב
        trace(0, last); c.strokeStyle = HP_OUT; c.lineWidth = bw + cell * 0.12; c.stroke();
        trace(0, last); c.strokeStyle = M.body; c.lineWidth = bw; c.stroke();
        trace(0, last); c.strokeStyle = M.belly; c.globalAlpha = 0.55; c.lineWidth = bw * 0.34; c.stroke(); c.globalAlpha = 1;
        // הזנב (מכנסיים) - עד כשתי משבצות מהקצה
        let len = 0, e = 0;
        for (let i = 1; i <= last && len < cell * 1.9; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); e = i; }
        trace(0, e); c.strokeStyle = M.pants; c.lineWidth = bw; c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = bw * 0.16; trace(0, e); c.stroke();
    }
    // קצה הזנב: זוג נעליים קטנות
    const tx = pts[0][0], ty = pts[0][1];
    c.fillStyle = '#1c1008'; c.strokeStyle = HP_OUT; c.lineWidth = 2;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(tx + s * bw * 0.24, ty + (last >= 1 ? 0 : bw * 0.42), bw * 0.21, bw * 0.15, 0, 0, 7); c.fill(); }
    // ראש: מצויר ממש מעל הגוף, מתאים לגודל משבצת. למעיכה בפגיעה - מתרחב/מתכווץ
    const hx = pts[last][0], hy = pts[last][1];
    const bob = Math.sin(o.t * 4) * cell * 0.025;
    const sq = o.squash || 0, d = LC_DIRS[o.dir | 0];
    c.translate(hx - d[0] * sq * cell * 0.1, hy - d[1] * sq * cell * 0.1 + bob);
    c.rotate((o.dir === 1 ? 0.12 : o.dir === 3 ? -0.12 : 0) * (1 - sq));
    const wide = d[1] === 0 ? 1 - sq * 0.16 : 1 + sq * 0.12, tall = d[1] === 0 ? 1 + sq * 0.12 : 1 - sq * 0.16;
    c.scale(wide, tall);
    let S, cy = 47;                                                      // מרכז הראש בציר ה-y של דגם הראש
    if (M.cone) { S = cell * 1.5 / (58 * HP_MS); cy = 37; }
    else if (M.whole) { S = cell * 1.6 / (70 * HP_MS); cy = 41; }
    else S = cell * 1.12 * (M.fit || 1) / (31 * HP_MS);
    c.scale(S * HP_MS, S * HP_MS); c.translate(0, cy);
    const hw = M.head.width / (LC_PX * HP_MS), hh = M.head.height / (LC_PX * HP_MS);
    c.drawImage(M.head, M.box.x0 * M.k, M.oy + M.box.y0 * M.k, hw, hh);
    c.restore();
}

/* ---------- הדרכה: מוצגת בפעם הראשונה (וכפתור ❓ מפעיל אותה שוב) ----------
   אנימציה קטנה של המשחק עצמו (שלב של 10 משבצות שנפתר ב-4 החלקות) ומתחתיה הסבר בארבעה שלבים */
const LC_TUT_KEY = 'kebab_lc_tut';
const LC_TUT = [
    { t: '🏀 החליקו!', b: 'החליקו עם האצבע (או חיצים / WASD). הדמות מחליקה עד שהיא פוגעת בקיר ואומרת HUSS!' },
    { t: '🧱 הגוף נשאר', b: 'הגוף נשאר על הלוח, והדמות נעצרת גם כשהיא פוגעת בגוף של עצמה.' },
    { t: '🎯 המטרה', b: 'לכסות את כל המשבצות האדומות. נתקעתם? ↩ מבטל מהלך, ⟲ מתחיל את השלב מחדש.' },
    { t: '🎁 תגמולים', b: 'כל 10 שלבים נפתחת דרגה במסלול התגמולים: קוינס, XP, ואפילו כלב HUSS וילד HUSS.' }
];
const LC_DEMO = { rows: ['....', '.##.', 'C...'], moves: [[1, 0], [0, -1], [-1, 0], [0, 1]] };
let lcTut = null;
function lcTutOpen(force) {
    if (!force && store.get(LC_TUT_KEY)) return;
    lcTut = { step: 0, t: 0, last: performance.now(), raf: 0 };
    if (lc) lc.locked = true;
    document.getElementById('lc-tut').classList.add('open');
    lcTutShow();
    const loop = now => { if (!lcTut) return; lcTut.t += Math.min(0.05, (now - lcTut.last) / 1000); lcTut.last = now; lcTutDraw(); lcTut.raf = requestAnimationFrame(loop); };
    lcTut.raf = requestAnimationFrame(loop);
}
function lcTutShow() {
    const st = LC_TUT[lcTut.step];
    document.getElementById('lc-tut-title').textContent = st.t;
    document.getElementById('lc-tut-text').textContent = st.b;
    document.getElementById('lc-tut-dots').innerHTML = LC_TUT.map((_, i) => '<i class="' + (i === lcTut.step ? 'on' : '') + '"></i>').join('');
    const last = lcTut.step === LC_TUT.length - 1;
    document.getElementById('lc-tut-next').textContent = last ? 'יאללה, משחקים!' : 'הבא';
    document.getElementById('lc-tut-skip').style.display = last ? 'none' : '';
}
function lcTutNext() { sfx.tap(); if (lcTut.step >= LC_TUT.length - 1) lcTutClose(); else { lcTut.step++; lcTutShow(); } }
function lcTutClose() {
    if (lcTut) cancelAnimationFrame(lcTut.raf);
    lcTut = null; store.set(LC_TUT_KEY, '1');
    document.getElementById('lc-tut').classList.remove('open');
    if (lc) lc.locked = false;
}
function lcTutDraw() {
    const cv = document.getElementById('lc-tut-cv'), c = cv.getContext('2d'), W = cv.width, H = cv.height, t = lcTut.t;
    lcDrawBg(c, W, H, t);
    const rows = LC_DEMO.rows, gw = rows[0].length, gh = rows.length, cell = 62, ox = Math.round((W - gw * cell) / 2), oy = Math.round((H - gh * cell) / 2) + 6;
    // תסריט: כל החלקה לוקחת 0.7 שניות + 0.6 שניות עצירה; אחרי הכול - הפסקה קצרה ומתחילים מחדש
    const SEG = 1.3, total = LC_DEMO.moves.length * SEG + 1.6, tt = t % total;
    const seg = Math.min(LC_DEMO.moves.length, Math.floor(tt / SEG)), p = Math.min(1, (tt - seg * SEG) / 0.7);
    const wall = (x, y) => rows[y][x] === '#';
    let pos = [0, 2]; const trail = [[0, 2]];
    for (let i = 0; i < Math.min(seg + 1, LC_DEMO.moves.length); i++) {
        const [dx, dy] = LC_DEMO.moves[i]; let [x, y] = pos; const cells = [];
        for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= gw || ny >= gh || wall(nx, ny) || trail.some(q => q[0] === nx && q[1] === ny)) break; x = nx; y = ny; cells.push([x, y]); }
        if (i < seg) { cells.forEach(q => trail.push(q)); pos = [x, y]; }
        else if (seg < LC_DEMO.moves.length) { const k = p * p * (1.6 - 0.6 * p) * cells.length, w = Math.floor(k); for (let j = 0; j < w; j++) trail.push(cells[j]); if (w < cells.length) { const a = trail[trail.length - 1], b = cells[w], f = k - w; trail.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } else pos = [x, y]; }
    }
    // לוח
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        const px = ox + x * cell, py = oy + y * cell;
        if (wall(x, y)) lcDrawWall(c, px, py, cell);
        else { c.fillStyle = (x + y) % 2 ? '#d4a017' : '#e8b828'; c.fillRect(px + 1, py + 1, cell - 2, cell - 2); }
    }
    const pts = trail.map(q => [ox + (q[0] + 0.5) * cell, oy + (q[1] + 0.5) * cell]);
    const M = lc ? lc.M : lcModel(getEquippedSkinId());
    const stopped = seg < LC_DEMO.moves.length && p >= 1;
    lcDrawChar(c, pts, { M, cell, t, dir: seg < LC_DEMO.moves.length ? lcDirOf(LC_DEMO.moves[seg]) : 2, squash: stopped ? Math.max(0, 1 - (tt - seg * SEG - 0.7) * 5) : 0 });
    if (stopped && tt - seg * SEG - 0.7 < 0.5) {                          // HUSS! בכל פגיעה
        const e = pts[pts.length - 1], d = LC_DIRS[lcDirOf(LC_DEMO.moves[seg])], a = (tt - seg * SEG - 0.7) / 0.5;
        c.globalAlpha = 1 - a; c.textAlign = 'center'; c.font = '900 22px "Secular One", Rubik, sans-serif'; c.lineWidth = 4; c.strokeStyle = '#2a1458'; c.fillStyle = '#ffe27a';
        const tx = e[0] + d[0] * cell * 0.9, ty = e[1] + d[1] * cell * 0.9 - a * 14; c.strokeText('HUSS!', tx, ty); c.fillText('HUSS!', tx, ty); c.globalAlpha = 1;
    }
    if (seg >= LC_DEMO.moves.length) { c.textAlign = 'center'; c.font = '900 26px "Secular One", Rubik, sans-serif'; c.fillStyle = '#ffe27a'; c.strokeStyle = '#2a1458'; c.lineWidth = 5; c.strokeText('✓ כל הלוח מכוסה!', W / 2, 34); c.fillText('✓ כל הלוח מכוסה!', W / 2, 34); }
    // יד שמחליקה (בהחלקה הראשונה)
    if (lcTut.step === 0 && seg < LC_DEMO.moves.length && tt - seg * SEG < 0.7) {
        const d = LC_DEMO.moves[seg], q = p, hx = W / 2 + d[0] * (q - 0.5) * 120, hy = H - 40 + d[1] * (q - 0.5) * 120;
        c.globalAlpha = 0.9; c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('👆', hx, hy); c.globalAlpha = 1;
    }
}
const lcDirOf = m => m[1] < 0 ? 0 : m[0] > 0 ? 1 : m[1] > 0 ? 2 : 3;

/* ---------- משחק ---------- */
function lcCell(i) { return [i % lc.L.W, (i / lc.L.W) | 0]; }
function lcCenter(i) { const [x, y] = lcCell(i); return [lc.ox + (x + 0.5) * lc.cell, lc.oy + (y + 0.5) * lc.cell]; }

function startLongcatGame(level) {
    if (typeof hussActive === 'function' && !hussActive()) { if (typeof showToast === 'function') showToast('אירוע HUSS הסתיים'); return; }
    switchTab('lc');
    const s = lcLoad();
    lcAudio();
    lcLoadLevel(level || Math.min(s.unlocked, lcMaxLevel()));
    lcBindInput();
    setTimeout(() => { if (lc && !lc.won) lcTutOpen(false); }, 350); lcSlideBtn();
    cancelAnimationFrame(lcRaf);
    lc.last = performance.now();
    lcRaf = requestAnimationFrame(lcLoop);
}
function lcLoadLevel(n) {
    n = Math.max(1, Math.min(lcMaxLevel(), n | 0));
    const L = lcParse(LC_LEVELS[n - 1]);
    lc = {
        n, L, path: [L.start], hist: [], moving: null, won: false, t: 0, last: 0, shake: 0, dir: 2, squash: 0,
        floaters: [], parts: [], hits: 0, moves: 0, locked: false,
        skin: typeof getEquippedSkinId === 'function' ? getEquippedSkinId() : 'classic', cell: 40, ox: 0, oy: 0, px: 1
    };
    lc.M = lcModel(lc.skin);
    document.getElementById('lc-win').classList.remove('open');
    document.getElementById('lc-track').classList.remove('open');
    document.getElementById('lc-levels').classList.remove('open');
    lcResize(); lcHud();
}
function lcStop() { cancelAnimationFrame(lcRaf); lcRaf = 0; if (lc) lc.running = false; if (lcTut) { cancelAnimationFrame(lcTut.raf); lcTut = null; document.getElementById('lc-tut').classList.remove('open'); } }

function lcResize() {
    const wrap = document.getElementById('lc-wrap'), cv = document.getElementById('lc-canvas');
    if (!wrap || !lc) return;
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    lc.px = dpr; lc.cw = w; lc.ch = h;
    const pad = 14;
    lc.cell = Math.floor(Math.min((w - pad * 2) / lc.L.W, (h - pad * 2) / lc.L.H, 78));
    lc.ox = Math.round((w - lc.cell * lc.L.W) / 2); lc.oy = Math.round((h - lc.cell * lc.L.H) / 2);
}
window.addEventListener('resize', () => { if (lc && lcRaf) lcResize(); });

function lcHud() {
    document.getElementById('lc-level').textContent = lc.n + ' / ' + lcMaxLevel();
    document.getElementById('lc-level-label').textContent = lc.n > LC_MAIN ? '🔥' : 'שלב';
    document.getElementById('lc-moves').textContent = lc.hist.length;
    document.getElementById('lc-cover').textContent = lc.path.length + ' / ' + lc.L.free;
    document.getElementById('lc-gift-btn').classList.toggle('ready', lcReadyCount() > 0);
}

/* מחשב את המשבצות שהדמות תעבור אם תחליק לכיוון d */
function lcSlide(d) {
    const L = lc.L, occ = new Set(lc.path), cells = [];
    let [x, y] = lcCell(lc.path[lc.path.length - 1]);
    for (;;) {
        const nx = x + LC_DIRS[d][0], ny = y + LC_DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= L.W || ny >= L.H) break;
        const n = ny * L.W + nx; if (L.wall[n] || occ.has(n)) break;
        cells.push(n); x = nx; y = ny;
    }
    return cells;
}
function lcMove(d) {
    if (!lc || lc.won || lc.locked) return;
    if (lc.moving) { lc.queued = d; return; }                  // החלקה בעיצומה: זוכרים את המהלך הבא ומבצעים ברגע שהיא נגמרת
    const cells = lcSlide(d);
    lc.dir = d;
    if (!cells.length) { lcBump(d, 0); return; }              // חסום מיד: רק מכה בקיר
    lc.moving = { cells, d, t0: lc.t, start: lc.path.length };
    sfx.tap();
}
function lcBump(d, len) {
    lc.shake = 1; lc.squash = 1;
    lcHit(Math.min(1, 0.35 + len / 6));
    const head = lc.moving ? lcCenter(lc.moving.cells[lc.moving.cells.length - 1]) : lcCenter(lc.path[lc.path.length - 1]);
    const dd = LC_DIRS[d], px = head[0] + dd[0] * lc.cell * 0.55, py = head[1] + dd[1] * lc.cell * 0.55;
    lc.floaters.push({ x: px, y: py, t: 0, txt: 'HUSS!' });
    for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.283, v = 40 + Math.random() * 90;
        lc.parts.push({ x: px, y: py, vx: Math.cos(a) * v - dd[0] * 30, vy: Math.sin(a) * v - dd[1] * 30, t: 0, life: 0.45, c: ['#ffd24a', '#fff', '#9a6bff'][i % 3] });
    }
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (e) { /* ignore */ } }
}
function lcFinishMove() {
    const m = lc.moving; lc.moving = null;
    lc.hist.push(m.start);
    for (const c of m.cells) lc.path.push(c);
    lcBump(m.d, m.cells.length);
    lcHud();
    if (lc.path.length === lc.L.free) { lc.queued = null; lcWin(); }
    else if (lc.queued != null) { const q = lc.queued; lc.queued = null; lcMove(q); }
}
function lcUndo() {
    if (!lc || lc.won || lc.moving || !lc.hist.length) return;
    lc.path.length = lc.hist.pop();
    lc.dir = 2; sfx.tap(); lcHud();
}
function lcRestart() {
    if (!lc || lc.moving) return;
    lc.path = [lc.L.start]; lc.hist = []; lc.won = false; lc.dir = 2; lc.locked = false;
    document.getElementById('lc-win').classList.remove('open');
    sfx.tap(); lcHud();
}

function lcWin() {
    lc.won = true;
    const s = lcLoad(), n = lc.n, moves = lc.hist.length;
    if (!s.solved[n] || moves < s.solved[n]) s.solved[n] = moves;
    if (n < LC_LEVELS.length) s.unlocked = Math.max(s.unlocked, n + 1);
    const tier = lcIsRewardLevel(n);
    lcPersist();
    sfx.win();
    for (let i = 0; i < 46; i++) {
        const a = Math.random() * 6.283, v = 80 + Math.random() * 220;
        lc.parts.push({ x: lc.cw / 2, y: lc.ch / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, life: 1.1, c: ['#ffd24a', '#ff6b6b', '#9a6bff', '#5bd6ff', '#7dff9a'][i % 5] });
    }
    setTimeout(() => {
        if (!lc || lc.n !== n || !lc.won) return;
        lcShowWin(tier);

    }, 600);
    lcHud();
}
function lcShowWin(tier) {
    const last = lc.n >= LC_LEVELS.length, firstWin = lc.n === LC_MAIN;
    document.getElementById('lc-win-title').textContent = last ? '🏆 סיימתם את כל 200 השלבים!' : firstWin ? '🏆 סיימתם את 100 השלבים!' : (lc.n > LC_MAIN ? 'שלב מתקדם ' : 'שלב ') + lc.n + ' הושלם!';
    document.getElementById('lc-win-sub').textContent = lc.hist.length + ' מהלכים' + (firstWin ? ' · 🔥 נפתחו השלבים המתקדמים!' : '') + (tier && !lcLoad().claimed[lc.n] ? ' · 🎁 דרגת תגמול נפתחה!' : '');
    document.getElementById('lc-win-next').style.display = last ? 'none' : '';
    document.getElementById('lc-win-next').textContent = firstWin ? 'לשלבים המתקדמים 🔥' : 'לשלב הבא ◀';
    document.getElementById('lc-win').classList.add('open');
}
/* מסלול התגמולים */
function lcOpenTrack() {
    if (!lc || lc.moving) return;
    const s = lcLoad(), box = document.getElementById('lc-track-list'); box.innerHTML = '';
    const eq = getEquippedSkinId();
    const st0 = xpState();
    for (const n of lcTiers()) {
        if (n === LC_MAIN + LC_REWARD_EVERY) { const h = document.createElement('div'); h.className = 'lc-sec'; h.textContent = '🔥 תגמולים מתקדמים'; box.appendChild(h); }
        const st = s.claimed[n] ? 'claimed' : s.solved[n] ? 'ready' : 'locked', r = lcTierReward(n);
        const row = document.createElement('div'); row.className = 'lc-tier ' + st + (r.skin || r.frame || r.title ? ' skin' : '');
        let ic, title, isOn = false;
        if (r.skin) { ic = lcSkinIcon(r.skin, st === 'locked'); title = st === 'locked' ? 'סקין מסתורי' : skinById(r.skin).name; isOn = eq === r.skin; }
        else if (r.frame) { ic = document.createElement('span'); ic.className = 'lc-tier-ic'; ic.appendChild(xpAvatar(currentSkinId(), r.frame, 0, 44)); title = 'מסגרת HUSS לפרופיל'; isOn = (st0.frame || '') === r.frame; }
        else if (r.title) { ic = document.createElement('span'); ic.className = 'lc-tier-ic'; ic.textContent = '🏅'; title = 'התואר "' + HUSS_TITLE + '"'; isOn = st0.title === r.title; }
        else { ic = document.createElement('span'); ic.className = 'lc-tier-ic'; ic.textContent = r.coins ? '🪙' : '⭐'; title = r.coins ? r.coins + ' קוינס' : r.xp + ' XP'; }
        row.appendChild(ic);
        const t = document.createElement('span'); t.className = 'lc-tier-t';
        t.innerHTML = '<b>' + title + '</b><small>' + (st === 'locked' ? 'פתרו את שלב ' + n : 'דרגה ' + (n / LC_REWARD_EVERY) + ' · שלב ' + n) + '</small>';
        row.appendChild(t);
        const b = document.createElement('button'); b.className = 'lc-claim';
        if (st === 'claimed' && (r.skin || r.frame || r.title)) { b.textContent = isOn ? 'לבוש ✓' : 'לבשו'; b.disabled = isOn; b.onclick = () => lcWear(n); }
        else if (st === 'claimed') { b.textContent = 'נאסף'; b.disabled = true; }
        else { b.textContent = st === 'ready' ? 'איסוף' : '🔒'; b.disabled = st !== 'ready'; b.onclick = () => lcClaim(n); }
        row.appendChild(b); box.appendChild(row);
    }
    document.getElementById('lc-track').classList.add('open');
    const rdy = box.querySelector('.ready'); if (rdy) rdy.scrollIntoView({ block: 'center' });
}
function lcCloseTrack() { document.getElementById('lc-track').classList.remove('open'); }
function lcOpenLevelsRefresh() { if (document.getElementById('lc-levels').classList.contains('open')) lcOpenLevels(); }
function lcNext() { if (lc.n < lcMaxLevel()) { sfx.tap(); lcLoadLevel(lc.n + 1); } }

/* בורר שלבים */
function lcOpenLevels() {
    if (!lc || lc.moving) return;
    const s = lcLoad(), box = document.getElementById('lc-levels-grid');
    box.innerHTML = '';
    for (let n = 1; n <= lcMaxLevel(); n++) {
        if (n === LC_MAIN + 1) { const h = document.createElement('div'); h.className = 'lc-sec'; h.textContent = '🔥 שלבים מתקדמים'; box.appendChild(h); }
        const b = document.createElement('button');
        const locked = n > s.unlocked, rw = lcIsRewardLevel(n);
        b.className = 'lc-lv' + (locked ? ' locked' : '') + (s.solved[n] ? ' done' : '') + (rw ? ' reward' : '') + (n === lc.n ? ' cur' : '') + (n > LC_MAIN ? ' adv' : '');
        b.innerHTML = '<b>' + n + '</b>' + (rw ? '<i>' + (s.claimed[n] ? '✅' : s.solved[n] ? '🎁' : '🔒') + '</i>' : (s.solved[n] ? '<i>✓</i>' : ''));
        b.disabled = locked;
        b.onclick = () => { sfx.tap(); lcLoadLevel(n); };
        box.appendChild(b);
    }
    document.getElementById('lc-levels').classList.add('open');
    const cur = box.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' });
}
function lcCloseLevels() { document.getElementById('lc-levels').classList.remove('open'); }

/* ---------- קלט ---------- */
let lcBound = false;
function lcBindInput() {
    if (lcBound) return; lcBound = true;
    const cv = document.getElementById('lc-wrap');
    let sx = 0, sy = 0, sid = null;
    cv.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; sid = e.pointerId; lcAudio(); });
    const swipe = e => {                                          // מגיבים ברגע שהאצבע עברה את הסף - לא מחכים לשחרור
        if (sid !== e.pointerId) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
        sid = null; lcMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    };
    cv.addEventListener('pointermove', swipe); cv.addEventListener('pointerup', swipe);
    cv.addEventListener('pointercancel', () => { sid = null; });
    document.querySelectorAll('#screen-lc .lc-pad button').forEach(b => b.addEventListener('click', () => lcMove(+b.dataset.d)));
    window.addEventListener('keydown', e => {
        if (!document.getElementById('screen-lc').classList.contains('active') || !lc) return;
        const k = e.key, map = { ArrowUp: 0, w: 0, W: 0, ArrowRight: 1, d: 1, D: 1, ArrowDown: 2, s: 2, S: 2, ArrowLeft: 3, a: 3, A: 3 };
        if (k in map) { e.preventDefault(); lcMove(map[k]); }
        else if (k === 'z' || k === 'Z' || k === 'Backspace') { e.preventDefault(); lcUndo(); }
        else if (k === 'r' || k === 'R') lcRestart();
        else if (k === 'Enter' && lc.won && document.getElementById('lc-win').classList.contains('open')) lcNext();
    });
}

/* ---------- לולאה וציור ---------- */
function lcLoop(now) {
    if (!lc) return;
    lcRaf = requestAnimationFrame(lcLoop);
    const dt = Math.min(0.05, (now - lc.last) / 1000); lc.last = now; lc.t += dt;
    if (lc.moving) {
        const m = lc.moving;
        if (lcMoveProg(m) >= m.cells.length - 1e-6) lcFinishMove();
        else if (lcSlideOn()) {                               // פסי מהירות מאחורי הראש
            const h = lcBodyPoints(), e = h[h.length - 1], d = LC_DIRS[m.d];
            lc.parts.push({ x: e[0] - d[0] * lc.cell * 0.35 + (Math.random() - 0.5) * lc.cell * 0.5 * Math.abs(d[1]), y: e[1] - d[1] * lc.cell * 0.35 + (Math.random() - 0.5) * lc.cell * 0.5 * Math.abs(d[0]), vx: -d[0] * 30, vy: -d[1] * 30 - 20, t: 0, life: 0.25, c: '#fff' });
        }
    }
    lc.shake = Math.max(0, lc.shake - dt * 4.2); lc.squash = Math.max(0, lc.squash - dt * 5);
    lc.floaters = lc.floaters.filter(f => (f.t += dt) < 0.8);
    lc.parts = lc.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; return p.t < p.life; });
    lcDraw();
}
function lcBodyPoints() {
    const pts = lc.path.map(lcCenter);
    if (lc.moving) {
        const m = lc.moving, prog = Math.min(m.cells.length, lcMoveProg(m)), whole = Math.floor(prog);
        for (let i = 0; i < whole; i++) pts.push(lcCenter(m.cells[i]));
        if (whole < m.cells.length) {
            const a = pts[pts.length - 1], b = lcCenter(m.cells[whole]), f = prog - whole;
            pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
    }
    return pts;
}
function lcDraw() {
    const cv = document.getElementById('lc-canvas'), c = cv.getContext('2d');
    c.setTransform(lc.px, 0, 0, lc.px, 0, 0);
    lcDrawBoard(c, lc.cw, lc.ch);
    c.save();
    if (lc.shake > 0) { const s = lc.shake * lc.cell * 0.09; c.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s); }
    lcDrawChar(c, lcBodyPoints(), { M: lc.M, cell: lc.cell, t: lc.t, dir: lc.dir, squash: lc.squash });
    c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const f of lc.floaters) {
        c.globalAlpha = 1 - f.t / 0.8; c.font = '900 ' + Math.round(lc.cell * 0.5) + 'px "Secular One", Rubik, sans-serif';
        c.lineWidth = 4; c.strokeStyle = '#2a1458'; c.strokeText(f.txt, f.x, f.y - f.t * 30); c.fillStyle = '#ffe27a'; c.fillText(f.txt, f.x, f.y - f.t * 30);
    }
    c.globalAlpha = 1;
    for (const p of lc.parts) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.fillRect(p.x - 2, p.y - 2, 4, 4); }
    c.globalAlpha = 1;
}
/* קיר: בלוק שחור תלת-ממדי - צל על הרצפה, פאה עליונה מוארת, שוליים בהירים/כהים ופאנל מורם באמצע */
function lcDrawWall(c, px, py, cell) {
    const m = 1, w = cell - 2, r = Math.max(3, cell * 0.12), d = Math.max(4, cell * 0.14);        // d = עומק הבלוק
    const rr = (x, y, ww, hh, rad) => { c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + ww, y, x + ww, y + hh, rad); c.arcTo(x + ww, y + hh, x, y + hh, rad); c.arcTo(x, y + hh, x, y, rad); c.arcTo(x, y, x + ww, y, rad); c.closePath(); };
    c.save();
    c.fillStyle = 'rgba(0,0,0,.55)'; rr(px + m + 2, py + m + 4, w, w, r); c.fill();                 // צל על הרצפה
    // צד קדמי (תחתון): כהה מאוד
    c.fillStyle = '#050507'; rr(px + m, py + m + d * 0.5, w, w - d * 0.5, r); c.fill();
    // פאה עליונה: מעבר צבע מאפור כהה לשחור
    const g = c.createLinearGradient(0, py + m, 0, py + m + w - d);
    g.addColorStop(0, '#4a4a56'); g.addColorStop(0.45, '#23232b'); g.addColorStop(1, '#0d0d11');
    c.fillStyle = g; rr(px + m, py + m, w, w - d, r); c.fill();
    c.strokeStyle = '#000'; c.lineWidth = 2; rr(px + m, py + m, w, w - d * 0.5, r); c.stroke();      // קו מתאר עבה
    // הדגשת קצה עליון ושמאלי
    c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(px + m + r, py + m + 1.5); c.lineTo(px + m + w - r, py + m + 1.5); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(px + m + 1.5, py + m + r); c.lineTo(px + m + 1.5, py + m + w - d - r); c.stroke();
    // פאנל מורם באמצע
    const ins = cell * 0.2, pw = w - ins * 2, ph = w - d - ins * 2;
    c.fillStyle = '#17171d'; rr(px + m + ins, py + m + ins, pw, ph, r * 0.6); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px + m + ins + 2, py + m + ins + ph); c.lineTo(px + m + ins + pw - 2, py + m + ins + ph); c.stroke();
    c.strokeStyle = '#000'; c.lineWidth = 1.2; rr(px + m + ins, py + m + ins, pw, ph, r * 0.6); c.stroke();
    c.restore();
}

/* רקע בנושא האירוע: לילה בעיר מהסרטון - שמיים כחולים-סגולים, כוכבים, ירח, גבעות ובתים עם אורות מסיבה */
function lcDrawBg(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#070b24'); g.addColorStop(0.6, '#1c1450'); g.addColorStop(1, '#3a1a5e');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const hh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 46; i++) {                                      // כוכבים מהבהבים
        c.globalAlpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + i * 2.3)) * hh(i + 9);
        c.fillStyle = '#fff'; c.fillRect(hh(i) * w, hh(i + 300) * h * 0.7, 1.6, 1.6);
    }
    c.globalAlpha = 1;
    c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(w * 0.84, h * 0.09, Math.min(w, h) * 0.05, 0, 7); c.fill();   // ירח
    c.fillStyle = 'rgba(255,246,208,.12)'; c.beginPath(); c.arc(w * 0.84, h * 0.09, Math.min(w, h) * 0.1, 0, 7); c.fill();
    c.fillStyle = '#0a0a22'; c.beginPath(); c.moveTo(0, h);                                            // גבעות
    for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.9 - Math.sin(x / w * 3.1 + 0.6) * h * 0.035 - Math.sin(x / w * 7) * h * 0.01);
    c.lineTo(w, h); c.closePath(); c.fill();
    const hs = [[0.04, 0.07, 0.05], [0.17, 0.09, 0.06], [0.33, 0.065, 0.045], [0.55, 0.1, 0.065], [0.74, 0.075, 0.05], [0.88, 0.09, 0.055]];   // בתים
    hs.forEach(([x, bw, bh], i) => {
        const px = x * w, ww = bw * w, py = h * 0.935 - bh * h;
        c.fillStyle = '#0f0d2c'; c.fillRect(px, py, ww, bh * h + h * 0.07);
        c.beginPath(); c.moveTo(px - 3, py); c.lineTo(px + ww / 2, py - bh * h * 0.55); c.lineTo(px + ww + 3, py); c.closePath(); c.fill();
        c.fillStyle = (Math.sin(t * 1.5 + i * 2) > -0.6) ? 'rgba(255,210,120,.85)' : 'rgba(255,210,120,.25)';   // חלון דולק
        c.fillRect(px + ww * 0.3, py + bh * h * 0.3, ww * 0.18, bh * h * 0.25);
    });
    const cols = ['#ff5ec4', '#ffd24a', '#5bd6ff', '#7dff9a', '#ff6b6b'];                               // שרשרת אורות מסיבה
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, h * 0.02);
    for (let x = 0; x <= w; x += 6) c.lineTo(x, h * 0.02 + Math.sin(x / w * Math.PI * 4) * 6 + 8); c.stroke();
    for (let i = 0; i < 16; i++) {
        const x = (i + 0.5) / 16 * w; c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
        c.fillStyle = cols[i % 5]; c.beginPath(); c.arc(x, h * 0.02 + Math.sin(x / w * Math.PI * 4) * 6 + 8, 3.2, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
}
function lcDrawBoard(c, w, h) {
    lcDrawBg(c, w, h, lc.t);
    const L = lc.L, cell = lc.cell, covered = new Set(lc.path);
    if (lc.moving) lc.moving.cells.forEach((cc, i) => { if (lcMoveProg(lc.moving) >= i) covered.add(cc); });
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
        const i = y * L.W + x, px = lc.ox + x * cell, py = lc.oy + y * cell;
        if (L.wall[i]) {                                                // קיר: בלוק שחור מוצק (עם קו מתאר עדין כדי שיבלוט מהרקע)
            lcDrawWall(c, px, py, cell);
        } else {                                                        // לוח זהוב (נצבע כהה יותר כשעוברים עליו)
            c.fillStyle = (x + y) % 2 ? '#d4a017' : '#e8b828'; c.fillRect(px + 1, py + 1, cell - 2, cell - 2);
            if (covered.has(i)) { c.fillStyle = 'rgba(80,45,0,.34)'; c.fillRect(px + 1, py + 1, cell - 2, cell - 2); }
        }
    }
}
