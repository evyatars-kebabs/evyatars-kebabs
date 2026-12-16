/* ============================================================
   מי מחובר עכשיו: כל שחקן שהמשחק פתוח אצלו (והלשונית גלויה) מדווח "אני כאן" כל 2 דקות למסמך presence/{מזהה הטבלאות}.
   שחקן נחשב מחובר אם דיווח ב-5 הדקות האחרונות. מוצג כנקודה ירוקה בטבלאות, בטבלת החברים ובכרטיס השחקן.
   דורש את הכלל של האוסף presence ב-firestore.rules (בלי הכלל הזה הכתיבה נדחית והתכונה פשוט כבויה).
   שחקנים מוסתרים (js/name-filter.js) לא מדווחים.
   ============================================================ */
const PRESENCE_EVERY = 2 * 60 * 1000, PRESENCE_WINDOW = 5 * 60 * 1000;
let presenceWriteOff = false, presenceReadOff = false, presenceCache = null;

function presencePing() {
    if (presenceWriteOff || !db || document.hidden || !playerId) return;
    if (typeof lbSelfHidden === 'function' && lbSelfHidden()) return;
    db.collection('presence').doc(playerId).set({
        name: String(playerName || 'אורח').slice(0, 20),
        t: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(err => { if (err && err.code === 'permission-denied') presenceWriteOff = true; });
}
setTimeout(presencePing, 3000);
setInterval(presencePing, PRESENCE_EVERY);
document.addEventListener('visibilitychange', () => { if (!document.hidden) presencePing(); });

// כל המחוברים עכשיו (שאילתה אחת, נשמרת לחצי דקה)
function presenceOnline() {
    if (!db || presenceReadOff) return Promise.resolve(new Set());
    if (presenceCache && Date.now() - presenceCache.t < 30000) return presenceCache.p;
    const since = firebase.firestore.Timestamp.fromMillis(Date.now() - PRESENCE_WINDOW);
    const p = db.collection('presence').where('t', '>', since).get()
        .then(snap => { const s = new Set(); snap.forEach(d => s.add(d.id)); return s; })
        .catch(err => { if (err && err.code === 'permission-denied') presenceReadOff = true; presenceCache = null; return new Set(); });
    presenceCache = { t: Date.now(), p };
    return p;
}
// מסמן נקודה ירוקה על כל אלמנט עם data-pid של שחקן מחובר (גם אני, כשאני לא מוסתר)
function presenceMark(root) {
    if (!root) return;
    presenceOnline().then(set => {
        const meOn = !(typeof lbSelfHidden === 'function' && lbSelfHidden()) && !presenceWriteOff;
        root.querySelectorAll('[data-pid]').forEach(el => el.classList.toggle('is-online', set.has(el.dataset.pid) || (meOn && el.dataset.pid === playerId)));
    });
}
// שורה בכרטיס השחקן: "מחובר עכשיו" או "נראה לאחרונה לפני..."
function presenceLine(id, el) {
    if (!db || !id || !el) return;
    if (id === playerId) { el.textContent = '🟢 מחובר עכשיו'; return; }
    db.collection('presence').doc(id).get().then(doc => {
        const t = doc.exists && doc.data().t && typeof doc.data().t.toMillis === 'function' ? doc.data().t.toMillis() : 0;
        if (!t) return;
        const ago = Date.now() - t;
        if (ago < PRESENCE_WINDOW) { el.textContent = '🟢 מחובר עכשיו'; el.classList.add('on'); return; }
        const m = Math.round(ago / 60000), h = Math.round(ago / 3600000), d = Math.round(ago / 86400000);
        el.textContent = '⚪ נראה לאחרונה ' + (m < 60 ? 'לפני ' + m + ' דק\'' : h < 24 ? 'לפני ' + h + ' שע\'' : d === 1 ? 'אתמול' : 'לפני ' + d + ' ימים');
    }).catch(() => { /* אין הרשאה / אין חיבור - לא מציגים */ });
}
