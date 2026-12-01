/* מחולל ופותר שלבים למשחק ה"חתול הארוך" של אירוע HUSS (js/game-longcat.js).
   חוקי המשחק (כמו Purrpath בריפו platformer): הדמות מחליקה בכיוון שנבחר עד שהיא פוגעת בקיר, בקצה הלוח או בגוף של עצמה.
   הגוף נשאר על הלוח. כדי לנצח צריך לכסות כל משבצת חופשית.
   פורמט שלב: מחרוזת של שורות מופרדות ב-"/", כש-"#" קיר, "." משבצת חופשית ו-"C" משבצת ההתחלה.
   שימוש:  node tools/longcat-gen.js            -> כותב את js/longcat-levels.js עם 100 שלבים (כל אחד מאומת בפותר)
            node tools/longcat-gen.js --verify  -> רק מאמת את הקובץ הקיים */
'use strict';
const fs = require('fs'), path = require('path');
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function parse(str) {
    const rows = str.split('/'), H = rows.length, W = rows[0].length, wall = new Uint8Array(W * H);
    let start = -1, free = 0;
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') wall[y * W + x] = 1; else free++; if (c === 'C') start = y * W + x; }));
    return { W, H, wall, start, free };
}
function stringify(W, H, wall, start) {
    let s = [];
    for (let y = 0; y < H; y++) { let r = ''; for (let x = 0; x < W; x++) { const i = y * W + x; r += i === start ? 'C' : wall[i] ? '#' : '.'; } s.push(r); }
    return s.join('/');
}

// פותר: סופר פתרונות (עד cap) ומוצא את מספר המהלכים המינימלי. מגבלת צמתים כדי לא להיתקע על לוחות גדולים.
function analyze(level, cap = 30, nodeLimit = 400000) {
    const { W, H, wall, start, free } = level, N = W * H;
    const rnd = (() => { let s = 123456789; return () => (s = (s * 1664525 + 1013904223) >>> 0); })();
    const z1 = new Uint32Array(N), z2 = new Uint32Array(N);
    for (let i = 0; i < N; i++) { z1[i] = rnd(); z2[i] = rnd(); }
    const vis = new Uint8Array(N), memo = new Map(), seen = new Uint8Array(N), queue = new Int32Array(N);
    let h1 = 0, h2 = 0, count = 0, nodes = 0, truncated = false;
    const add = i => { vis[i] = 1; h1 ^= z1[i]; h2 ^= z2[i]; count++; };
    const del = i => { vis[i] = 0; h1 ^= z1[i]; h2 ^= z2[i]; count--; };
    // כל המשבצות שנשארו חייבות להיות מחוברות לראש דרך משבצות לא-מבוקרות (תנאי הכרחי)
    function connected(head) {
        const remaining = free - count; if (!remaining) return true;
        seen.fill(0); let qh = 0, qt = 0, reached = 0; queue[qt++] = head; seen[head] = 1;
        while (qh < qt) {
            const c = queue[qh++], x = c % W, y = (c / W) | 0;
            for (let d = 0; d < 4; d++) {
                const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
                const n = ny * W + nx; if (seen[n] || wall[n] || vis[n]) continue;
                seen[n] = 1; reached++; queue[qt++] = n;
            }
        }
        return reached === remaining;
    }
    function dfs(head) {
        if (count === free) return { c: 1, m: 0 };
        const key = h1 + '_' + h2 + '_' + head, hit = memo.get(key); if (hit) return hit;
        if (++nodes > nodeLimit) { truncated = true; return { c: 0, m: Infinity }; }
        let total = 0, best = Infinity;
        for (let d = 0; d < 4 && total < cap; d++) {
            let x = head % W, y = (head / W) | 0; const cells = [];
            for (;;) {
                const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) break;
                const n = ny * W + nx; if (wall[n] || vis[n]) break;
                x = nx; y = ny; cells.push(n);
            }
            if (!cells.length) continue;
            cells.forEach(add);
            const nh = cells[cells.length - 1];
            if (connected(nh)) { const r = dfs(nh); total += r.c; if (r.c && r.m + 1 < best) best = r.m + 1; }
            for (let k = cells.length - 1; k >= 0; k--) del(cells[k]);
        }
        const res = { c: Math.min(total, cap), m: best }; memo.set(key, res); return res;
    }
    add(start);
    const r = dfs(start);
    return { solvable: r.c > 0, solutions: r.c, minMoves: r.m === Infinity ? 0 : r.m, nodes, truncated };
}

// מחזיר רצף מהלכים (כיוונים) שפותר את השלב - לבדיקות אוטומטיות של המשחק
function solve(level, nodeLimit = 2000000) {
    const { W, H, wall, start, free } = level, N = W * H, vis = new Uint8Array(N), dead = new Set();
    let count = 0, nodes = 0; const moves = [];
    const key = head => { let s = head + ':'; for (let i = 0; i < N; i++) s += vis[i]; return s; };
    function connected(head) {
        const remaining = free - count; if (!remaining) return true; const seen = new Uint8Array(N), q = [head]; seen[head] = 1; let reached = 0;
        for (let i = 0; i < q.length; i++) { const c = q[i], x = c % W, y = (c / W) | 0;
            for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (seen[n] || wall[n] || vis[n]) continue; seen[n] = 1; reached++; q.push(n); } }
        return reached === remaining;
    }
    function dfs(head) {
        if (count === free) return true;
        const k = key(head); if (dead.has(k) || ++nodes > nodeLimit) return false;
        for (let d = 0; d < 4; d++) {
            let x = head % W, y = (head / W) | 0; const cells = [];
            for (;;) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) break; const n = ny * W + nx; if (wall[n] || vis[n]) break; x = nx; y = ny; cells.push(n); }
            if (!cells.length) continue;
            cells.forEach(c => { vis[c] = 1; count++; });
            if (connected(cells[cells.length - 1])) { moves.push(d); if (dfs(cells[cells.length - 1])) return true; moves.pop(); }
            cells.forEach(c => { vis[c] = 0; count--; });
        }
        dead.add(k); return false;
    }
    vis[start] = 1; count = 1;
    return dfs(start) ? moves.slice() : null;
}

// בונה שלב מהלך אקראי אמיתי: מתחילים מלוח עם קירות אקראיים, "משחקים" מהלכים אקראיים עד שנתקעים,
// וכל מה שלא כוסה הופך לקיר. כך תמיד קיים פתרון (אותו רצף מהלכים).
function build(rng, W, H, wallP, blobs) {
    const N = W * H, wall = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (rng() < wallP) wall[i] = 1;
    for (let b = 0; b < blobs; b++) {                                                            // גושי קירות קטנים (נראים כמו מכשולים)
        const bw = 1 + (rng() * 2 | 0), bh = 1 + (rng() * 2 | 0), bx = rng() * (W - bw) | 0, by = rng() * (H - bh) | 0;
        for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) wall[y * W + x] = 1;
    }
    const freeCells = []; for (let i = 0; i < N; i++) if (!wall[i]) freeCells.push(i);
    if (freeCells.length < 4) return null;
    const start = freeCells[rng() * freeCells.length | 0], vis = new Uint8Array(N); vis[start] = 1; let head = start, moves = 0;
    for (;;) {
        const opts = [];
        for (let d = 0; d < 4; d++) {
            let x = head % W, y = (head / W) | 0; const cells = [];
            for (;;) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) break; const n = ny * W + nx; if (wall[n] || vis[n]) break; x = nx; y = ny; cells.push(n); }
            if (cells.length) opts.push(cells);
        }
        if (!opts.length) break;
        const cells = opts[rng() * opts.length | 0]; cells.forEach(c => { vis[c] = 1; }); head = cells[cells.length - 1]; moves++;
    }
    const outWall = new Uint8Array(N); let free = 0; for (let i = 0; i < N; i++) { outWall[i] = vis[i] ? 0 : 1; if (vis[i]) free++; }
    return { W, H, wall: outWall, start, free, moves };
}
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// שלב שחוזר על עצמו אחרי סיבוב/שיקוף נחשב זהה
function canon(W, H, wall, start) {
    const variants = [];
    const at = (x, y) => wall[y * W + x] ? '#' : (y * W + x === start ? 'C' : '.');
    for (let flip = 0; flip < 2; flip++) for (let rot = 0; rot < 4; rot++) {
        const rows = []; const w = rot % 2 ? H : W, h = rot % 2 ? W : H;
        for (let y = 0; y < h; y++) { let r = ''; for (let x = 0; x < w; x++) {
            let sx, sy; if (rot === 0) { sx = x; sy = y; } else if (rot === 1) { sx = y; sy = H - 1 - x; } else if (rot === 2) { sx = W - 1 - x; sy = H - 1 - y; } else { sx = W - 1 - y; sy = x; }
            if (flip) { if (rot % 2) sy = H - 1 - sy; else sx = W - 1 - sx; }
            r += at(sx, sy); } rows.push(r); }
        variants.push(rows.join('/'));
    }
    return variants.sort()[0];
}

module.exports = { parse, stringify, analyze, solve, build, mulberry, canon, DIRS };

if (require.main === module) {
    const out = path.join(__dirname, '..', 'js', 'longcat-levels.js');
    if (process.argv.includes('--verify')) {
        const src = fs.readFileSync(out, 'utf8'); const LV = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
        let bad = 0; LV.forEach((s, i) => { const L = parse(s), m = solve(L); if (!m) { bad++; console.log('UNSOLVABLE level', i + 1); } });
        console.log(LV.length + ' levels, ' + (bad ? bad + ' unsolvable' : 'all solvable')); process.exit(bad ? 1 : 0);
    }
    require('./longcat-gen-run.js');
}
