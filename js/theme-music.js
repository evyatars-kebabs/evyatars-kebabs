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
    const wanted = () => unlocked && seen() && !muted() && !held && !document.hidden && !failed;

    function prefetch() {
        if (raw || !window.fetch) return;
        raw = fetch(SRC).then(r => r.arrayBuffer()).catch(() => { failed = true; return null; });
    }
    function play() {
        if (src || !wanted()) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { failed = true; return; }
        try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { failed = true; return; }
        prefetch();
        Promise.resolve(raw)
            .then(ab => { if (!ab) throw new Error('no audio'); return buf || new Promise((ok, no) => ctx.decodeAudioData(ab.slice(0), ok, no)); })
            .then(b => {
                buf = b;
                if (src || !wanted()) return;                                 // בינתיים הושתק / התחיל הפתיח
                gain = ctx.createGain(); gain.connect(ctx.destination);
                const t = ctx.currentTime;
                gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(VOL, t + FADE);
                src = ctx.createBufferSource(); src.buffer = buf;
                src.loop = true; src.loopStart = LOOP[0]; src.loopEnd = LOOP[1];
                src.connect(gain); src.start(0, LOOP[0]);                      // מתחילים מתחילת אזור הלולאה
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
        hold(on) { held = Math.max(0, held + (on ? 1 : -1)); sync(); },       // הפתיח משתיק את הרקע בזמן שהוא מנגן את השיר בעצמו
        state: () => ({ playing: !!src, unlocked, muted: muted(), held, failed, ctx: ctx ? ctx.state : null })
    };
})();
