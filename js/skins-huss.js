/* ============================================================
   סקינים בלעדיים של אירוע HUSS - הפרסים של מסלול התגמולים ב"חתול ארוך" (js/game-longcat.js).
   אחד לכל דרגה (שלבים 10,20,...,100), הולכים ומתפארים. אי אפשר לקנות אותם בחנות (מהדורה מיוחדת).
   LC_REWARD_SKINS[i] = הסקין של הדרגה ה-(i+1)
   ============================================================ */
const LC_REWARD_SKINS = ['huss_rookie', 'huss_dribbler', 'huss_sniper', 'huss_coach', 'huss_star', 'huss_night', 'huss_legend', 'huss_fire', 'huss_ghost', 'huss_king'];
SV_SKINS.push(
    { id: 'huss_rookie', name: 'טירון ה-HUSS', rarity: 6, tone: '#f0c08f', hair: { style: 'short', color: '#3a2412' }, hat: { type: 'cap', c1: '#6a3ad8' },
      outfit: { base: '#6a3ad8', pattern: 'stripes', trim: '#ffd24a', collar: 'crew' } },
    { id: 'huss_dribbler', name: 'הדריבלר', rarity: 6, tone: '#a8683a', hair: { style: 'buzz', color: '#14110f' }, hat: { type: 'headphones', c1: '#ff7a1a' }, lips: '#7a3a32',
      outfit: { base: '#ff7a1a', pattern: 'stripes', trim: '#2a1458', collar: 'crew' } },
    { id: 'huss_sniper', name: 'הצלף מהשלוש', rarity: 6, tone: '#e0a977', hair: { style: 'wavy', color: '#1f130c' }, glasses: { type: 'shades', color: '#15151a' },
      outfit: { base: '#1fb5a8', pattern: 'stripes', trim: '#ffffff', collar: 'v' } },
    { id: 'huss_coach', name: 'המאמן', rarity: 6, tone: '#f3d2b0', hair: { style: 'sidebald', color: '#e8e8ee' }, brow: '#cfcfd6',
      beard: { style: 'mustache', color: '#e8e8ee' }, glasses: { type: 'round', color: '#5a4630' }, hat: { type: 'cap', c1: '#1d2b5e' },
      outfit: { base: '#1d2b5e', pattern: 'vest', under: '#f4f4f7', collar: 'high' } },
    { id: 'huss_star', name: 'כוכב הסופ"ש', rarity: 6, tone: '#8d5524', hair: { style: 'afro', color: '#14110f' }, glasses: { type: 'aviator', color: '#ffd24a' }, lips: '#7a3a32',
      outfit: { base: '#e83fb0', pattern: 'neon', trim: '#5bd6ff', collar: 'v' }, aura: { color: '#ff5ec4', alpha: 0.25 } },
    { id: 'huss_night', name: 'מלך הלילה', rarity: 6, tone: '#d9a066', hair: { style: 'long', color: '#14110f' }, hat: { type: 'fedora', c1: '#2a1458' },
      outfit: { base: '#2a1458', pattern: 'stars', trim: '#9a6bff', collar: 'tie' }, aura: { color: '#9a6bff', alpha: 0.3 }, fx: { type: 'stars', count: 14, speed: 0.3 } },
    { id: 'huss_legend', name: 'האגדה מהעיר', rarity: 6, tone: '#e6bb96', hair: { style: 'full', color: '#8a6a2a' }, beard: { style: 'full', color: '#8a6a2a' }, hat: { type: 'cowboy', c1: '#6a3ad8' },
      outfit: { base: '#ffd24a', pattern: 'stripes', trim: '#6a3ad8', collar: 'crew' }, aura: { color: '#ffd23d', alpha: 0.3 } },
    { id: 'huss_fire', name: 'אש הרחוב', rarity: 6, tone: '#d9a066', hair: { style: 'flame' }, eyes: { glow: '#ffb02e' }, brow: '#7a1f0a',
      outfit: { base: '#e5483f', pattern: 'stripes', trim: '#ffd24a', collar: 'crew' }, aura: { color: '#ff4d4d', alpha: 0.35 }, fx: { type: 'embers', count: 22, speed: 0.5 } },
    { id: 'huss_ghost', name: 'רוח הכדור', rarity: 6, tone: '#dfe6ff', hair: { style: 'galaxy' }, hat: { type: 'halo' }, eyes: { glow: '#9fc4ff' },
      outfit: { base: '#e8eeff', pattern: 'stars', trim: '#9fc4ff', collar: 'ring' }, aura: { color: '#9fc4ff', alpha: 0.4 }, fx: { type: 'sparkles', count: 20, speed: 0.4 } },
    { id: 'huss_king', name: 'מלך ה-HUSS', rarity: 6, tone: '#f0c08f', hair: { style: 'flame' }, hat: { type: 'cosmiccrown' }, eyes: { glow: '#ffd33d' }, brow: '#a8401a',
      outfit: { base: '#6a3ad8', pattern: 'neon', trim: '#ffd24a', collar: 'v' }, aura: { color: '#b66bff', alpha: 0.5, rings: true }, fx: { type: 'stars', count: 26, speed: 0.4 } }
);
