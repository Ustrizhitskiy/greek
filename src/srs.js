// Интервальное повторение по системе Лейтнера: 5 коробок.
// Коробка -> через сколько дней показать слово снова.
export const INTERVAL_DAYS = { 1: 1, 2: 2, 3: 5, 4: 10, 5: 21 };
export const LEARNED_BOX = 4;

const DAY = 24 * 60 * 60 * 1000;

// Новый «день» начинается в 4 утра: слова на завтра появятся утром, а не ровно через 24 часа.
function dayStartAfter(now, days) {
  const d = new Date(now + days * DAY);
  d.setHours(4, 0, 0, 0);
  return d.getTime();
}

export function isDue(p, now = Date.now()) {
  return !p || p.due <= now;
}

// grade: 'again' | 'hard' | 'good'
export function review(p, grade, now = Date.now()) {
  const box = p?.box ?? 0;
  if (grade === 'again') {
    return { box: 1, due: now, seen: (p?.seen ?? 0) + 1 };
  }
  if (grade === 'hard') {
    const b = Math.max(1, box);
    const days = Math.max(1, Math.floor(INTERVAL_DAYS[b] / 2));
    return { box: b, due: b === 1 ? now + 12 * 60 * 60 * 1000 : dayStartAfter(now, days), seen: (p?.seen ?? 0) + 1 };
  }
  const b = Math.min(5, box + 1);
  return { box: b, due: dayStartAfter(now, INTERVAL_DAYS[b]), seen: (p?.seen ?? 0) + 1 };
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Очередь на сессию: сначала просроченные повторения, потом новые слова.
export function buildQueue(words, progress, now = Date.now()) {
  const due = words.filter((w) => progress[w.id] && progress[w.id].due <= now);
  const fresh = words.filter((w) => !progress[w.id]);
  return [...shuffle(due), ...shuffle(fresh)].map((w) => w.id);
}
