// Всё хранится на телефоне в localStorage.
const KEYS = {
  settings: 'lexeis.settings',
  progress: 'lexeis.progress',
  dict: 'lexeis.importedDict',
};

export const DEFAULT_SETTINGS = {
  lessons: null, // null = все уроки
  direction: 'gr-ru', // 'gr-ru' | 'ru-gr'
  showArticle: true,
  showPlural: false,
};

function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* хранилище недоступно — работаем без сохранения */
  }
}

export const loadSettings = () => ({ ...DEFAULT_SETTINGS, ...read(KEYS.settings, {}) });
export const saveSettings = (s) => write(KEYS.settings, s);

export const loadProgress = () => read(KEYS.progress, {});
export const saveProgress = (p) => write(KEYS.progress, p);

// Импортированный CSV: { text, name, importedAt } или null (используется встроенный словарь)
export const loadImportedDict = () => read(KEYS.dict, null);
export const saveImportedDict = (d) => write(KEYS.dict, d);
