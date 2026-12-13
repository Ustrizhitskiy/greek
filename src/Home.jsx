import { LEARNED_BOX } from './srs.js';

function Toggle({ on, onChange, title, example }) {
  return (
    <button className="opt" onClick={() => onChange(!on)} role="switch" aria-checked={on}>
      <div className="opt-text">
        <div className="t">{title}</div>
        <div className="d">{example}</div>
      </div>
      <div className={`sw ${on ? 'on' : ''}`} />
    </button>
  );
}

export default function Home({ words, lessons, settings, update, progress, dueCount, onStart, onQuiz, onMenu }) {
  const selected = settings.lessons; // null = все
  const isAll = selected == null;
  const learned = words.filter((w) => (progress[w.id]?.box ?? 0) >= LEARNED_BOX).length;

  const toggleLesson = (l) => {
    if (isAll) return update({ lessons: [l] });
    const next = selected.includes(l) ? selected.filter((x) => x !== l) : [...selected, l];
    if (next.length === 0 || next.length === lessons.length) return update({ lessons: null });
    update({ lessons: next });
  };

  const sample = words[0] ?? { article: 'το', word: 'βαπόρι', pluralArticle: 'τα', plural: 'βαπόρια' };

  return (
    <div className="screen">
      <header className="top">
        <div>
          <h1 className="title">Λέξεις</h1>
          <div className="sub">Греческие карточки · A1</div>
        </div>
        <button className="icon-btn" onClick={onMenu} aria-label="Меню">⋯</button>
      </header>

      <main className="content">
        <div className="stats">
          <div className="stat"><div className="n">{words.length}</div><div className="l">слов</div></div>
          <div className="stat"><div className="n">{dueCount}</div><div className="l">к повтору</div></div>
          <div className="stat"><div className="n">{learned}</div><div className="l">выучено</div></div>
        </div>

        <section className="panel">
          <div className="ph">Уроки</div>
          <div className="chips">
            {lessons.map((l) => (
              <button key={l} className={`chip ${!isAll && selected.includes(l) ? 'on' : ''}`} onClick={() => toggleLesson(l)}>
                Урок {l}
              </button>
            ))}
            <button className={`chip ${isAll ? 'on' : ''}`} onClick={() => update({ lessons: null })}>Все</button>
          </div>
        </section>

        <section className="panel">
          <div className="ph">Направление</div>
          <div className="seg">
            <button className={settings.direction === 'gr-ru' ? 'on' : ''} onClick={() => update({ direction: 'gr-ru' })}>GR → RU</button>
            <button className={settings.direction === 'ru-gr' ? 'on' : ''} onClick={() => update({ direction: 'ru-gr' })}>RU → GR</button>
          </div>
        </section>

        <section className="panel toggles">
          <Toggle
            title="С артиклем"
            example={`${sample.article} ${sample.word}`}
            on={settings.showArticle}
            onChange={(v) => update({ showArticle: v })}
          />
          <Toggle
            title="Множественное число"
            example={`(${settings.showArticle ? sample.pluralArticle + ' ' : ''}${sample.plural})`}
            on={settings.showPlural}
            onChange={(v) => update({ showPlural: v })}
          />
        </section>

        <div className="spacer" />

        <div className="actions">
          <button className="btn" onClick={() => onStart(false)} disabled={!words.length}>
            {dueCount > 0 ? `Начать повторение · ${dueCount}` : 'Повторить всё ещё раз'}
          </button>
          <button className="btn secondary" onClick={onQuiz} disabled={!words.length}>
            Тренировка артиклей
          </button>
        </div>
      </main>
    </div>
  );
}
