// Простой парсер CSV: запятая как разделитель, поддержка полей в кавычках.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const s = text.replace(/^﻿/, ''); // убрать BOM

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

// CSV словаря -> массив слов. Колонки ищутся по имени, лишние игнорируются:
// unit,section,topic,pos,article,word,plural_article,plural,forms,verb_type,aorist,ru
// (старый формат с колонкой lesson вместо unit+section тоже поддерживается)
export function parseDictionary(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error('Файл пустой');
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name) => header.indexOf(name);
  const required = ['word', 'ru'];
  for (const r of required) {
    if (col(r) === -1) throw new Error(`Нет колонки «${r}»`);
  }
  const get = (r, name) => (col(name) >= 0 ? (r[col(name)] ?? '').trim() : '');

  const seen = new Set();
  const words = [];
  for (const r of rows.slice(1)) {
    const word = get(r, 'word');
    if (!word) continue;
    const article = get(r, 'article');
    // Старые CSV без колонки pos — там были только существительные
    const pos = (get(r, 'pos') || 'noun').toLowerCase();
    // id существительных не меняется («артикль|слово») — так сохраняется старый прогресс
    const id = pos === 'noun' ? `${article}|${word}` : `${pos}|${word}`;
    if (seen.has(id)) continue;
    seen.add(id);
    // «Урок» для фильтра: раздел учебника (ενότητα + раздел) или, в старом формате, номер урока
    const unit = get(r, 'unit');
    const section = get(r, 'section');
    const lesson = section ? `${unit}|${section}` : get(r, 'lesson') || '—';
    const lessonLabel = section || `Урок ${lesson}`;
    words.push({
      id,
      lesson,
      lessonLabel,
      unit,
      section,
      topic: get(r, 'topic'),
      pos,
      article,
      word,
      pluralArticle: get(r, 'plural_article'),
      plural: get(r, 'plural'),
      forms: get(r, 'forms').split(';').map((f) => f.trim()).filter(Boolean), // прилагательные: ж. р., ср. р.
      verbType: get(r, 'verb_type'), // глаголы: A / B1 / B2 / irr
      aorist: get(r, 'aorist'),
      ru: get(r, 'ru'),
    });
  }
  if (!words.length) throw new Error('Не найдено ни одного слова');
  return words;
}

export function lessonsOf(words) {
  const set = [...new Set(words.map((w) => w.lesson))];
  // Разделы — в порядке учебника (как в словаре); старые номера уроков — по возрастанию
  if (words.some((w) => w.section)) return set;
  return set.sort((a, b) => {
    const na = Number(a), nb = Number(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    return String(a).localeCompare(String(b));
  });
}

// Разделы, сгруппированные по ενότητα: [{ unit, items: [{ id, label }] }]
export function lessonGroups(words, lessons) {
  const first = Object.fromEntries(words.map((w) => [w.lesson, w]).reverse());
  const groups = [];
  for (const id of lessons) {
    const w = first[id];
    const unit = w?.unit ?? '';
    let g = groups[groups.length - 1];
    if (!g || g.unit !== unit) { g = { unit, items: [] }; groups.push(g); }
    g.items.push({ id, label: w?.lessonLabel ?? id });
  }
  return groups;
}

// Темы в порядке первого появления в словаре (как в учебнике). Пустая тема не считается.
export function topicsOf(words) {
  return [...new Set(words.map((w) => w.topic).filter(Boolean))];
}

// Части речи в фиксированном порядке
export const POS = [
  { id: 'noun', label: 'Существительные', short: 'сущ.' },
  { id: 'verb', label: 'Глаголы', short: 'глагол' },
  { id: 'adj', label: 'Прилагательные', short: 'прил.' },
  { id: 'adv', label: 'Наречия', short: 'нареч.' },
  { id: 'pron', label: 'Местоимения', short: 'мест.' },
  { id: 'particle', label: 'Частицы', short: 'част.' },
  { id: 'phrase', label: 'Фразы', short: 'фраза' },
];

export function posOf(words) {
  const present = new Set(words.map((w) => w.pos));
  const known = POS.filter((p) => present.has(p.id));
  // неизвестные значения pos тоже показываем, чтобы слова не терялись
  const extra = [...present].filter((id) => !POS.some((p) => p.id === id)).map((id) => ({ id, label: id, short: id }));
  return [...known, ...extra];
}

export const VERB_TYPE_LABEL = { A: 'спряжение A', B1: 'спряжение B1', B2: 'спряжение B2', irr: 'неправильный' };
