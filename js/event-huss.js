/* ============================================================
   אירוע HUSS - פתיח "In this town"
   בהשראת הטרנד: דמות בלוקית עם כדורסל, בלילה, עיר שיוצאת למסיבה וכולם חוץ ממנה.
   הסצנה מצוירת בקנבס, הכתוביות ב-DOM (עברית מימין לשמאל), והצלילים מסונתזים (sfx.huss / sfx.dribble).
   זה כתוב מחדש בעברית - לא משתמשים באודיו או בטקסט המקורי של הסרטון.
   hussIntro(done, force): מציג את הפתיח פעם אחת (force = גם אם כבר ראו). done נקרא בסיום.
   תצוגה מקדימה: לפתוח את האתר עם ?hussintro=1
   ============================================================ */
const HUSS_INTRO_KEY = 'kebab_huss_intro';

// ציר זמן (שניות מהרגע שמקישים "התחל")
// קריינות בקול המובנה של המכשיר (speechSynthesis): נמוך ויבש. בלי קול באנגלית - רק כתוביות וצלילים
const HUSS_SPEECH = [
    [0.9, 'In this town,'],
    [2.6, 'everybody goes out partying,'],
    [5.5, 'except me.'],
    [10.4, 'I just stay and practice.']
];
function hussPickVoice() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const en = vs.filter(v => /^en[-_]/i.test(v.lang));
    for (const n of ['Daniel', 'Google UK English Male', 'Microsoft Guy', 'Microsoft Ryan', 'Aaron', 'Alex', 'Arthur', 'Oliver', 'Fred', 'Google US English']) {
        const v = en.find(x => x.name.includes(n)); if (v) return v;
    }
    return en.find(v => /male/i.test(v.name) && !/female/i.test(v.name)) || en[0] || null;
}
function hussSpeak(text) {
    if (!window.speechSynthesis || (typeof sfx !== 'undefined' && sfx.isMuted())) return;
    const v = hussPickVoice(); if (!v) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.86; u.pitch = 0.6; u.volume = 1;
    speechSynthesis.speak(u);
}
const HUSS_TL = {
    cap1: { at: 0.9, small: 'IN THIS TOWN…', text: 'בעיר הזאת…', dur: 1.2 },
    cap2: { at: 2.6, small: '', text: 'כולם יוצאים לאכול קבב ולחגוג', dur: 2.3 },
    cap3: { at: 5.5, small: '', text: 'חוץ ממני.', dur: 1.3 },
    lightsOff: 6.4,                                  // האורות בעיר כבים על "me"
    dribble1: { start: 7.8, period: 0.62, n: 3 },    // שלוש נשימות איטיות
    cap4: { at: 10.4, small: '', text: 'אני נשאר להתאמן.', dur: 1.2 },
    dribble2: { start: 12.0, period: 0.36, n: 3 },   // שלוש מהירות וחזקות
    title: 13.7                                      // כרטיס הכותרת
};

function hussIntro(done, force) {
    if (!force && store.get(HUSS_INTRO_KEY) === '1') { if (done) done(); return; }
    const host = document.querySelector('.app-container');
    if (!host || document.getElementById('huss-intro')) return;

    const box = document.createElement('div');
    box.id = 'huss-intro'; box.className = 'huss-intro';
    box.innerHTML =
        '<canvas class="huss-cv"></canvas>' +
        '<div class="huss-cap"><small></small><b></b></div>' +
        '<div class="huss-pop">HUSS</div>' +
        '<button class="huss-skip">דלג ›</button>' +
        '<div class="huss-title"><div class="huss-kicker">IN THIS TOWN…</div><h2>אירוע HUSS</h2>' +
        '<p>כולם יוצאים למסיבה.<br>אתם נשארים לשחק.</p><button class="btn huss-go">יאללה, מתחילים</button></div>' +
        '<div class="huss-gate"><span class="huss-gate-ico">🏀</span><b>הקישו כדי להתחיל</b><small>🔊 עם צליל</small></div>';
    host.appendChild(box);

    const cv = box.querySelector('canvas'), c = cv.getContext('2d');
    const capSmall = box.querySelector('.huss-cap small'), capText = box.querySelector('.huss-cap b');
    const pop = box.querySelector('.huss-pop'), titleEl = box.querySelector('.huss-title');
    let raf = 0, t0 = 0, started = false, finished = false, W = 360, H = 640, k = 1;
    if (window.speechSynthesis) speechSynthesis.getVoices();                 // מתחיל לטעון את רשימת הקולות
    const S = { lightsOff: 0, huss: 0, shake: 0, dribbling: null, cap: null };

    function resize() {
        const w = box.clientWidth || 360, h = box.clientHeight || 640, dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        k = cv.width / W; H = cv.height / k;
        c.setTransform(k, 0, 0, k, 0, 0);
    }
    function finish() {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        if (window.speechSynthesis) speechSynthesis.cancel();
        store.set(HUSS_INTRO_KEY, '1');
        box.remove();
        if (done) done();
    }
    box.querySelector('.huss-skip').onclick = () => finish();
    box.querySelector('.huss-go').onclick = () => { if (typeof sfx !== 'undefined') sfx.good(); finish(); };

    // כתובית שנכתבת אות אחרי אות
    function setCap(def, now) { S.cap = { small: def.small, text: def.text, dur: def.dur, t: now }; capSmall.textContent = def.small; capText.textContent = ''; }
    function popHuss(big) {
        pop.classList.remove('go', 'big'); void pop.offsetWidth;
        if (big) pop.classList.add('big');
        pop.classList.add('go');
        S.huss = 0.22; S.shake = big ? 7 : 3;
    }
    // כל נשימה: נשיפה, ובמגע של הכדור ברצפה - "טוק". הצליל מתוזמן קדימה כדי להיות מדויק
    function scheduleDribble(d, big) {
        hussEvents.push({ at: d.start, fn: () => { S.dribbling = { start: d.start, period: d.period }; } });
        hussEvents.push({ at: d.start + d.n * d.period, fn: () => { S.dribbling = null; } });        // אחרי הנשימה האחרונה הכדור חוזר ליד
        for (let i = 0; i < d.n; i++) {
            const contact = d.start + (i + 0.5) * d.period;
            hussEvents.push({ at: contact - 0.14, fn: () => { sfx.huss(); popHuss(big); } });
            hussEvents.push({ at: contact, fn: () => sfx.dribble() });
        }
    }
    const hussEvents = [];
    function buildTimeline() {
        hussEvents.length = 0;
        for (const [at, text] of HUSS_SPEECH) hussEvents.push({ at, fn: () => hussSpeak(text) });
        hussEvents.push({ at: HUSS_TL.cap1.at, fn: t => setCap(HUSS_TL.cap1, t) });
        hussEvents.push({ at: HUSS_TL.cap2.at, fn: t => setCap(HUSS_TL.cap2, t) });
        hussEvents.push({ at: HUSS_TL.cap3.at, fn: t => setCap(HUSS_TL.cap3, t) });
        hussEvents.push({ at: HUSS_TL.dribble1.start - 0.3, fn: () => { S.cap = null; capSmall.textContent = ''; capText.textContent = ''; } });
        scheduleDribble(HUSS_TL.dribble1, false);
        hussEvents.push({ at: HUSS_TL.cap4.at, fn: t => setCap(HUSS_TL.cap4, t) });
        hussEvents.push({ at: HUSS_TL.dribble2.start - 0.4, fn: () => { S.cap = null; capSmall.textContent = ''; capText.textContent = ''; } });
        scheduleDribble(HUSS_TL.dribble2, true);
        hussEvents.push({ at: HUSS_TL.title, fn: () => { titleEl.classList.add('show'); S.dribbling = { start: HUSS_TL.title, period: 0.62 }; } });
        hussEvents.sort((a, b) => a.at - b.at);
    }

    let ei = 0;
    function frame(now) {
        if (finished) return;
        const t = (now - t0) / 1000;
        while (ei < hussEvents.length && hussEvents[ei].at <= t) hussEvents[ei++].fn(t);
        S.lightsOff = Math.max(0, Math.min(1, (t - HUSS_TL.lightsOff) / 0.9));
        if (S.huss > 0) S.huss = Math.max(0, S.huss - 1 / 60);
        if (S.shake > 0.1) S.shake *= 0.86; else S.shake = 0;
        if (S.cap) {
            const n = Math.min(S.cap.text.length, Math.floor((t - S.cap.t) / S.cap.dur * S.cap.text.length) + 1);
            if (capText.textContent.length !== n) {
                capText.textContent = S.cap.text.slice(0, n);
                if (n % 2 === 0 && S.cap.text[n - 1] !== ' ') sfx.typeTick();
            }
        }
        hussDrawScene(c, W, H, t, S);
        raf = requestAnimationFrame(frame);
    }
    function begin() {
        if (started) return;
        started = true;
        if (typeof sfx !== 'undefined') { sfx.unlock(); sfx.tap(); }
        box.querySelector('.huss-gate').remove();
        buildTimeline();
        // פתיחת הקול בנגיעה (iOS דורש שהדיבור הראשון יתחיל ממחווה של המשתמש)
        if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(''); u.volume = 0; speechSynthesis.speak(u); }
        t0 = performance.now();
        raf = requestAnimationFrame(frame);
    }
    box.querySelector('.huss-gate').onclick = begin;
    resize();
    window.addEventListener('resize', resize);
    hussDrawScene(c, W, H, 0, S);                         // מסך פתיחה: הסצנה הלילית לפני שמתחילים
}

/* ---------- ציור הסצנה: לילה, ירח, עיר שחוגגת, והילד עם הכדור ---------- */
function hussBlock(c, x, y, w, h, col, dk) {
    c.fillStyle = col; c.fillRect(x, y, w, h);
    c.fillStyle = dk || 'rgba(0,0,0,0.22)'; c.fillRect(x, y + h * 0.62, w, h * 0.38);
    c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
}
function hussDrawScene(c, W, H, t, S) {
    c.save();
    if (S.shake > 0) c.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    const gy = H * 0.8, base = H * 0.7, party = 1 - S.lightsOff;
    // שמיים
    const g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#050716'); g.addColorStop(0.55, '#1b1148'); g.addColorStop(1, '#43205f');
    c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
    for (let i = 0; i < 70; i++) {                                   // כוכבים
        c.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.3));
        c.fillStyle = '#fff'; c.fillRect((i * 73) % W, (i * 41) % (H * 0.52), i % 4 ? 1.4 : 2.2, i % 4 ? 1.4 : 2.2);
    }
    c.globalAlpha = 1;
    // ירח עם הילה
    const mx = W * 0.72, my = H * 0.17;
    const halo = c.createRadialGradient(mx, my, 10, mx, my, 120);
    halo.addColorStop(0, 'rgba(255,248,210,0.38)'); halo.addColorStop(1, 'rgba(255,248,210,0)');
    c.fillStyle = halo; c.fillRect(mx - 130, my - 130, 260, 260);
    c.fillStyle = '#f6f1d2'; c.beginPath(); c.arc(mx, my, 40, 0, 7); c.fill();
    c.fillStyle = 'rgba(190,180,140,0.45)';
    for (const [dx, dy, r] of [[-12, -8, 8], [10, 12, 6], [14, -14, 4.5], [-16, 14, 4]]) { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }
    // זרקורי מסיבה מהעיר (דועכים כשכולם הולכים)
    if (party > 0.01) {
        for (let i = 0; i < 3; i++) {
            const bx = W * (0.18 + i * 0.32), ang = Math.sin(t * 1.3 + i * 2) * 0.5;
            const cols = ['255,79,163', '53,224,255', '255,210,61'];
            c.fillStyle = 'rgba(' + cols[i] + ',' + (0.1 * party) + ')';
            c.beginPath(); c.moveTo(bx - 6, base - 20); c.lineTo(bx + 6, base - 20);
            c.lineTo(bx + 6 + Math.sin(ang) * 220 + 50, base - 20 - Math.cos(ang) * 300);
            c.lineTo(bx - 6 + Math.sin(ang) * 220 - 50, base - 20 - Math.cos(ang) * 300); c.fill();
        }
    }
    // קו הרקיע: שתי שכבות, ובחלונות - אורות מסיבה שמהבהבים ואז כבים
    const partyCols = ['#ff4fa3', '#ffd23d', '#35e0ff', '#9a6bff'];
    for (let layer = 0; layer < 2; layer++) {
        const bl = layer ? gy - 4 : base, body = layer ? '#0a0618' : '#14102e', n = layer ? 7 : 11;
        let x = -10 - layer * 14, i = layer * 40;
        while (x < W + 10) {
            const w = (layer ? 52 : 34) + (i * 17) % 26, h = (layer ? 96 : 56) + (i * 29) % 64;
            c.fillStyle = body; c.fillRect(x, bl - h, w, h);
            if (i % 3 === 0) { c.beginPath(); c.moveTo(x - 3, bl - h); c.lineTo(x + w / 2, bl - h - 16); c.lineTo(x + w + 3, bl - h); c.fill(); }
            const cols = Math.max(2, Math.floor(w / 14)), rows = Math.floor(h / 22);
            for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
                const wx = x + 6 + q * ((w - 12) / cols), wy = bl - h + 8 + r * 22;
                const lit = (i * 7 + r * 3 + q) % 4 !== 0;
                if (layer === 0 && lit && party > 0.01) {
                    c.globalAlpha = party * (0.55 + 0.45 * Math.abs(Math.sin(t * 5 + i + r * 1.7 + q)));
                    c.fillStyle = partyCols[(Math.floor(t * 3) + i + r + q) % 4];
                } else if (layer === 1 && (i + r + q) % 5 === 0) {
                    c.globalAlpha = 0.5 + 0.5 * S.lightsOff; c.fillStyle = '#ffcf7a';              // חלון חם שנשאר - מישהו בבית
                } else { c.globalAlpha = 1; c.fillStyle = '#171233'; }
                c.fillRect(wx, wy, 7, 10);
                c.globalAlpha = 1;
            }
            x += w + 4 + (i % 3) * 3; i++;
        }
    }
    // רחוב
    const gg = c.createLinearGradient(0, gy - 4, 0, H);
    gg.addColorStop(0, '#22183a'); gg.addColorStop(1, '#0b0814');
    c.fillStyle = gg; c.fillRect(-20, gy - 4, W + 40, H);
    c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = 2;                                       // קשת מגרש דהויה
    c.beginPath(); c.ellipse(W / 2, gy + 44, 150, 34, 0, 0, Math.PI * 2); c.stroke();
    // פנס רחוב ומטבע אור
    const lx = W * 0.13;
    c.fillStyle = '#1a1430'; c.fillRect(lx - 2, gy - 132, 4, 132); c.fillRect(lx - 2, gy - 132, 26, 4);
    const cone = c.createLinearGradient(0, gy - 126, 0, gy + 30);
    cone.addColorStop(0, 'rgba(255,225,150,0.26)'); cone.addColorStop(1, 'rgba(255,225,150,0.02)');
    c.fillStyle = cone; c.beginPath(); c.moveTo(lx + 20, gy - 126); c.lineTo(lx + 28, gy - 126); c.lineTo(W * 0.78, gy + 30); c.lineTo(W * 0.18, gy + 30); c.fill();
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(lx + 24, gy - 126, 5, 0, 7); c.fill();
    hussDrawKid(c, W / 2 - 6, gy, t, S);
    // וינייטה
    const vg = c.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.hypot(W, H) * 0.6);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(3,2,12,0.6)');
    c.fillStyle = vg; c.fillRect(-20, -20, W + 40, H + 40);
    c.restore();
}

// הילד: דמות בלוקית (כובע גרב כחול עם כוכב צהוב, קפוצ'ון כחול עם "IN THIS TOWN!") מקפיץ כדור
function hussDrawKid(c, cx, gy, t, S) {
    const legsH = 46, torsoH = 60, headS = 46, hipY = gy - legsH, shY = hipY - torsoH, headY = shY - headS - 2;
    const hood = '#2c63e0', hoodDk = '#1f4cb4', skin = '#f3c76b';
    // כדור: בזמן קפיצות - מתנדנד בין היד לרצפה; אחרת מוחזק ליד
    const R = 13, ballTop = shY + 56, ballBot = gy - R;
    let by = ballTop, bx = cx + 50, frac = 0;
    if (S.dribbling && t >= S.dribbling.start) {
        frac = ((t - S.dribbling.start) / S.dribbling.period) % 1;
        const u = 2 * frac - 1; by = ballTop + (ballBot - ballTop) * (1 - u * u);
    }
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(cx, gy + 2, 40, 8, 0, 0, 7); c.fill();       // צל הדמות
    const near = (by - ballTop) / (ballBot - ballTop);
    c.fillStyle = 'rgba(0,0,0,' + (0.18 + 0.3 * near) + ')'; c.beginPath(); c.ellipse(bx, gy + 4, 10 + 8 * near, 3 + 2 * near, 0, 0, 7); c.fill();   // צל הכדור
    // רגליים ונעליים
    for (const s of [-1, 1]) { hussBlock(c, cx + s * 14 - 11, hipY, 22, legsH, '#2d3140'); hussBlock(c, cx + s * 14 - 13, gy - 9, 26, 9, '#16161d', 'rgba(0,0,0,0.3)'); }
    // יד שמאל תלויה
    hussBlock(c, cx - 48, shY + 4, 14, 46, hood, hoodDk);
    c.fillStyle = skin; c.fillRect(cx - 48, shY + 50, 14, 10); c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.strokeRect(cx - 48, shY + 50, 14, 10);
    // גוף: קפוצ'ון עם כיס, שרוכים וכיתוב
    hussBlock(c, cx - 33, shY, 66, torsoH, hood, hoodDk);
    c.fillStyle = hoodDk; c.fillRect(cx - 22, shY + 38, 44, 18); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1.5; c.strokeRect(cx - 22, shY + 38, 44, 18);
    c.fillStyle = '#ffd23d'; c.fillRect(cx - 9, shY + 2, 3, 15); c.fillRect(cx + 6, shY + 2, 3, 15);
    c.fillStyle = '#e8b830'; c.font = 'bold 8px Rubik, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
    c.fillText('IN THIS', cx, shY + 22); c.fillText('TOWN!', cx, shY + 31);
    // יד ימין עם הכדור: עוקבת אחרי הכדור כלפי מטה
    const handY = Math.max(shY + 30, Math.min(shY + 62, by - R - 2));
    c.save(); c.strokeStyle = '#0b0a14'; c.lineWidth = 17; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx + 40, shY + 10); c.lineTo(cx + 48, handY); c.stroke();
    c.strokeStyle = hood; c.lineWidth = 13; c.beginPath(); c.moveTo(cx + 40, shY + 10); c.lineTo(cx + 48, handY); c.stroke(); c.restore();
    c.fillStyle = skin; c.beginPath(); c.arc(cx + 48, handY + 2, 7.5, 0, 7); c.fill(); c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.stroke();
    // כדורסל
    c.save(); c.translate(bx, by); c.rotate(t * 3 + frac * 6);
    const bg = c.createRadialGradient(-4, -4, 2, 0, 0, R); bg.addColorStop(0, '#e69a45'); bg.addColorStop(1, '#a85a1c');
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    c.strokeStyle = '#2a1408'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, R, 0, 7); c.moveTo(-R, 0); c.lineTo(R, 0); c.moveTo(0, -R); c.lineTo(0, R);
    c.moveTo(-R * 0.7, -R * 0.7); c.quadraticCurveTo(0, 0, -R * 0.7, R * 0.7); c.moveTo(R * 0.7, -R * 0.7); c.quadraticCurveTo(0, 0, R * 0.7, R * 0.7); c.stroke();
    c.restore();
    // ראש: פנים משועממות, ובכל "הס" - פה פעור
    hussBlock(c, cx - 24, headY, 48, headS, skin, 'rgba(160,100,20,0.22)');
    c.fillStyle = '#16121c'; c.fillRect(cx - 14, headY + 20, 5, 8); c.fillRect(cx + 9, headY + 20, 5, 8);
    if (S.huss > 0) { c.fillStyle = '#3a1210'; c.beginPath(); c.ellipse(cx, headY + 36, 7, 5.5, 0, 0, 7); c.fill(); c.strokeStyle = '#16121c'; c.lineWidth = 1.5; c.stroke(); }
    else { c.fillStyle = '#16121c'; c.fillRect(cx - 7, headY + 35, 14, 3); }
    // כובע גרב כחול עם כוכב צהוב
    c.fillStyle = hood; c.fillRect(cx - 27, headY - 14, 54, 26); c.fillStyle = hoodDk; c.fillRect(cx - 27, headY + 4, 54, 8);
    c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.strokeRect(cx - 27, headY - 14, 54, 26);
    c.fillStyle = '#ffd23d'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; c.lineTo(cx + Math.cos(a) * r, headY - 3 + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.strokeStyle = '#8a6a00'; c.lineWidth = 1; c.stroke();
}

// תצוגה מקדימה: האתר עם ?hussintro=1 מפעיל את הפתיח (גם אם כבר נצפה)
if (/[?&]hussintro=1/.test(location.search)) setTimeout(() => hussIntro(null, true), 700);
