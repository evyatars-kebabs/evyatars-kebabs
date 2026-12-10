/* ============================================================
   אירוע HUSS - פתיח "In this town"
   בהשראת הטרנד: דמות בלוקית עם כדורסל, בלילה, עיר שיוצאת למסיבה וכולם חוץ ממנה.
   פס הקול: הסרטון המקורי עד "even" (9 שניות), ואז קול עמוק שאומר לאט "Kebab... parties" באפקט slowed + reverb (audio/huss-intro.mp3). הכתוביות מילה-אחרי-מילה
   מתוזמנות לפי הסרטון: "In this town, everybody goes out partying, except me" ואז שש "HUSS!".
   הסצנה מצוירת בקנבס (הכדור מתנגש ברצפה בדיוק בכל HUSS), והכתוביות ב-DOM, עם תרגום לעברית.
   פרופיל הקול של הסרטון המקורי (נמדד מהאודיו): קול AI צעיר ואנרגטי, גובה צליל חציוני ~175Hz (בצעקות ה-HUSS ~286Hz),
   פורמנטים F1/F2 ~671/2059Hz, מהיר מאוד (~4 מילים בשנייה: "town...me" ב-2.06 שניות). ההתאמה הקרובה ביותר שנבדקה
   ב-ElevenLabs: Liam - Energetic, Social Media Creator (voice_id TX3LPaxmHKxFdv7VOQHJ, מודל eleven_v4, כיוון
   "[energetic, fast-paced, rhythmic, confident]"), מואץ פי 1.5 עם גובה x0.91 (rubberband): ~192Hz, אורך זהה, התאמת גוון 0.84.
   זה קירוב ולא זיהוי מדויק של הקול. Sheldon ו-Teddy קרובים בגוון אבל גבוהים מדי; Justin ו-Peanut לא מתאימים.
   hussIntro(done, force): מציג את הפתיח פעם אחת (force = גם אם כבר ראו). done נקרא בסיום.
   תצוגה מקדימה: לפתוח את האתר עם ?hussintro=1
   ============================================================ */
const HUSS_INTRO_KEY = 'kebab_huss_intro';
const HUSS_VOICE = 'audio/huss-intro.mp3';

// ציר זמן (שניות מתחילת פס הקול). זמני המילים נמדדו מהכתוביות בסרטון, זמני ה-HUSS מהאודיו עצמו
const HUSS_WORDS = [
    [0.13, 0.27, 'this'], [0.27, 0.57, 'town'], [0.57, 0.70, 'everybody'], [0.70, 0.90, 'goes'], [0.90, 1.13, 'out'],
    [1.13, 1.40, 'partying'], [1.40, 1.67, 'except'], [1.67, 2.10, 'me'],
    [4.97, 5.37, 'see'], [5.37, 5.60, 'every'], [5.60, 5.87, 'single'], [5.87, 6.10, 'night'], [6.10, 6.37, "there's"],
    [6.37, 6.53, 'party'], [6.53, 7.07, 'somewhere'], [7.37, 7.63, 'pool'], [7.63, 7.90, 'parties'], [7.93, 8.10, 'pizza'],
    [8.10, 8.70, 'parties'], [8.87, 9.30, 'even'],
    [9.60, 10.75, 'kebab'], [11.40, 12.70, 'parties']             // הקול העמוק (slowed + reverb) - ממשיך אחרי ה"even" של המקור
];
const HUSS_SUBS = [                                  // תרגום לעברית מתחת למילים
    [0.1, 2.2, 'בעיר הזאת כולם יוצאים למסיבה… חוץ ממני.'],
    [4.95, 6.9, 'בכל לילה יש איפשהו מסיבה'],
    [7.3, 9.45, 'מסיבות בריכה, מסיבות פיצה, ואפילו…'],
    [9.6, 12.9, 'מסיבות קבב']
];
const HUSS_HITS = [2.26, 2.47, 2.66, 3.22, 3.44, 3.62];   // שש "HUSS!" - הכדור פוגע ברצפה בכל אחת
const HUSS_BOOMS = [[9.4, 14], [11.3, 28]];              // שני ה"בום" לפני הקול העמוק: [זמן, כמה שיפודים יורדים]
// שיר הנושא: דרמטי ואיטי (~80 BPM, 808 כבד). הקובץ מנגן פעם אחת עד סוף האינטרו, ואז אזור הלולאה (שש תיבות של 3 שניות)
// חוזר על עצמו בלי רווח כל עוד כרטיס הכותרת פתוח. זמני פגיעות ה-808 נמדדו מהאודיו; הראשונה נוחתת מיד אחרי "parties"
const HUSS_LOOP = [13.65, 31.65];
const HUSS_DROPS = [12.53, 13.65, 14.41, 15.53, 16.65, 17.40, 17.97, 18.54, 19.66, 20.41, 21.52, 22.65, 23.41, 23.96, 24.53, 25.65, 26.41, 27.53, 28.65, 29.41, 29.98, 30.53];
const HUSS_END = 17.5;                                    // כרטיס הכותרת - נכנס מעל הביט שממשיך לנגן

function hussIntro(done, force) {
    if (typeof hussActive === 'function' && !hussActive()) { if (done) done(); return; }          // האירוע נגמר
    if (!force && store.get(HUSS_INTRO_KEY) === '1') { if (done) done(); return; }
    const host = document.querySelector('.app-container');
    if (!host || document.getElementById('huss-intro')) return;

    if (typeof HuTheme !== 'undefined') HuTheme.hold(true);                 // הפתיח מנגן את השיר בעצמו - משתיקים את הרקע עד שהוא נסגר
    const box = document.createElement('div');
    box.id = 'huss-intro'; box.className = 'huss-intro';
    box.innerHTML =
        '<canvas class="huss-cv"></canvas>' +
        '<div class="huss-cap"><b></b><small></small></div>' +
        '<div class="huss-pop">HUSS!</div><div class="huss-flash"></div>' +
        '<button class="huss-skip">דלג ›</button>' +
        '<div class="huss-title"><div class="huss-kicker">IN THIS TOWN…</div><h2>אירוע HUSS</h2>' +
        '<p>כולם יוצאים למסיבה.<br>אתם נשארים לשחק.</p><button class="btn huss-go">יאללה, מתחילים</button></div>' +
        '<div class="huss-gate"><span class="huss-gate-ico">🏀</span><b>הקישו כדי להתחיל</b><small>🔊 עם צליל</small></div>';
    host.appendChild(box);

    const cv = box.querySelector('canvas'), c = cv.getContext('2d');
    const capWord = box.querySelector('.huss-cap b'), capSub = box.querySelector('.huss-cap small');
    const pop = box.querySelector('.huss-pop'), titleEl = box.querySelector('.huss-title'), flashEl = box.querySelector('.huss-flash');
    let raf = 0, t0 = 0, started = false, finished = false, W = 360, H = 640, k = 1;
    let voice = null;                                  // נגן רגיל (גיבוי): בלי לולאה חלקה לגמרי
    try { voice = new Audio(HUSS_VOICE); voice.preload = 'auto'; } catch (e) { voice = null; }
    // נגינה ב-WebAudio: מאפשרת לולאה מדויקת לדגימה של אזור "השיר" אחרי שהאינטרו נגמר
    let actx = null, abuf = null, asrc = null, again = null, aStart = 0, useWA = false;
    const bufReady = new Promise(res => {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC || !window.fetch) { res(); return; }
            actx = new AC();
            fetch(HUSS_VOICE).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => actx.decodeAudioData(b, ok, no)))
                .then(buf => { abuf = buf; res(); }).catch(() => res());
        } catch (e) { actx = null; res(); }
    });
    const BEATS = HUSS_DROPS;
    const S = { lightsOff: 0, huss: 0, shake: 0, pulse: 0, pulseHue: 0, contacts: HUSS_HITS.concat(BEATS), voiceOn: false };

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
        store.set(HUSS_INTRO_KEY, '1');                                          // קודם מסמנים שצפו, ואז מתחילה מוזיקת הרקע
        // מוזיקת הרקע ממשיכה בדיוק מהמקום שבו הפתיח הפסיק: אם השיר כבר בלולאה, מעבירים לה את אותו צליל חי
        // (אותו מקור, בלי הפסקה) והוא רק יורד בהדרגה לעוצמת הרקע. אם יצאו מוקדם - הרקע מתחיל מתחילת הלולאה
        let adopted = false, resume = null;
        const inLoop = actx && asrc && again && (actx.currentTime - aStart) >= HUSS_LOOP[0];
        if (inLoop && typeof HuTheme !== 'undefined') adopted = HuTheme.adopt(actx, asrc, again, abuf);
        if (!adopted && voice && !voice.paused && voice.currentTime >= HUSS_LOOP[0]) resume = voice.currentTime;   // נגן הגיבוי
        if (voice) { try { voice.pause(); } catch (e) { /* ignore */ } }
        if (!adopted) {
            if (asrc) { try { asrc.stop(); } catch (e) { /* ignore */ } }
            if (actx) { try { actx.close(); } catch (e) { /* ignore */ } }
        }
        if (typeof HuTheme !== 'undefined') HuTheme.hold(false, resume);
        box.remove();
        if (done) done();
    }
    box.querySelector('.huss-skip').onclick = () => finish();
    box.querySelector('.huss-go').onclick = () => { if (typeof sfx !== 'undefined') sfx.good(); finish(); };

    function popHuss() {
        pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go');
        S.huss = 0.2; S.shake = 6;
    }
    function setWord(w) {
        capWord.textContent = w;
        capWord.classList.remove('deep'); void capWord.offsetWidth;
        if (w === 'kebab' || (w === 'parties' && capSub.textContent.indexOf('קבב') >= 0)) capWord.classList.add('deep');
    }
    // "בום": הבהוב זהוב, רעידה, מקל קבב שיורד כמו גשם, ופה פעור
    function boom(n) {
        flashEl.classList.remove('go'); void flashEl.offsetWidth; flashEl.classList.add('go');
        S.shake = 11; S.huss = 0.9;
        for (let i = 0; i < n; i++) {
            const r = document.createElement('span'); r.className = 'huss-rain'; r.textContent = '🍢';
            r.style.left = (Math.random() * 94) + '%'; r.style.fontSize = (1.4 + Math.random() * 1.6) + 'rem';
            r.style.animationDuration = (1.5 + Math.random() * 1.2) + 's'; r.style.animationDelay = (Math.random() * 0.6) + 's';
            box.appendChild(r); setTimeout(() => r.remove(), 3600);
        }
    }
    // פגיעת 808: פעימת צבע, רעידה, וכל פגיעה שלישית - גשם שיפודים
    function beat(i) {
        S.pulse = 1; S.pulseHue = (S.pulseHue + 1) % 4; S.shake = Math.max(S.shake, 5);
        if (i % 3 === 0) boomLite();
        if (!S.voiceOn) sfx.boom();
    }
    // אחרי שהקובץ נכנס ללולאה, הפגיעות של אזור הלולאה חוזרות שוב ושוב: מפעילים את מי שנחצה בין שני פריימים
    const LOOP_IDX = HUSS_DROPS.map((d, i) => i).filter(i => HUSS_DROPS[i] >= HUSS_LOOP[0] - 0.001);
    let lastW = null;
    function fireBetween(a, b) { for (const i of LOOP_IDX) if (HUSS_DROPS[i] > a && HUSS_DROPS[i] <= b) beat(i); }
    function boomLite() {                                     // גשם שיפודים קטן בתחילת כל תיבה
        for (let i = 0; i < 4; i++) {
            const r = document.createElement('span'); r.className = 'huss-rain'; r.textContent = '🍢';
            r.style.left = (Math.random() * 94) + '%'; r.style.fontSize = (1.2 + Math.random() * 1.2) + 'rem';
            r.style.animationDuration = (1.4 + Math.random() * 1) + 's'; r.style.animationDelay = (Math.random() * 0.3) + 's';
            box.appendChild(r); setTimeout(() => r.remove(), 3000);
        }
    }
    // ציר הזמן כרשימת אירועים. כשהקול לא מתנגן (מושתק / לא נטען) - הצלילים המסונתזים באים במקומו
    const events = [];
    function buildTimeline() {
        events.length = 0;
        for (const [a, b, w] of HUSS_WORDS) {
            events.push({ at: a, fn: () => setWord(w) });
            events.push({ at: b - 0.01, fn: () => { if (capWord.textContent === w) { capWord.textContent = ''; capWord.classList.remove('deep'); } } });
        }
        for (const [a, b, text] of HUSS_SUBS) {
            events.push({ at: a, fn: () => { capSub.textContent = text; capSub.classList.add('on'); } });
            events.push({ at: b, fn: () => { capSub.classList.remove('on'); } });
        }
        for (const h of HUSS_HITS) {
            events.push({ at: h - 0.02, fn: () => { popHuss(); if (!S.voiceOn) sfx.huss(); } });
            events.push({ at: h + 0.03, fn: () => { if (!S.voiceOn) sfx.dribble(); } });
        }
        // הביט: כל פגיעת 808 - פעימת צבע בעיר, רעידה והכדור פוגע ברצפה; כל פגיעה שלישית - גשם שיפודים
        BEATS.forEach((at, i) => events.push({ at: at - 0.01, fn: () => beat(i) }));
        events.push({ at: HUSS_DROPS[0] + 0.25, fn: () => { capWord.textContent = 'kebab party!'; capWord.className = 'beat'; capSub.textContent = 'מסיבת קבב!'; capSub.classList.add('on'); } });
        events.push({ at: HUSS_END - 0.2, fn: () => { capWord.textContent = ''; capWord.className = ''; capSub.classList.remove('on'); } });
        for (const [at, n] of HUSS_BOOMS) events.push({ at, fn: () => { boom(n); if (!S.voiceOn) sfx.boom(); } });
        events.push({ at: HUSS_END, fn: () => { titleEl.classList.add('show'); } });
        events.sort((a, b) => a.at - b.at);
    }

    let ei = 0;
    function frame(now) {
        if (finished) return;
        const t = useWA ? actx.currentTime - aStart - (actx.outputLatency || actx.baseLatency || 0) : (now - t0) / 1000;
        while (ei < events.length && events[ei].at <= t) events[ei++].fn(t);
        if (t >= HUSS_LOOP[1]) {
            const w = HUSS_LOOP[0] + ((t - HUSS_LOOP[0]) % (HUSS_LOOP[1] - HUSS_LOOP[0]));
            if (lastW === null) lastW = HUSS_LOOP[0] - 0.001;
            if (w >= lastW) fireBetween(lastW, w); else { fireBetween(lastW, HUSS_LOOP[1]); fireBetween(HUSS_LOOP[0] - 0.001, w); }
            lastW = w; S.tb = w;                                  // זמן-הלולאה: מניע את קפיצות הכדור
        } else S.tb = t;
        // האורות כבים על "me" ונדלקים שוב כשחוזרת המסיבה ("see every single night...")
        S.lightsOff = t < 4.97 ? Math.max(0, Math.min(1, (t - 1.8) / 0.5)) : Math.max(0, 1 - (t - 4.97) / 0.4);
        if (S.huss > 0) S.huss = Math.max(0, S.huss - 1 / 60);
        if (S.pulse > 0) S.pulse = Math.max(0, S.pulse - 3.2 / 60);
        if (S.shake > 0.1) S.shake *= 0.86; else S.shake = 0;
        hussDrawScene(c, W, H, t, S);
        raf = requestAnimationFrame(frame);
    }
    function begin() {
        if (started) return;
        started = true;
        if (typeof sfx !== 'undefined') { sfx.unlock(); sfx.tap(); }
        if (actx && actx.state === 'suspended') actx.resume();            // חייב לקרות בתוך הנגיעה
        box.querySelector('.huss-gate').remove();
        buildTimeline();
        const muted = typeof sfx !== 'undefined' && sfx.isMuted();
        let go = false;
        const run = () => { if (go || finished) return; go = true; S.voiceOn = !!(voice && !voice.paused); t0 = performance.now() - (voice && !voice.paused ? voice.currentTime * 1000 : 0); raf = requestAnimationFrame(frame); };
        const plain = () => {                                             // גיבוי: נגן רגיל; בסוף הקובץ חוזרים לתחילת הלולאה
            if (voice && !muted) {
                voice.addEventListener('playing', run, { once: true });
                voice.addEventListener('ended', () => { if (!finished) { voice.currentTime = HUSS_LOOP[0]; voice.play(); } });
                voice.currentTime = 0;
                const pr = voice.play();
                if (pr && pr.catch) pr.catch(() => run());
                setTimeout(run, 2500);                                   // גיבוי: הקול נתקע בטעינה
            } else run();
        };
        if (muted) { run(); return; }
        Promise.race([bufReady, new Promise(r => setTimeout(r, 2500))]).then(() => {
            if (finished || go) return;
            if (actx && abuf) {
                asrc = actx.createBufferSource(); asrc.buffer = abuf;
                asrc.loop = true; asrc.loopStart = HUSS_LOOP[0]; asrc.loopEnd = HUSS_LOOP[1];
                again = actx.createGain(); asrc.connect(again); again.connect(actx.destination);
                aStart = actx.currentTime + 0.06; asrc.start(aStart);
                useWA = true; go = true; S.voiceOn = true;
                raf = requestAnimationFrame(frame);
            } else plain();
        });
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
    { const hx = W * 0.9;                                                   // כדורסל: עמוד, לוח וחישוק עם רשת
      c.fillStyle = '#2a2440'; c.fillRect(hx - 2, gy - 150, 4, 150);
      c.fillStyle = 'rgba(232,232,242,0.92)'; c.fillRect(hx - 44, gy - 182, 44, 32);
      c.strokeStyle = '#c8402a'; c.lineWidth = 2; c.strokeRect(hx - 30, gy - 168, 16, 12);
      c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; c.beginPath(); c.ellipse(hx - 40, gy - 148, 12, 3.5, 0, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1;
      for (let q = -10; q <= 10; q += 5) { c.beginPath(); c.moveTo(hx - 40 + q, gy - 147); c.lineTo(hx - 40 + q * 0.5, gy - 132); c.stroke(); } }
    c.save(); c.translate(0, -S.pulse * 5); hussDrawKid(c, W / 2 - 6, gy, t, S); c.restore();
    if (S.pulse > 0) {                                                       // פעימת צבע על כל בעיטה של הביט
        const cols = ['255,170,50', '255,70,40', '255,205,90', '210,60,40'];            // זהב ואדום - דרמטי
        const g2 = c.createRadialGradient(W / 2, gy - 60, 10, W / 2, gy - 60, 280);
        g2.addColorStop(0, 'rgba(' + cols[S.pulseHue] + ',' + (0.38 * S.pulse) + ')'); g2.addColorStop(1, 'rgba(' + cols[S.pulseHue] + ',0)');
        c.fillStyle = g2; c.fillRect(-20, -20, W + 40, H + 40);
    }
    // וינייטה
    const vg = c.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.hypot(W, H) * 0.6);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(3,2,12,0.6)');
    c.fillStyle = vg; c.fillRect(-20, -20, W + 40, H + 40);
    c.restore();
}

// הילד, כמו בסרטון: ראש בהיר עם קריצה וחיוך גדול, כובע גרב כחול עם כוכב צהוב, קפוצ'ון כחול עם "in this town!" בכתב צהוב
// הכדור: נופל לרצפה ופוגע בה בדיוק בכל HUSS (S.contacts), קופץ בין הפגיעות, ואחרי האחרונה חוזר ליד
function hussBallY(t, S, top, bot) {
    const cs = S.contacts;
    if (!cs || !cs.length) return top;
    const first = cs[0], last = cs[cs.length - 1];
    if (t < first - 0.2 || t > last + 0.22) return top;
    if (t < first) { const u = (t - (first - 0.2)) / 0.2; return top + (bot - top) * u * u; }          // נופל מהיד אל הרצפה
    if (t >= last) { const u = (t - last) / 0.22; return bot - (bot - top) * (1 - (1 - u) * (1 - u)); } // חוזר ליד
    for (let i = 0; i < cs.length - 1; i++) {
        if (t >= cs[i] && t < cs[i + 1]) {
            const gap = cs[i + 1] - cs[i];
            if (gap > 0.9) {                                                                                  // הפסקה ארוכה: חוזר ליד, מחכה, ונופל לפגיעה הבאה
                if (t < cs[i] + 0.22) { const u = (t - cs[i]) / 0.22; return bot - (bot - top) * (1 - (1 - u) * (1 - u)); }
                if (t > cs[i + 1] - 0.2) { const u = (t - (cs[i + 1] - 0.2)) / 0.2; return top + (bot - top) * u * u; }
                return top;
            }
            const u = (t - cs[i]) / gap, h = Math.min(1, gap / 0.38);
            return bot - (bot - top) * h * 4 * u * (1 - u);                                              // קשת קפיצה בין שתי פגיעות
        }
    }
    return top;
}
function hussDrawKid(c, cx, gy, t, S) {
    const legsH = 46, torsoH = 60, headS = 46, hipY = gy - legsH, shY = hipY - torsoH, headY = shY - headS - 2;
    const hood = '#2a4fb0', hoodDk = '#1c3a8a', skin = '#e9e8ee', pants = '#1d2747';
    const R = 13, ballTop = shY + 56, ballBot = gy - R, bx = cx + 50;
    const by = hussBallY(S.tb != null ? S.tb : t, S, ballTop, ballBot), near = (by - ballTop) / (ballBot - ballTop);
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(cx, gy + 2, 40, 8, 0, 0, 7); c.fill();       // צל הדמות
    c.fillStyle = 'rgba(0,0,0,' + (0.18 + 0.3 * near) + ')'; c.beginPath(); c.ellipse(bx, gy + 4, 10 + 8 * near, 3 + 2 * near, 0, 0, 7); c.fill();   // צל הכדור
    // רגליים ונעליים
    for (const s of [-1, 1]) { hussBlock(c, cx + s * 14 - 11, hipY, 22, legsH, pants); hussBlock(c, cx + s * 14 - 13, gy - 9, 26, 9, '#16161d', 'rgba(0,0,0,0.3)'); }
    // יד שמאל תלויה
    hussBlock(c, cx - 48, shY + 4, 14, 46, hood, hoodDk);
    c.fillStyle = skin; c.fillRect(cx - 48, shY + 50, 14, 10); c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.strokeRect(cx - 48, shY + 50, 14, 10);
    // גוף: קפוצ'ון עם שרוכים, כיס, ו"in this town!" בכתב צהוב נטוי
    hussBlock(c, cx - 33, shY, 66, torsoH, hood, hoodDk);
    c.fillStyle = hoodDk; c.fillRect(cx - 22, shY + 40, 44, 16); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1.5; c.strokeRect(cx - 22, shY + 40, 44, 16);
    c.fillStyle = '#ffd23d'; c.fillRect(cx - 9, shY + 2, 3, 15); c.fillRect(cx + 6, shY + 2, 3, 15);
    for (const [sx, sy] of [[-24, 8], [-16, 30], [22, 12], [26, 32], [-27, 22], [12, 36]]) { c.fillStyle = 'rgba(255,224,120,0.7)'; c.fillRect(cx + sx, shY + sy, 1.6, 1.6); }   // כוכבונים על הבד
    c.save(); c.fillStyle = '#e6c441'; c.font = 'italic 700 10px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
    c.translate(cx, shY + 28); c.rotate(-0.04); c.fillText('in this town!', 0, 0); c.restore();
    // יד ימין עם הכדור: עוקבת אחרי הכדור כלפי מטה
    const handY = Math.max(shY + 30, Math.min(shY + 62, by - R - 2));
    c.save(); c.strokeStyle = '#0b0a14'; c.lineWidth = 17; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx + 40, shY + 10); c.lineTo(cx + 48, handY); c.stroke();
    c.strokeStyle = hood; c.lineWidth = 13; c.beginPath(); c.moveTo(cx + 40, shY + 10); c.lineTo(cx + 48, handY); c.stroke(); c.restore();
    c.fillStyle = skin; c.beginPath(); c.arc(cx + 48, handY + 2, 7.5, 0, 7); c.fill(); c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.stroke();
    // כדורסל
    c.save(); c.translate(bx, by); c.rotate(t * 3);
    const bg = c.createRadialGradient(-4, -4, 2, 0, 0, R); bg.addColorStop(0, '#c98240'); bg.addColorStop(1, '#8f4f1c');
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    c.strokeStyle = '#1f1008'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, R, 0, 7); c.moveTo(-R, 0); c.lineTo(R, 0); c.moveTo(0, -R); c.lineTo(0, R);
    c.moveTo(-R * 0.7, -R * 0.7); c.quadraticCurveTo(0, 0, -R * 0.7, R * 0.7); c.moveTo(R * 0.7, -R * 0.7); c.quadraticCurveTo(0, 0, R * 0.7, R * 0.7); c.stroke();
    c.restore();
    // ראש: עין פתוחה, עין קורצת וחיוך גדול (ב-HUSS - פה פעור לרווחה)
    hussBlock(c, cx - 24, headY, 48, headS, skin, 'rgba(120,120,140,0.22)');
    c.fillStyle = '#16121c'; c.beginPath(); c.ellipse(cx - 11, headY + 22, 3.4, 4.6, 0, 0, 7); c.fill();               // עין שמאל פתוחה
    c.strokeStyle = '#16121c'; c.lineWidth = 2.4; c.lineCap = 'round';                                                   // עין ימין קורצת "^"
    c.beginPath(); c.moveTo(cx + 6, headY + 24); c.lineTo(cx + 11, headY + 19); c.lineTo(cx + 16, headY + 24); c.stroke();
    if (S.huss > 0) { c.fillStyle = '#7a1620'; c.beginPath(); c.ellipse(cx, headY + 36, 9, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#16121c'; c.lineWidth = 1.6; c.stroke(); }
    else { c.fillStyle = '#7a1620'; c.beginPath(); c.moveTo(cx - 10, headY + 31); c.lineTo(cx + 10, headY + 31); c.quadraticCurveTo(cx, headY + 46, cx - 10, headY + 31); c.closePath(); c.fill(); c.strokeStyle = '#16121c'; c.lineWidth = 1.6; c.stroke(); }
    // כובע גרב כחול עם כוכב צהוב
    c.fillStyle = hood; c.fillRect(cx - 27, headY - 14, 54, 26); c.fillStyle = hoodDk; c.fillRect(cx - 27, headY + 4, 54, 8);
    c.strokeStyle = '#0b0a14'; c.lineWidth = 2; c.strokeRect(cx - 27, headY - 14, 54, 26);
    c.fillStyle = '#ffd23d'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; c.lineTo(cx + Math.cos(a) * r, headY - 3 + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.strokeStyle = '#8a6a00'; c.lineWidth = 1; c.stroke();
}

// תצוגה מקדימה: האתר עם ?hussintro=1 מפעיל את הפתיח (גם אם כבר נצפה)
if (/[?&]hussintro=1/.test(location.search) && hussActive()) setTimeout(() => hussIntro(null, true), 700);

/* ---------- ספירה לאחור וסוף האירוע ---------- */
let hussEndedDone = false;
function hussEnd() {                                                  // האירוע נגמר: מורידים אותו מהאתר
    if (hussEndedDone) return;
    hussEndedDone = true;
    const card = document.getElementById('huss-card'); if (card) card.style.display = 'none';
    const intro = document.getElementById('huss-intro'); if (intro) { const sk = intro.querySelector('.huss-skip'); if (sk) sk.click(); else intro.remove(); }
    if (typeof HuTheme !== 'undefined') HuTheme.refresh();            // מוזיקת הרקע נעצרת
    if (typeof lcStop === 'function') lcStop();
    const scr = document.getElementById('screen-lc');
    if (scr && scr.classList.contains('active')) { switchTab('home'); if (typeof showToast === 'function') showToast('🏀 אירוע HUSS הסתיים. תודה ששיחקתם!'); }
}
function hussTick() {
    if (!hussActive()) { hussEnd(); return; }
    const t = hussCountdownText(), on = hussCounting();
    for (const id of ['huss-countdown', 'lc-countdown']) {
        const el = document.getElementById(id); if (!el) continue;
        if (el.textContent !== t) el.textContent = t;
        const box = el.closest('.huss-countdown, .lc-countdown'); if (box) box.style.display = on ? '' : 'none';      // לפני תחילת הספירה - מוסתר
    }
}
hussTick();
setInterval(hussTick, 1000);
