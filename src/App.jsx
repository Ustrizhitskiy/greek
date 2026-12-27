import { useCallback, useEffect, useMemo, useState } from 'react';
import { parseDictionary, lessonsOf, lessonGroups, topicsOf, posOf } from './csv.js';
import { buildQueue, review, shuffle } from './srs.js';
import {
  loadSettings, saveSettings, loadProgress, saveProgress, loadImportedDict, saveImportedDict,
  requestPersistentStorage, makeBackup, parseBackup, applyBackup,
} from './storage.js';
import Home from './Home.jsx';
import Study from './Study.jsx';
import ArticleQuiz from './ArticleQuiz.jsx';
import Menu from './Menu.jsx';

function countBy(items, key) {
  const c = {};
  for (const it of items) {
    const k = key(it);
    if (k) c[k] = (c[k] ?? 0) + 1;
  }
  return c;
}

export default function App() {
  const [allWords, setAllWords] = useState(null);
  const [dictMeta, setDictMeta] = useState({ imported: false, name: '' });
  const [error, setError] = useState('');
  const [settings, setSettings] = useState(loadSettings);
  const [progress, setProgress] = useState(loadProgress);
  const [screen, setScreen] = useState({ name: 'home' });
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [persistent, setPersistent] = useState(false);

  useEffect(() => { requestPersistentStorage().then(setPersistent); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  // Загрузка словаря: импортированный файл, иначе встроенный dictionary.csv
  const loadDict = useCallback(async () => {
    const imported = loadImportedDict();
    try {
      if (imported) {
        setAllWords(parseDictionary(imported.text));
        setDictMeta({ imported: true, name: imported.name });
        return;
      }
      const res = await fetch('./dictionary.csv', { cache: 'no-cache' });
      setAllWords(parseDictionary(await res.text()));
      setDictMeta({ imported: false, name: '' });
    } catch (e) {
      setError(`Не удалось загрузить словарь: ${e.message}`);
      setAllWords([]);
    }
  }, []);

  useEffect(() => { loadDict(); }, [loadDict]);

  const update = useCallback((patch) => {
    setSettings((s) => { const n = { ...s, ...patch }; saveSettings(n); return n; });
  }, []);

  const lessons = useMemo(() => (allWords ? lessonsOf(allWords) : []), [allWords]);
  const groups = useMemo(() => (allWords ? lessonGroups(allWords, lessons) : []), [allWords, lessons]);

  // Если выбранного урока больше нет в словаре — показываем все
  const selectedLessons = settings.lessons?.filter((l) => lessons.includes(l));
  const lessonWords = useMemo(() => {
    if (!allWords) return [];
    if (!selectedLessons?.length) return allWords;
    return allWords.filter((w) => selectedLessons.includes(w.lesson));
  }, [allWords, selectedLessons?.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  // Части речи — по выбранным урокам
  const posList = useMemo(() => posOf(lessonWords), [lessonWords]);
  const posCounts = useMemo(() => countBy(lessonWords, (w) => w.pos), [lessonWords]);
  const selectedPos = settings.pos?.filter((p) => posList.some((x) => x.id === p));
  const posWords = useMemo(() => {
    if (!selectedPos?.length) return lessonWords;
    return lessonWords.filter((w) => selectedPos.includes(w.pos));
  }, [lessonWords, selectedPos?.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  // Темы — по выбранным урокам и частям речи; выбранные темы, которых там нет, отбрасываются
  const topics = useMemo(() => topicsOf(posWords), [posWords]);
  const topicCounts = useMemo(() => countBy(posWords, (w) => w.topic), [posWords]);
  const selectedTopics = settings.topics?.filter((t) => topics.includes(t));
  const words = useMemo(() => {
    if (!selectedTopics?.length) return posWords;
    return posWords.filter((w) => selectedTopics.includes(w.topic));
  }, [posWords, selectedTopics?.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  // Пример для переключателей на главной — первое существительное с мн. ч.
  const sample = useMemo(
    () => (allWords ?? []).find((w) => w.pos === 'noun' && w.article && w.plural && w.plural !== w.word),
    [allWords],
  );
  const articleCount = words.filter((w) => w.pos === 'noun' && ['ο', 'η', 'το'].includes(w.article)).length;

  const byId = useMemo(() => Object.fromEntries((allWords ?? []).map((w) => [w.id, w])), [allWords]);
  const dueQueue = useMemo(() => buildQueue(words, progress), [words, progress, screen.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const onGrade = useCallback((id, grade) => {
    setProgress((p) => { const n = { ...p, [id]: review(p[id], grade) }; saveProgress(n); return n; });
  }, []);

  const startStudy = () => {
    if (dueQueue.length) setScreen({ name: 'study', queue: dueQueue, practice: false });
    else setScreen({ name: 'study', queue: shuffle(words).map((w) => w.id), practice: true });
  };

  const handleImport = (text, name) => {
    try {
      const parsed = parseDictionary(text);
      saveImportedDict({ text, name, importedAt: Date.now() });
      setAllWords(parsed);
      setDictMeta({ imported: true, name });
      setMenuOpen(false);
      showToast(`Загружено слов: ${parsed.length}`);
    } catch (e) {
      showToast(`Ошибка: ${e.message}`);
    }
  };

  const resetDict = async () => {
    saveImportedDict(null);
    await loadDict();
    setMenuOpen(false);
    showToast('Встроенный словарь');
  };

  const exportProgress = () => {
    const json = JSON.stringify(makeBackup(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lexeis-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Файл сохранён в «Загрузки»');
  };

  const importProgress = async (text) => {
    try {
      const data = parseBackup(text);
      const count = Object.keys(data.progress).length;
      if (!window.confirm(`Заменить текущий прогресс копией от ${data.exportedAt?.slice(0, 10) ?? '?'} (${count} слов)?`)) return;
      applyBackup(data);
      setProgress(loadProgress());
      setSettings(loadSettings());
      await loadDict();
      setMenuOpen(false);
      showToast('Прогресс восстановлен');
    } catch (e) {
      showToast(`Ошибка: ${e.message}`);
    }
  };

  const resetProgress = () => {
    setProgress({}); saveProgress({});
    setMenuOpen(false);
    showToast('Прогресс сброшен');
  };

  if (!allWords) return <div className="screen loading">Λέξεις…</div>;

  const goHome = () => setScreen({ name: 'home' });

  return (
    <>
      {screen.name === 'home' && (
        <Home
          words={words}
          lessons={lessons}
          groups={groups}
          topics={topics}
          topicCounts={topicCounts}
          topicTotal={posWords.length}
          posList={posList}
          posCounts={posCounts}
          sample={sample}
          articleCount={articleCount}
          settings={{
            ...settings,
            lessons: selectedLessons?.length ? selectedLessons : null,
            topics: selectedTopics?.length ? selectedTopics : null,
            pos: selectedPos?.length ? selectedPos : null,
          }}
          update={update}
          progress={progress}
          dueCount={dueQueue.length}
          onStart={startStudy}
          onQuiz={() => setScreen({ name: 'quiz' })}
          onMenu={() => setMenuOpen(true)}
        />
      )}
      {screen.name === 'study' && (
        <Study
          initialQueue={screen.queue}
          byId={byId}
          settings={settings}
          update={update}
          practice={screen.practice}
          onGrade={onGrade}
          onExit={goHome}
        />
      )}
      {screen.name === 'quiz' && <ArticleQuiz words={words} onExit={goHome} />}
      {menuOpen && (
        <Menu
          dictInfo={{ ...dictMeta, count: allWords.length }}
          progressCount={Object.keys(progress).length}
          persistent={persistent}
          onExportProgress={exportProgress}
          onImportProgress={importProgress}
          onImport={handleImport}
          onResetDict={resetDict}
          onResetProgress={resetProgress}
          onClose={() => setMenuOpen(false)}
        />
      )}
      {error && <div className="toast">{error}</div>}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
