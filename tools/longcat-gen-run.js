/* מריץ את המחולל: 200 שלבים בקושי עולה (1-100 רגילים, 101-200 מתקדמים), כל אחד מאומת בפותר, וכותב js/longcat-levels.js.
   שלבים 1-100 נשארים בדיוק כמו שהיו (הזרע תלוי רק במספר השלב). */
'use strict';
const fs = require('fs'), path = require('path');
const G = require('./longcat-gen.js');

// פרופיל קושי לפי מספר שלב (1..100): גודל לוח, מינימום משבצות חופשיות, מינימום מהלכים בפתרון הקצר ביותר
function profile(n) {
    if (n > 100) {                                                          // שלבים מתקדמים: לוח גדול יותר, יותר משבצות, פחות פתרונות
        const u = (n - 101) / 99;
        return { W: Math.min(10, 8 + Math.floor(u * 2.5)), H: Math.min(13, 10 + Math.floor(u * 3.5)), minFree: Math.round(60 + u * 34), minMoves: Math.round(21 + u * 15), wallP: 0.16 + 0.06 * u, blobs: 4 + Math.round(u * 3), adv: true };
    }
    const t = (n - 1) / 99;
    const W = Math.min(9, 4 + Math.floor(n / 14)), H = Math.min(11, 5 + Math.floor(n / 11));
    const minFree = Math.round(7 + t * 52);
    const minMoves = Math.round(3 + t * 15);
    const wallP = 0.10 + 0.14 * t;
    const blobs = Math.round(t * 4);
    return { W, H, minFree, minMoves, wallP, blobs };
}

const levels = [], seen = new Set(), info = [];
for (let n = 1; n <= 200; n++) {
    const p = profile(n); let found = null, tries = 0, relax = 0;
    while (!found) {
        tries++; if (tries % 4000 === 0) relax++;                                 // אם קשה למצוא - מרככים מעט את הדרישות
        const rng = G.mulberry(n * 100003 + tries * 7919);
        const L = G.build(rng, p.W, p.H, p.wallP, p.blobs);
        if (!L || L.free < p.minFree - relax * 2 || L.free > p.minFree + 14 + (p.adv ? 14 : n / 4)) continue;
        const key = G.canon(L.W, L.H, L.wall, L.start); if (seen.has(key)) continue;
        const a = G.analyze(L, 40, 250000);
        if (!a.solvable || a.truncated) continue;
        if (a.minMoves < p.minMoves - relax) continue;
        if (n > 30 && a.solutions > (p.adv ? 4 : 12)) continue;                                // שלבים מאוחרים: מעט פתרונות = מאתגר יותר
        found = { L, a, key };
    }
    seen.add(found.key);
    levels.push(G.stringify(found.L.W, found.L.H, found.L.wall, found.L.start));
    info.push({ n, size: found.L.W + 'x' + found.L.H, free: found.L.free, min: found.a.minMoves, sols: found.a.solutions, tries });
    if (n % 10 === 0 && n > 90) console.log('level', n, JSON.stringify(info[n - 1]));
}
// אימות סופי עם הפותר שמחזיר מהלכים
let bad = 0; levels.forEach((s, i) => { if (!G.solve(G.parse(s))) { bad++; console.log('UNSOLVABLE', i + 1); } });
if (bad) process.exit(1);

const out = path.join(__dirname, '..', 'js', 'longcat-levels.js');
const body = '/* 200 שלבים למשחק (1-100 רגילים, 101-200 מתקדמים) "חתול ארוך" (אירוע HUSS). נוצר ע"י tools/longcat-gen.js - כל שלב אומת בפותר. # קיר, . משבצת, C התחלה */\n' +
    'const LC_LEVELS = ' + JSON.stringify(levels, null, 0).replace(/","/g, '",\n"') + ';\n' +
    '/* דרגת תגמול אחרי כל 10 שלבים (10,20,...,200) - ראו LC_TIER_REWARDS ב-game-longcat.js */\n' +
    'const LC_REWARD_EVERY = 10;\nconst LC_MAIN = 100;                                  // שלבים רגילים. מעבר לזה - שלבים מתקדמים (נחשפים אחרי שפותרים את שלב 100)\n';
fs.writeFileSync(out, body);
console.log('wrote', out, levels.length, 'levels; avg free', (info.reduce((s, x) => s + x.free, 0) / 200).toFixed(1));
