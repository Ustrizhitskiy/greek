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

// CSV словаря -> массив слов. Ожидаемые колонки:
// lesson,article,word,plural_article,plural,ru (лишние колонки игнорируются)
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
    const id = `${article}|${word}`;
    if (seen.has(id)) continue;
    seen.add(id);
    words.push({
      id,
      lesson: get(r, 'lesson') || '—',
      topic: get(r, 'topic'),
      article,
      word,
      pluralArticle: get(r, 'plural_article'),
      plural: get(r, 'plural'),
      ru: get(r, 'ru'),
    });
  }
  if (!words.length) throw new Error('Не найдено ни одного слова');
  return words;
}

export function lessonsOf(words) {
  const set = [...new Set(words.map((w) => w.lesson))];
  return set.sort((a, b) => {
    const na = Number(a), nb = Number(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    return String(a).localeCompare(String(b));
  });
}

// Темы в порядке первого появления в словаре (как в учебнике). Пустая тема не считается.
export function topicsOf(words) {
  return [...new Set(words.map((w) => w.topic).filter(Boolean))];
}
