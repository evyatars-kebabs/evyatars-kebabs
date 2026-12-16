/* ============================================================
   מי מחובר עכשיו: כל שחקן שהמשחק פתוח אצלו (והלשונית גלויה) מדווח "אני כאן" כל 2 דקות למסמך presence/{מזהה הטבלאות}.
   שחקן נחשב מחובר אם דיווח ב-5 הדקות האחרונות. מוצג כנקודה ירוקה בטבלאות, בטבלת החברים ובכרטיס השחקן.
   דורש את הכלל של האוסף presence ב-firestore.rules (בלי הכלל הזה הכתיבה נדחית והתכונה פשוט כבויה).
   שחקנים מוסתרים (js/name-filter.js) לא מדווחים.
   ============================================================ */
const PRESENCE_EVERY = 2 * 60 * 1000, PRESENCE_WINDOW = 5 * 60 * 1000;
let presenceWriteOff = false, presenceReadOff = false, presenceCache = null, presenceLastOk = 0;

function presencePing() {
    if (presenceWriteOff || !db || document.hidden || !playerId) return;
    if (typeof lbSelfHidden === 'function' && lbSelfHidden()) return;
    db.collection('presence').doc(playerId).set({
        name: String(playerName || 'אורח').slice(0, 20),
        t: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => { presenceLastOk = Date.now(); }).catch(err => { if (err && err.code === 'permission-denied') presenceWriteOff = true; });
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

/* ---------- מספר השחקנים המחוברים במסך הבית ----------
   שאילתת ספירה (count) - עולה קריאה אחת בלבד, לא קריאה לכל שחקן. מתעדכן כל דקה כשמסך הבית פתוח */
function presenceCount() {
    if (!db || presenceReadOff) return Promise.resolve(null);
    const q = db.collection('presence').where('t', '>', firebase.firestore.Timestamp.fromMillis(Date.now() - PRESENCE_WINDOW));
    const p = typeof q.count === 'function' ? q.count().get().then(s => s.data().count) : q.get().then(s => (typeof s.size === 'number' ? s.size : (s.docs || []).length));
    return p.catch(err => { if (err && err.code === 'permission-denied') presenceReadOff = true; return null; });
}
function renderOnlineCount() {
    const el = document.getElementById('online-count'), home = document.getElementById('screen-home');
    if (!el || document.hidden || !home || !home.classList.contains('active')) return;
    presenceCount().then(n => {
        if (n == null) { el.hidden = true; return; }
        const meOn = !presenceWriteOff && !(typeof lbSelfHidden === 'function' && lbSelfHidden());
        const shown = (+n || 0) + (meOn && !presenceLastOk ? 1 : 0);    // לפני שהדיווח הראשון שלי נקלט - מוסיפים את עצמי
        if (!shown) { el.hidden = true; return; }
        el.hidden = false;
        const xpc = document.getElementById('xp-card');                    // מיד מתחת לכרטיס הרמה, בראש מסך הבית
        if (xpc && xpc.parentElement === home && xpc.nextElementSibling !== el) xpc.after(el);
        el.textContent = '';
        el.setAttribute('role', 'button'); el.onclick = openOnlineList;
        const dot = document.createElement('i'); el.appendChild(dot);
        el.appendChild(document.createTextNode(shown === 1 ? 'שחקן אחד מחובר עכשיו' : shown.toLocaleString('en-US') + ' שחקנים מחוברים עכשיו'));
    });
}
setTimeout(renderOnlineCount, 4500);
setInterval(renderOnlineCount, 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderOnlineCount(); });

/* ---------- רשימת המחוברים: נפתחת בלחיצה על המספר במסך הבית ----------
   קריאה אחת לכל שחקן מחובר (עד 100), רק כשפותחים את הרשימה. לחיצה על שחקן פותחת את הכרטיס שלו */
function openOnlineList() {
    if (document.getElementById('online-list')) return;
    if (typeof sfx !== 'undefined') sfx.tap();
    const ov = document.createElement('div'); ov.id = 'online-list'; ov.className = 'online-list';
    const card = document.createElement('div'); card.className = 'online-list-card';
    const x = document.createElement('button'); x.className = 'skin-modal-x'; x.textContent = '✕';
    const h = document.createElement('h3'); h.textContent = '🟢 מחוברים עכשיו';
    const ul = document.createElement('ul'); ul.className = 'online-list-ul';
    const wait = document.createElement('li'); wait.className = 'online-list-note'; wait.textContent = 'טוען...'; ul.appendChild(wait);
    card.appendChild(x); card.appendChild(h); card.appendChild(ul); ov.appendChild(card);
    const close = () => ov.remove();
    x.onclick = close; ov.addEventListener('click', e => { if (e.target === ov) close(); });
    document.body.appendChild(ov);
    if (!db || presenceReadOff) { wait.textContent = 'אין חיבור לשרת כרגע'; return; }
    const since = firebase.firestore.Timestamp.fromMillis(Date.now() - PRESENCE_WINDOW);
    db.collection('presence').where('t', '>', since).limit(100).get().then(snap => {
        const rows = [];
        snap.forEach(d => { const v = d.data() || {}; if (!(typeof isHiddenRow === 'function' && isHiddenRow({ id: d.id, name: v.name }))) rows.push({ id: d.id, name: String(v.name || 'אורח').slice(0, 20), t: v.t && v.t.toMillis ? v.t.toMillis() : 0 }); });
        const meOn = !presenceWriteOff && !(typeof lbSelfHidden === 'function' && lbSelfHidden());
        if (meOn && !rows.some(r => r.id === playerId)) rows.push({ id: playerId, name: String(playerName || 'אורח').slice(0, 20), t: Date.now() });
        rows.sort((a, b) => (b.id === playerId) - (a.id === playerId) || b.t - a.t);
        ul.innerHTML = '';
        if (!rows.length) { const li = document.createElement('li'); li.className = 'online-list-note'; li.textContent = 'אף אחד לא מחובר כרגע'; ul.appendChild(li); return; }
        h.textContent = '🟢 מחוברים עכשיו (' + rows.length + ')';
        const pill = document.getElementById('online-count');                  // המספר במסך הבית מתעדכן לפי הרשימה
        if (pill && pill.lastChild && pill.lastChild.nodeType === 3) pill.lastChild.textContent = rows.length === 1 ? 'שחקן אחד מחובר עכשיו' : rows.length + ' שחקנים מחוברים עכשיו';
        rows.forEach(r => {
            const li = document.createElement('li'); li.className = 'online-list-row' + (r.id === playerId ? ' me' : '');
            const dot = document.createElement('i'); li.appendChild(dot);
            const nm = document.createElement('span'); nm.textContent = (typeof safeName === 'function' ? safeName(r.name) : r.name) + (r.id === playerId ? ' (אתה)' : ''); li.appendChild(nm);
            li.onclick = () => { close(); openPlayerModal({ id: r.id, name: typeof safeName === 'function' ? safeName(r.name) : r.name, skin: r.id === playerId ? getEquippedSkinId() : 'classic', known: null }); };
            ul.appendChild(li);
        });
    }).catch(() => { wait.textContent = 'לא הצלחנו לטעון את הרשימה'; });
}
