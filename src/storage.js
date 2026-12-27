// Всё хранится на телефоне в localStorage.
const KEYS = {
  settings: 'lexeis.settings',
  progress: 'lexeis.progress',
  dict: 'lexeis.importedDict',
};

export const DEFAULT_SETTINGS = {
  lessons: null, // null = все разделы (уроки)
  topics: null, // null = все темы выбранных уроков
  pos: null, // null = все части речи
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

// Просим браузер не удалять данные приложения при нехватке места.
// Возвращает true, если хранилище постоянное.
export async function requestPersistentStorage() {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

// ---------- Резервная копия прогресса ----------

const BACKUP_APP = 'lexeis';
const BACKUP_VERSION = 1;

export function makeBackup() {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    settings: loadSettings(),
    progress: loadProgress(),
    importedDict: loadImportedDict(),
  };
}

// Проверяет файл резервной копии и возвращает его содержимое или бросает ошибку.
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Это не файл резервной копии');
  }
  if (data?.app !== BACKUP_APP || typeof data.progress !== 'object' || data.progress === null) {
    throw new Error('Это не резервная копия Λέξεις');
  }
  if (data.version > BACKUP_VERSION) {
    throw new Error('Копия из более новой версии приложения');
  }
  return data;
}

export function applyBackup(data) {
  saveProgress(data.progress);
  if (data.settings) saveSettings({ ...DEFAULT_SETTINGS, ...data.settings });
  saveImportedDict(data.importedDict ?? null);
}
