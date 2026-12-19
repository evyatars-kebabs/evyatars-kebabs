// Service worker: האתר עובד גם בלי אינטרנט.
// - קבצי האתר (הדף, הקוד, העיצוב, התמונות והצלילים): קודם מהשרת (no-cache), כך שאחרי עדכון השחקנים
//   מקבלים מיד גרסה חדשה ועקבית. כל תשובה טובה נשמרת במטמון, ואם אין חיבור - מגישים מהמטמון.
// - ספריות Firebase והגופנים (מהרשת של גוגל): הכתובות שלהם קבועות לגרסה, אז מגישים מהמטמון ושומרים בפעם הראשונה.
// - בקשות לשרת Firestore עצמו ושאר הבקשות - לא נוגעים בהן (Firestore מנהל לבד את החיבור והחזרה שלו).
// שינוי ב-CACHE (או בקובץ הזה) מתקין מטמון חדש ומוחק את הישן.
const CACHE = 'kebab-offline-v1';

// קבצים שלא מופיעים ב-index.html אבל המשחק טוען אותם תוך כדי
const EXTRA_FILES = [
  './', 'index.html', 'manifest.json', 'logo.svg', 'logo-180.png', 'logo-192.png', 'logo-512.png',
  'kebab.png', 'kebab-small.png', 'audio/huss-intro.mp3', 'audio/huss-hit.mp3'
];
// ספריות וגופנים מבחוץ שמותר לשמור במטמון
const CDN_HOSTS = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

const isCdn = url => CDN_HOSTS.includes(url.hostname) &&
  (url.hostname !== 'www.gstatic.com' || url.pathname.startsWith('/firebasejs/'));

// שמירה של קובץ מבחוץ: קודם בקשת CORS (תשובה רגילה), ואם לא הולך - בקשה "אטומה" כמו של תגית <script>
function fetchCdn(url) {
  return fetch(url, { mode: 'cors', credentials: 'omit' })
    .then(r => (r.ok ? r : Promise.reject(new Error(r.status))))
    .catch(() => fetch(url, { mode: 'no-cors', credentials: 'omit' }));
}

// כל מה ש-index.html טוען (סקריפטים, עיצוב, אייקונים) - כך לא צריך לעדכן כאן רשימה בכל פעם שמוסיפים קובץ
async function precache() {
  const cache = await caches.open(CACHE);
  const base = self.registration.scope;
  const html = await fetch('index.html', { cache: 'no-cache' }).then(r => (r.ok ? r.text() : ''));
  const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)=["']([^"'#]+)["']/gi)].map(m => m[1]);
  const local = new Set(EXTRA_FILES), remote = new Set();
  refs.forEach(ref => {
    const url = new URL(ref, base);
    if (url.origin === self.location.origin) local.add(url.href);
    else if (isCdn(url)) remote.add(url.href);
  });

  // קבצי האתר: אם אחד נכשל - ההתקנה נכשלת והדפדפן ינסה שוב (עדיף על מטמון חסר)
  await Promise.all([...local].map(u => fetch(u, { cache: 'no-cache' }).then(r => {
    if (!r.ok) throw new Error(u + ' ' + r.status);
    return cache.put(u, r);
  })));

  // ספריות וגופנים: כמיטב היכולת. מתוך קובץ הגופנים שומרים גם את קבצי הגופן עצמם
  await Promise.all([...remote].map(u => fetchCdn(u).then(async r => {
    if (u.includes('fonts.googleapis.com') && r.ok) {
      const css = await r.clone().text();
      const fonts = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]);
      await Promise.all(fonts.map(f => fetchCdn(f).then(fr => cache.put(f, fr)).catch(() => {})));
    }
    return cache.put(u, r);
  }).catch(() => {})));
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(precache());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('kebab-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// קודם מהשרת; תשובה טובה מעדכנת את המטמון, ובלי חיבור - מהמטמון
function networkFirst(e) {
  const req = e.request;
  return fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok && res.type === 'basic' && !req.headers.has('range')) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}));
    }
    return res;
  }).catch(async err => {
    const hit = await caches.match(req, { ignoreSearch: req.mode === 'navigate' }) ||
                (req.mode === 'navigate' ? await caches.match('index.html') : null);
    if (hit) return hit;
    throw err;
  });
}

// ספריות וגופנים: מהמטמון, ואם אין - מהרשת ושומרים
function cacheFirst(e) {
  const req = e.request;
  return caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}));
    }
    return res;
  }));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                 // בדיקות עדכון (HEAD), שמירות וכו' - ישר לרשת
  const url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(networkFirst(e));
  else if (isCdn(url)) e.respondWith(cacheFirst(e));
  // כל השאר (Firestore, התחברות, וואטסאפ...) - הדפדפן מטפל כרגיל
});
