/* ============================================================
   מוזיקת רקע: שיר הנושא של אירוע HUSS מתנגן ברצף על כל המסכים של המשחק.
   - מנגן את אזור הלולאה של audio/huss-intro.mp3 (אותו קובץ של הפתיח, בלי קובץ נוסף) בלולאה חלקה ב-WebAudio.
   - מתחיל רק אחרי שצפו בפתיח של האירוע (ובנגיעה במסך - הדפדפן לא מאפשר מוזיקה לפני כן), ומכבד את כפתור הצליל הקיים (sfx.toggle).
   - נעצר כשהלשונית ברקע, ובזמן הפתיח (שמנגן את השיר בעצמו) - וחוזר כשהוא נגמר.
   - עוצמה נמוכה יחסית (VOL) כדי שצלילי המשחקים יישמעו מעליו.
   ============================================================ */
const HuTheme = (() => {
    const SRC = 'audio/huss-intro.mp3', LOOP = [13.65, 31.65], VOL = 0.3, FADE = 0.5;
    let raw = null, ctx = null, buf = null, src = null, gain = null;
    let unlocked = false, held = 0, failed = false;
    const muted = () => typeof sfx !== 'undefined' && sfx.isMuted();
    // המוזיקה מתחילה רק אחרי שצפו בפתיח (event-huss.js מסמן את זה כשהוא נסגר)
    const seen = () => { try { return localStorage.getItem('kebab_huss_intro') === '1'; } catch (e) { return false; } };
    const eventOn = () => typeof hussActive !== 'function' || hussActive();            // אחרי סוף האירוע אין יותר מוזיקה
    const canPlay = () => unlocked && seen() && eventOn() && !muted() && !document.hidden && !failed;
    const wanted = () => canPlay() && !held;
    let nextOffset = null;                                  // איפה להתחיל בפעם הבאה (כשממשיכים מנגן אחר)
    const inLoop = p => (p >= LOOP[0] && p < LOOP[1]) ? p : LOOP[0] + ((((p - LOOP[0]) % (LOOP[1] - LOOP[0])) + (LOOP[1] - LOOP[0])) % (LOOP[1] - LOOP[0]));

    function prefetch() {
        if (raw || !window.fetch) return;
        raw = fetch(SRC).then(r => r.arrayBuffer()).catch(() => { failed = true; return null; });
    }
    function play() {
        if (src || !wanted()) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { failed = true; return; }
        try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { failed = true; return; }
        if (!buf) prefetch();
        (buf ? Promise.resolve(buf) : Promise.resolve(raw).then(ab => { if (!ab) throw new Error('no audio'); return new Promise((ok, no) => ctx.decodeAudioData(ab.slice(0), ok, no)); }))
            .then(b => {
                buf = b;
                if (src || !wanted()) return;                                 // בינתיים הושתק / התחיל הפתיח
                gain = ctx.createGain(); gain.connect(ctx.destination);
                const t = ctx.currentTime;
                gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(VOL, t + FADE);
                src = ctx.createBufferSource(); src.buffer = buf;
                src.loop = true; src.loopStart = LOOP[0]; src.loopEnd = LOOP[1];
                src.connect(gain);
                const off = nextOffset == null ? LOOP[0] : inLoop(nextOffset); nextOffset = null;
                src.start(0, off);                                            // מתחילים מתחילת אזור הלולאה (או מהמקום שבו הפתיח הפסיק)
            })
            .catch(() => { failed = true; });
    }
    function stop() {
        if (!src) return;
        const s = src, g = gain; src = null; gain = null;
        try {
            const t = ctx.currentTime;
            g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.3);
            s.stop(t + 0.35);
        } catch (e) { try { s.stop(); } catch (e2) { /* ignore */ } }
    }
    function sync() { if (wanted()) play(); else stop(); }

    // הדפדפן מתיר מוזיקה רק אחרי נגיעה של המשתמש: הנגיעה הראשונה בכל מקום מתחילה את השיר
    function onGesture() {
        unlocked = true;
        for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) document.removeEventListener(ev, onGesture, true);
        sync();
    }
    for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) document.addEventListener(ev, onGesture, true);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('kebab-mute', sync);                            // כפתור הצליל (ui.js)
    setTimeout(prefetch, 2500);                                                // טעינה מראש, כדי שהשיר יתחיל מיד בנגיעה הראשונה

    return {
        hold(on, resumeAt) {                                                    // הפתיח משתיק את הרקע בזמן שהוא מנגן את השיר בעצמו
            held = Math.max(0, held + (on ? 1 : -1));
            if (!on && typeof resumeAt === 'number') nextOffset = resumeAt;
            sync();
        },
        // הפתיח מעביר לכאן את הצליל החי שלו: אותו מקור ואותו הקשר, בלי הפסקה ובלי קפיצה - העוצמה רק יורדת בהדרגה לעוצמת הרקע
        adopt(c, s, g, b) {
            if (src || !canPlay()) return false;
            try {
                ctx = c; buf = b; src = s; gain = g;
                const t = ctx.currentTime;
                g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(VOL, t + 1.6);
                return true;
            } catch (e) { src = null; gain = null; return false; }
        },
        refresh: () => sync(),
        state: () => ({ playing: !!src, unlocked, muted: muted(), held, failed, ctx: ctx ? ctx.state : null, vol: gain ? +gain.gain.value.toFixed(2) : null })
    };
})();
